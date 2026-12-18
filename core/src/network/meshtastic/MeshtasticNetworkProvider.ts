import { type NetworkProvider, type NetworkTransport, type NetworkStatus } from '../types.js';
import { type Note, type PrivacyLevel, type OntologyNode, type Property } from '../../types/index.js';
import { type ScoredMatch } from '../../matching/bidirectional.js';
import { encode, decode } from 'cbor-x';
import { BaseNetworkProvider, type NetworkProviderConfig, type DiscoveryOptions } from '../BaseNetworkProvider.js';
import { WebSerialTransport, WebBluetoothTransport, MeshBridgeTransport } from '../transports/index.js';
import { PrivacyError } from '../networkGate.js';
import type { DeliveryReceipt, ShareRequest } from '../share.js';

export interface MeshtasticConfig extends NetworkProviderConfig {
    connectionType?: 'webserial' | 'http' | 'server-proxy';
    httpUrl?: string;
    nodeId?: string;
    transport?: NetworkTransport;
    saveReceivedNotes?: boolean;
    agentService?: any; // To allow proxying via AgentService if available
}

export class MeshtasticNetworkProvider extends BaseNetworkProvider implements NetworkProvider {
    readonly id = 'meshtastic';
    readonly name = 'Meshtastic';
    private _transport: NetworkTransport | null = null;
    override config: MeshtasticConfig = {};
    private seenNotes = new Map<string, Note>();

    constructor(config: MeshtasticConfig = {}) {
        super();
        this.config = config;
        if (config.transport) {
            this.setTransport(config.transport);
        }
    }

    static async createTransport(type: 'webserial' | 'bluetooth' | 'bridge', config: any = {}): Promise<NetworkTransport> {
        switch (type) {
            case 'webserial': {
                const transport = new WebSerialTransport(config);
                if (!WebSerialTransport.isSupported()) {
                    throw new Error('Web Serial API not supported');
                }
                await transport.connect();
                return transport;
            }
            case 'bluetooth': {
                const transport = new WebBluetoothTransport(config);
                if (!WebBluetoothTransport.isSupported()) {
                    throw new Error('Web Bluetooth API not supported');
                }
                await transport.connect();
                return transport;
            }
            case 'bridge': {
                const transport = new MeshBridgeTransport(config);
                if (!MeshBridgeTransport.isSupported()) {
                    throw new Error('WebSocket not supported');
                }
                await transport.connect();
                return transport;
            }
            default:
                throw new Error(`Unknown transport type: ${type}`);
        }
    }

    async connectTransport(type: 'webserial' | 'bluetooth' | 'bridge', config: any = {}): Promise<void> {
        const transport = await MeshtasticNetworkProvider.createTransport(type, config);
        this.setTransport(transport);
    }

    setTransport(transport: NetworkTransport | null) {
        this._transport = transport;
        if (this._transport) {
            this._transport.onData((data, from) => this.handleIncomingPacket(data, from));
        }
        this.emit('status_change', this.getStatus());
    }

    getStatus(): NetworkStatus {
        return {
            connected: !!this._transport,
            details: this.config.connectionType ? `Type: ${this.config.connectionType}` : undefined
        };
    }

    subscribe() {
        // Meshtastic uses transport-based push, no explicit subscription needed
    }

    unsubscribe() {
        // Meshtastic uses transport-based push, no explicit unsubscription needed
    }

    async sendShare(note: Note, request: ShareRequest): Promise<DeliveryReceipt> {
        if (!this.enabled) {
            throw new Error('Meshtastic is disabled');
        }

        const decision = this.canSend(note, request);
        if (!decision.allowed) {
            throw new PrivacyError(decision.reason);
        }
        if (request.audience === 'recipient') {
            throw new PrivacyError('Meshtastic cannot seal to a recipient; use a public or network share');
        }

        try {
            const includeBody = request.audience === 'public';
            const compactData = this.serializeNote(note, includeBody, includeBody);
            this.logger.info(`Sending compact note to Meshtastic mesh (${compactData.byteLength} bytes)`);

            if (compactData.byteLength > 230) {
                throw new PrivacyError(
                    `Meshtastic share is ${compactData.byteLength} bytes; the mesh limit is 230. Reduce the disclosure.`
                );
            }

            if (this._transport) {
                await this._transport.send(compactData);
            } else if (this.config.connectionType === 'server-proxy' && this.config.agentService) {
                this.logger.info("Meshtastic: Proxying send to AgentService");
                await this.config.agentService.meshSendNote(note);
            }
            return {
                transport: this.id,
                audience: request.audience,
                truncated: false,
                queued: false,
                ...(request.expiresAt ? {expiresAt: request.expiresAt} : {}),
            };
        } catch (e) {
            this.logger.error("Failed to send note over Meshtastic", e as Error);
            this.emit('error', { message: (e as Error).message, action: 'sendShare' });
            throw e;
        }
    }

    async discoverMatches(note: Note, ontology: OntologyNode[], privacyMode: PrivacyLevel): Promise<ScoredMatch[]> {
        return this.discoverWithEngine(
            { note, ontology, privacyMode, threshold: 0.3 },
            Array.from(this.seenNotes.values())
        );
    }

    serializeNote(note: Note, includeBody = true, includeProperties = true): Uint8Array {
        const maxProperties = 5;
        const maxContentLength = 100;

        const content = !includeBody
            ? ''
            : note.content.length > maxContentLength
                ? note.content.slice(0, maxContentLength - 3) + '...'
                : note.content;

        const compact = {
            type: 'note',
            i: note.id.slice(0, 8),
            c: content,
            p: includeProperties ? note.properties.slice(0, maxProperties).map(p => [p.key, p.operator, p.values]) : [],
            a: note.author ? note.author.slice(0, 8) : undefined,
            t: Math.floor(new Date(note.createdAt).getTime() / 1000)
        };

        try {
            return encode(compact);
        } catch (e) {
            this.logger.error("Failed to serialize note", e as Error);
            throw e;
        }
    }

    serializeDiscoveryRequest(note: Note): Uint8Array {
        const compact = {
            type: 'discover',
            i: note.id.slice(0, 8),
            p: note.properties.slice(0, 10).map(p => [p.key, p.operator, p.values]),
            t: Math.floor(Date.now() / 1000)
        };
        return encode(compact);
    }

    handleIncomingPacket(data: Uint8Array, fromNode: string) {
        try {
            const decoded = decode(data);
            if (!decoded || typeof decoded !== 'object') return;

            if (decoded.type === 'note' || (decoded.i && decoded.c)) {
                const note = this.mapToNote(decoded, fromNode);
                this.seenNotes.set(note.id, note);
                this.emit('note', note);
            } else if (decoded.type === 'discover') {
                this.emit('discovery_request', {
                    from: fromNode,
                    properties: (decoded.p || []).map((p: any) => ({
                        key: p[0],
                        operator: p[1],
                        values: p[2]
                    })),
                    noteId: decoded.i
                });
            }
        } catch (e) {
            this.logger.error("Failed to decode Meshtastic packet", e as Error);
            this.emit('error', { message: 'Packet decoding failed', from: fromNode });
        }
    }

    private mapToNote(data: any, fromNode: string): Note {
        const timestamp = new Date((data.t || Date.now() / 1000) * 1000).toISOString();
        return {
            id: `mesh-${fromNode}-${data.i}`,
            title: '',
            content: data.c,
            tags: [],
            properties: (data.p || []).map((p: any) => ({
                key: p[0],
                operator: p[1],
                values: p[2]
            })),
            createdAt: timestamp,
            updatedAt: timestamp,
            publishedAt: timestamp,
            source: {
                type: 'import',
                identifier: `meshtastic-${fromNode}`,
                timestamp: Date.now()
            },
            privacy: 'public',
            priority: 0.5,
            author: `mesh:${fromNode}`
        };
    }

    getNodeNoteId(nodeId: string): string {
        return `mesh-node-${nodeId}`;
    }

    handleTelemetry(nodeId: string, telemetry: any) {
        this.emit('telemetry', { nodeId, telemetry });
        this.emit('note', this.mapTelemetryToNote(nodeId, telemetry));
    }

    handlePosition(nodeId: string, position: any) {
        this.emit('position', { nodeId, position });
        this.emit('note', this.mapPositionToNote(nodeId, position));
    }

    mapTelemetryToNote(nodeId: string, telemetry: any, existingNote?: Note | null): Note {
        const props: Property[] = [
            { key: 'battery', val: telemetry.batteryLevel },
            { key: 'voltage', val: telemetry.voltage },
            { key: 'channel-utilization', val: telemetry.channelUtilization }
        ].filter(p => p.val != null && p.val !== '')
         .map(p => ({ key: p.key, operator: 'is', values: [String(p.val)] }));

        return this.mergeNodeProperties(nodeId, props, ['battery', 'voltage', 'channel-utilization'], existingNote);
    }

    mapPositionToNote(nodeId: string, pos: { latitude: number, longitude: number, altitude?: number }, existingNote?: Note | null): Note {
        const props: Property[] = [
            { key: 'location', val: `${pos.latitude},${pos.longitude}` },
            { key: 'altitude', val: pos.altitude }
        ].filter(p => p.val != null && p.val !== '')
         .map(p => ({ key: p.key, operator: 'is', values: [String(p.val)] }));

        return this.mergeNodeProperties(nodeId, props, ['location', 'altitude'], existingNote);
    }

    private mergeNodeProperties(nodeId: string, newProps: Property[], keysToRemove: string[], existingNote?: Note | null): Note {
        const timestamp = new Date().toISOString();
        if (existingNote) {
            return {
                ...existingNote,
                properties: [...existingNote.properties.filter(p => !keysToRemove.includes(p.key)), ...newProps],
                updatedAt: timestamp
            };
        }

        return {
            id: this.getNodeNoteId(nodeId),
            title: `Node ${nodeId}`,
            content: `Meshtastic Node ${nodeId}`,
            tags: ['meshtastic', 'node'],
            properties: newProps,
            createdAt: timestamp,
            updatedAt: timestamp,
            source: { type: 'import', identifier: `meshtastic-node-${nodeId}`, timestamp: Date.now() },
            privacy: 'public',
            priority: 0.1,
            author: `mesh:${nodeId}`
        };
    }
}