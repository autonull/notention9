import { WebSocket } from 'ws';
import { default as chalk, type ChalkInstance } from 'chalk';
import {
    type NostrEvent,
    MatchEngine,
    type OntologyNode,
    type Note,
    type Property,
    buildDisclosure,
    convertEventToNote,
    createNote,
    createShareRequest,
    formatPropertyTag,
    getPrivacyTags,
    openShare,
    sealShare
} from '@notention/core';
import { finalizeEvent, generateSecretKey, getPublicKey } from 'nostr-tools';
import { SIMULATION_CONFIG, AGENT_COLORS } from './constants.js';
import type { RunEventSink, RunEventType } from './types.js';

// Helper for realistic delay sampling
function sampleDelay(range: { min: number; max: number }): number {
    return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}

export interface AgentProfile {
    name: string;
    role: string;
    properties: Property[];
    interests: Property[];
    traits: string[];
}

type PublishType = 'job' | 'offer' | 'chat';

const SEALED_RESPONSE_KIND = 35002;

interface PublishConfig {
    contentPrefix: string;
    properties: Property[];
    inputMethod: string;
}

const PUBLISH_CONFIGS: Record<Exclude<PublishType, 'chat'>, (profile: AgentProfile) => PublishConfig> = {
    job: (profile) => ({
        contentPrefix: `Job: ${profile.role} needed. `,
        properties: profile.interests,
        inputMethod: 'raw',
    }),
    offer: (profile) => ({
        contentPrefix: `Offer: I am a ${profile.role}. `,
        properties: profile.properties,
        inputMethod: 'raw',
    }),
};

export class Agent {
    public readonly id: string;
    public readonly pubkey: string;
    #privkey: string;
    #engine: MatchEngine;
    #seenEvents = new Set<string>();
    #relay: WebSocket;
    #runEventSink?: RunEventSink | undefined;
    #readyPromise: Promise<void>;
    #readyResolve!: () => void;
    #lastMatch?: {pubkey: string; note: Note};
    #fastMode = false;
    public readonly receivedSealed: Array<{
        from: string;
        body: string | null;
        fields?: Array<{key: string; values: string[]}>;
    }> = [];

    public get secretKey(): string {
        return this.#privkey;
    }

    public get ready(): Promise<void> {
        return this.#readyPromise;
    }

    public get lastMatch(): {pubkey: string; note: Note} | undefined {
        return this.#lastMatch;
    }

    /** Enable fast mode (disables friction/latency injection) */
    setFastMode(enabled: boolean): void {
        this.#fastMode = enabled;
    }

    constructor(
        public readonly profile: AgentProfile,
        relayUrl: string,
        ontology: OntologyNode[],
        private readonly color: ChalkInstance,
        runEventSink?: RunEventSink
    ) {
        const sk = generateSecretKey();
        this.#privkey = Buffer.from(sk).toString('hex');
        this.pubkey = getPublicKey(sk);
        this.id = this.pubkey.slice(0, 8);
        this.#engine = new MatchEngine(ontology);
        this.#runEventSink = runEventSink;

        this.#readyPromise = new Promise(resolve => { this.#readyResolve = resolve; });

        this.#relay = new WebSocket(relayUrl);
        this.#relay.on('error', (err) => {
            this.#emitRunEvent('error', { agentName: this.profile.name, error: String(err), context: 'relay_connection' });
        });
        this.#setupNetwork();
    }

    #emitRunEvent(type: RunEventType, data: Record<string, unknown>): void {
        this.#runEventSink?.({
            type,
            timestamp: Date.now(),
            scenarioName: '', // Will be filled by ScenarioRunner
            data,
        });
    }

    #setupNetwork() {
        this.#relay.on('open', () => {
            this.#log('Connected to relay');
            this.#subscribe();
            this.#readyResolve();
        });

        this.#relay.on('message', async (data) => {
            try {
                const msg = JSON.parse(data.toString());
                if (msg[0] === 'EVENT') await this.#handleEvent(msg[2]);
            } catch (err) {
                this.#emitRunEvent('error', { agentName: this.profile.name, error: String(err), context: 'message_parse' });
            }
        });
    }

    #log(msg: string) {
        console.log(this.color(`[${this.profile.name}]: ${msg}`));
    }

    #subscribe() {
        if (this.#relay.readyState !== WebSocket.OPEN) return;

        const filter = {
            kinds: SIMULATION_CONFIG.kinds,
            limit: SIMULATION_CONFIG.subscriptionLimit,
        };
        this.#relay.send(JSON.stringify(['REQ', `sub-${this.id}`, filter]));
    }

    async #handleEvent(event: NostrEvent) {
        if (this.#seenEvents.has(event.id) || event.pubkey === this.pubkey) return;
        this.#seenEvents.add(event.id);

        if (event.kind === SEALED_RESPONSE_KIND) {
            this.#handleSealedResponse(event);
            return;
        }

        let note: Note;
        try {
            note = convertEventToNote(event);
        } catch (e) {
            this.#log(`Error converting event to note: ${e}`);
            this.#emitRunEvent('error', { agentName: this.profile.name, error: String(e), context: 'note_conversion' });
            return;
        }

        // Simulate match processing delay (friction injection)
        if (!this.#fastMode) {
            const matchDelay = sampleDelay(SIMULATION_CONFIG.matchProcessingMs);
            if (matchDelay > 0) {
                await new Promise(r => setTimeout(r, matchDelay));
            }
        }

        const myInterestsNote: Note = {
            ...note,
            id: `interest-${this.id}`,
            properties: this.profile.interests,
            priority: 1.0, // Use full priority for interest matching; don't inherit incoming note's priority
        };

        const { score, matches } = this.#engine.calculateMatchScore(myInterestsNote, note);

        if (score > SIMULATION_CONFIG.eventMatchThreshold) {
            this.#lastMatch = {pubkey: event.pubkey, note};
            this.#log(`Matched event from ${event.pubkey.slice(0, 8)} (Score: ${score.toFixed(2)})`);
            matches.forEach(m => {
                this.#log(`  - Matched: ${m.requestProp.key} ${m.requestProp.operator} ${m.offerProp.values.join(', ')}`);
            });

            // Emit match:found event (B2.1)
            this.#emitRunEvent('match:found', {
                agentId: this.id,
                agentName: this.profile.name,
                matchedEventId: event.id,
                matchedPubkey: event.pubkey.slice(0, 8),
                score,
                matches: matches.map(m => ({
                    request: `${m.requestProp.key} ${m.requestProp.operator}`,
                    offer: m.offerProp.values.join(', '),
                    score: m.compatibility,
                })),
            });

            this.#publishExplanation(event.pubkey, score, matches);
        }
    }

    public async publishJob(inputMethod: string = 'raw') {
        await this.#publishWithConfig('job', inputMethod);
    }

    public async publishOffer(inputMethod: string = 'raw') {
        await this.#publishWithConfig('offer', inputMethod);
    }

    public async sendMessage(targetId: string, message: string) {
        const content = `[@${targetId}] ${message}`;
        await this.#publish(content, [], 'chat');
    }

    public async sendSealedResponse(body: string, targetPubkey?: string): Promise<{eventId: string; sealed: string} | null> {
        const target = targetPubkey ?? this.#lastMatch?.pubkey;
        if (!target) {
            this.#log('No match to respond to');
            return null;
        }

        const response = createNote({
            title: `Re: ${this.#lastMatch?.note.title ?? 'match'}`,
            content: body,
            tags: ['response', 'match'],
            properties: [
                {key: 'intent', operator: 'is', values: ['response'], role: 'marker'},
                {key: 'inResponseTo', operator: 'is', values: [this.#lastMatch?.note.id ?? target], role: 'fact'},
            ],
        });
        const shared = {
            ...response,
            properties: [
                ...response.properties,
                {key: 'permission', operator: 'grant', values: ['network:transmit', `nostr:${target}`], role: 'marker' as const},
            ],
        };
        const request = createShareRequest(shared, {
            audience: 'recipient',
            transport: 'nostr',
            recipient: target,
            purpose: 'Sealed response',
            fields: response.properties.map(property => property.key),
        });
        const disclosure = buildDisclosure(shared, request);
        const sealed = sealShare(shared, disclosure, {
            senderPrivkey: this.#privkey,
            recipientPubkey: target,
        });
        const event = await this.#createEvent(SEALED_RESPONSE_KIND, sealed, [
            ['p', target],
            ['share', 'recipient', disclosure.contentHash],
        ]);
        this.#relay.send(JSON.stringify(['EVENT', event]));
        this.#log('Sent sealed response');
        return {eventId: event.id, sealed};
    }

    #handleSealedResponse(event: NostrEvent) {
        try {
            const opened = openShare(event.content, {
                recipientPrivkey: this.#privkey,
                senderPubkey: event.pubkey,
            });
            const sealedEntry: {from: string; body: string | null; fields?: Array<{key: string; values: string[]}>} = {
                from: event.pubkey,
                body: opened.body
            };
            if (opened.fields !== undefined) sealedEntry.fields = opened.fields;
            this.receivedSealed.push(sealedEntry);
            this.#log('Opened sealed response');
        } catch (error) {
            this.#log(`Could not open sealed response: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    async #publishWithConfig(type: Exclude<PublishType, 'chat'>, inputMethod: string) {
        const config = PUBLISH_CONFIGS[type](this.profile);
        const content = config.contentPrefix + config.properties.map(formatPropertyTag).join(' ');
        await this.#publish(content, config.properties, inputMethod);
    }

    async #createEvent(
        kind: number,
        content: string,
        tags: string[][]
    ): Promise<NostrEvent> {
        const sk = Uint8Array.from(Buffer.from(this.#privkey, 'hex'));
        return finalizeEvent({
            kind,
            created_at: Math.floor(Date.now() / 1000),
            tags,
            content,
        }, sk);
    }

    async #publishExplanation(matchedPubkey: string, score: number, details: any[]) {
        if (this.#relay.readyState !== WebSocket.OPEN) return;

        const explanation = {
            matcher: this.profile.name,
            matchedWith: matchedPubkey.slice(0, 8),
            score,
            details: details.map(d => ({
                request: `${d.requestProp.key} ${d.requestProp.operator}`,
                offer: d.offerProp.values.join(', '),
                score: d.score,
            }))
        };

        const event = await this.#createEvent(
            35001,
            JSON.stringify(explanation),
            [['p', matchedPubkey]]
        );

        this.#relay.send(JSON.stringify(['EVENT', event]));
    }

    async #publish(content: string, properties: Property[], inputMethod: string = 'raw') {
        if (this.#relay.readyState !== WebSocket.OPEN) {
            this.#log('Relay not connected, cannot publish.');
            return;
        }

        // Simulate local processing delay (friction injection)
        if (!this.#fastMode) {
            const publishDelay = sampleDelay(SIMULATION_CONFIG.publishDelayMs);
            if (publishDelay > 0) await new Promise(r => setTimeout(r, publishDelay));
        }

        const privacyTags = await getPrivacyTags(properties, 'public');
        const indexTags = properties.map(p => ['t', `prop:${p.key}`]);
        const methodTag = ['input-method', inputMethod];

        const event = await this.#createEvent(
            35000,
            content,
            [...privacyTags, ...indexTags, methodTag]
        );

        // Simulate network latency (RTT)
        if (!this.#fastMode) {
            const networkLatency = sampleDelay(SIMULATION_CONFIG.networkLatencyMs);
            if (networkLatency > 0) await new Promise(r => setTimeout(r, networkLatency));

            // Simulate potential network failure
            if (Math.random() < SIMULATION_CONFIG.networkFailureRate) {
                this.#log('Simulated network failure - message dropped');
                this.#emitRunEvent('error', { agentName: this.profile.name, error: 'network_failure', context: 'publish' });
                return;
            }
        }

        this.#relay.send(JSON.stringify(['EVENT', event]));
        this.#log(`Published: "${content.slice(0, 50)}..."`);
    }

    /** Close the agent's relay connection */
    close(): void {
        if (this.#relay.readyState === WebSocket.OPEN) {
            this.#relay.close(1000, 'agent shutdown');
        }
    }
}
