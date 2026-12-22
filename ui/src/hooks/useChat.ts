import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {getPublicKey, nip04} from 'nostr-tools';
import type {Contact, NostrEvent} from '@notention/core/network/nostr';
import {hexToBytes, pool, queryEventsWithTimeout, resolveRelays} from '@notention/core/network/nostr';
import {useNostrProfile} from './useNostrProfile';
import {useSettings} from './useSettingsContext';
import {addContact as addContactToNostr} from '../services/NostrService';

interface UseChatProps {
    privkey: string | null;
    pubkey: string | null;
    selectedContact: Contact | null;
}

export function useChat({privkey, pubkey, selectedContact}: UseChatProps) {
    const {settings, settingsLoading} = useSettings();
    const relays = useMemo(() => resolveRelays(settings.nostr.relays), [settings.nostr.relays]);

    const [contacts, setContacts] = useState<Contact[]>([]);
    const [contactsLoading, setContactsLoading] = useState(true);

    // Fetch contact list (kind:3) - inline instead of useContacts
    useEffect(() => {
        if (settingsLoading || !pubkey) {
            setContactsLoading(false);
            return;
        }

        let cancelled = false;

        const runEffect = async () => {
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
                            const pubkey = tag[1];
                            return tag[0] === 'p' && pubkey ? [{pubkey}] : [];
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
                                const pubkey = tag[1];
                                return tag[0] === 'p' && pubkey ? [{pubkey}] : [];
                            });
                        setContacts(newContacts);
                        setContactsLoading(false);
                    },
                    onclose: () => setContactsLoading(false),
                }
            );

            const timer = setTimeout(() => {
                setContactsLoading(false);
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
        await addContactToNostr({privkey, pubkey, relays}, newPubkey);
        setContacts(prev => {
            if (prev.some(c => c.pubkey === newPubkey)) return prev;
            return [...prev, {pubkey: newPubkey}];
        });
    }, [privkey, pubkey, relays]);

    // Fetch profiles for contacts - uses shared cache in useNostrProfile
    const contactPubkeys = useMemo(() => contacts.map(c => c.pubkey), [contacts]);
    const contactProfiles = useNostrProfile(contactPubkeys);

    const [messages, setMessages] = useState<
        Record<string, (NostrEvent & {content: string})[]>
    >({});

    const addMessage = useCallback(
        (peerPubkey: string, event: NostrEvent, decryptedContent: string) => {
            setMessages((prev) => {
                const existing = prev[peerPubkey] || [];
                if (existing.some((m) => m.id === event.id)) return prev;
                const newMessages = [
                    ...existing,
                    {...event, content: decryptedContent},
                ];
                newMessages.sort((a, b) => a.created_at - b.created_at);
                return {...prev, [peerPubkey]: newMessages.slice(-100)};
            });
        },
        []
    );

    const handleDecryption = useCallback(
        async (event: NostrEvent) => {
            if (!privkey || !pubkey) return;
            try {
                const peerPubkey =
                    event.pubkey === pubkey
                        ? event.tags.find((t) => t[0] === 'p')?.[1]
                        : event.pubkey;
                if (!peerPubkey) return;

                const decryptedContent = await nip04.decrypt(
                    privkey,
                    peerPubkey,
                    event.content
                );
                addMessage(peerPubkey, event, decryptedContent);
            } catch {
                // Suppress errors
            }
        },
        [privkey, pubkey, addMessage]
    );

    // Subscribe to messages for the selected contact
    useEffect(() => {
        if (!selectedContact || !pubkey || !privkey) return;

        const sub = pool.subscribeMany(
            relays,
            {
                kinds: [4],
                authors: [pubkey, selectedContact.pubkey],
                '#p': [pubkey, selectedContact.pubkey]
            },
            {onevent: handleDecryption}
        );

        return () => sub.close();
    }, [selectedContact, pubkey, privkey, handleDecryption, relays]);

    return {
        contacts,
        contactProfiles,
        addContact,
        messages,
        isLoading: contactsLoading,
        addMessage,
    };
}