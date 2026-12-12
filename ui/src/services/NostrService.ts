import { finalizeEvent } from 'nostr-tools';
import {
    resolveRelays,
    hexToBytes,
    Logger,
    pool,
    queryEvents
} from '@notention/core';

export interface NostrIdentity {
    privkey: string | null;
    pubkey: string | null;
    relays: string[];
}

const logger = Logger.getInstance();

/** Append a contact to the author's kind-3 event. Explicit-arg (#52,
 *  TODO49 decision 7): the caller supplies the identity it already
 *  derives, so no singleton has to be kept in sync from Settings. */
export async function addContact(identity: NostrIdentity, newPubkey: string): Promise<void> {
    const { privkey, pubkey } = identity;
    if (!privkey || !pubkey) throw new Error("No identity configured");
    const relays = resolveRelays(identity.relays);

    try {
        // Fetch existing contacts (Kind 3)
        const events = await queryEvents(pool, relays, [
            { kinds: [3], authors: [pubkey], limit: 1 }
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
            logger.info(`Contact ${newPubkey} already exists.`);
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
            hexToBytes(privkey)
        );

        await Promise.all(pool.publish(relays, event));
        logger.info(`Added contact ${newPubkey}`);

    } catch (e) {
        logger.error("Failed to add contact", e instanceof Error ? e : new Error(String(e)));
        throw e;
    }
}
