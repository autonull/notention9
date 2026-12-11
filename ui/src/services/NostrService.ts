import { getPublicKey, SimplePool, finalizeEvent } from 'nostr-tools';
import {
    DEFAULT_RELAYS,
    resolveRelays,
    hexToBytes,
    Logger,
    pool as corePool,
    queryEvents
} from '@notention/core';

class NostrService {
    private pool: SimplePool;
    private privkey: string | null = null;
    private relays: string[] = DEFAULT_RELAYS;
    private pubkey: string | null = null;
    private logger = Logger.getInstance();

    constructor() {
        this.pool = new SimplePool();
    }

    setIdentity(privkey: string | null) {
        this.privkey = privkey;
        this.pubkey = null;

        if (!privkey) return;

        try {
            this.pubkey = getPublicKey(hexToBytes(privkey));
        } catch (e) {
            this.logger.error("Invalid private key provided to NostrService", e instanceof Error ? e : new Error(String(e)));
        }
    }

    setRelays(relays: string[]) {
        this.relays = resolveRelays(relays);
    }

    async addContact(newPubkey: string): Promise<void> {
        if (!this.privkey || !this.pubkey) throw new Error("No identity configured");

        try {
            // Fetch existing contacts (Kind 3)
            const events = await queryEvents(corePool, this.relays, [
                { kinds: [3], authors: [this.pubkey], limit: 1 }
            ]);

            const firstEvent = events[0];
            let currentTags: string[][] = [];
            if (firstEvent) {
                // Keep existing tags (not just 'p', but usually kind 3 is mostly p and relays)
                // We should preserve all tags actually, to not lose relay lists (which are often stored in content or tags)
                currentTags = firstEvent.tags;
            }

            // Check if already exists
            if (currentTags.some(t => t[0] === 'p' && t[1] === newPubkey)) {
                this.logger.info(`Contact ${newPubkey} already exists.`);
                return;
            }

            // Append new contact
            const newTags = [...currentTags, ['p', newPubkey]];

            const event = finalizeEvent(
                {
                    kind: 3,
                    created_at: Math.floor(Date.now() / 1000),
                    tags: newTags,
                    content: firstEvent?.content ?? '', // Preserve content (often relay list)
                },
                hexToBytes(this.privkey)
            );

            await Promise.all(this.pool.publish(this.relays, event));
            this.logger.info(`Added contact ${newPubkey}`);

        } catch (e) {
            this.logger.error("Failed to add contact", e instanceof Error ? e : new Error(String(e)));
            throw e;
        }
    }
}

export const nostrService = new NostrService();
