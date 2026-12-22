import { useMemo, useState, useEffect, useCallback } from 'react';
import { getPublicKey } from 'nostr-tools';
import { type Contact } from '@notention/core/network/nostr';
import { hexToBytes, pool, queryEventsWithTimeout, resolveRelays } from '@notention/core/network/nostr';
import { useSettings } from './useSettingsContext';
import { addContact as addContactToNostr } from '../services/NostrService';

export function useContacts() {
    const { settings, settingsLoading } = useSettings();
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const privkey = settings.nostr.privkey;
    const pubkey = privkey ? getPublicKey(hexToBytes(privkey)) : null;
    const relays = useMemo(() => resolveRelays(settings.nostr.relays), [settings.nostr.relays]);

    useEffect(() => {
        if (settingsLoading || !pubkey) {
            setIsLoading(false);
            return;
        }

        let cancelled = false;

        const runEffect = async () => {
            // Fetch historical contact list events first
            try {
                const events = await queryEventsWithTimeout(
                    pool,
                    relays,
                    [{kinds: [3], authors: [pubkey], limit: 1}],
                    5000
                );
                const latestEvent = events[events.length - 1];
                if (!cancelled && latestEvent) {
                    const newContacts: Contact[] = latestEvent.tags
                        .flatMap((tag) => {
                            const tagPubkey = tag[1];
                            return tag[0] === 'p' && tagPubkey ? [{pubkey: tagPubkey}] : [];
                        });
                    setContacts(newContacts);
                }
            } catch {
                // Ignore fetch errors, subscription will catch live events
            }

            if (cancelled) return;

            const sub = pool.subscribeMany(
                relays,
                {kinds: [3], authors: [pubkey], limit: 1},
                {
                    onevent: (event) => {
                        const newContacts: Contact[] = event.tags
                            .flatMap((tag) => {
                                const tagPubkey = tag[1];
                                return tag[0] === 'p' && tagPubkey ? [{pubkey: tagPubkey}] : [];
                            });
                        setContacts(newContacts);
                        setIsLoading(false);
                    },
                    onclose: () => setIsLoading(false),
                }
            );

            const timer = setTimeout(() => {
                setIsLoading(false);
            }, 3000);

            return () => {
                clearTimeout(timer);
                sub.close();
            };
        };

        const cleanup = runEffect();
        return () => {
            cancelled = true;
            if (cleanup && typeof cleanup.then === 'function') {
                cleanup.then((fn) => fn?.());
            }
        };
    }, [pubkey, relays, settingsLoading]);

    const addContact = useCallback(async (newPubkey: string) => {
        await addContactToNostr({ privkey: privkey ?? null, pubkey, relays }, newPubkey);
        // Optimistic update or refetch could happen here
        // For now, the subscription should pick up the new event if published to same relays
        // But pool.publish doesn't always trigger local subscribe immediately unless relayed back.
        // We can optimistically append.
        setContacts(prev => {
            if (prev.some(c => c.pubkey === newPubkey)) return prev;
            return [...prev, { pubkey: newPubkey }];
        });
    }, [privkey, pubkey, relays]);

    return {
        contacts,
        isLoading,
        addContact,
        pubkey // Expose pubkey for convenience
    };
};
