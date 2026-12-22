import {useEffect, useMemo, useRef, useState} from 'react';
import type {NostrEvent, NostrProfile} from '@notention/core/network/nostr';
import {Logger} from '@notention/core/utils';
import {pool, queryEventsWithTimeout, resolveRelays} from '@notention/core/network/nostr';
import {useSettings} from './useSettingsContext';

const profileCache = new Map<string, NostrProfile>();
const requestedPubkeys = new Set<string>();

export function useNostrProfile(
    pubkeys: string[]
): Record<string, NostrProfile> {
    const {settings} = useSettings();
    const relays = useMemo(() => resolveRelays(settings.nostr.relays), [settings.nostr.relays]);
    // Use a stable key for dependency tracking to avoid loops if pubkeys is a new array literal with same content
    const pubkeysKey = useMemo(() => pubkeys.slice().sort().join(','), [pubkeys]);

    // Ref to access the latest pubkeys array inside useEffect without triggering re-runs on reference change
    const pubkeysRef = useRef(pubkeys);
    useEffect(() => {
        pubkeysRef.current = pubkeys;
    }, [pubkeys]);

    const [profiles, setProfiles] = useState<Record<string, NostrProfile>>(() => {
        const initialProfiles: Record<string, NostrProfile> = {};
        pubkeys.forEach((pk) => {
            if (profileCache.has(pk)) {
                initialProfiles[pk] = profileCache.get(pk)!;
            }
        });
        return initialProfiles;
    });

    useEffect(() => {
        let cancelled = false;

        const runEffect = async () => {
            const currentPubkeys = pubkeysRef.current;

            const pubkeysToFetch = currentPubkeys.filter(
                (pk) => !profileCache.has(pk) && !requestedPubkeys.has(pk)
            );

            // If nothing to fetch, just ensure we have latest from cache (in case cache updated elsewhere)
            if (pubkeysToFetch.length === 0) {
                setProfiles((currentProfiles) => {
                    const newProfiles: Record<string, NostrProfile> = {};
                    let hasChanged = false;

                    currentPubkeys.forEach((pk) => {
                        if (profileCache.has(pk)) {
                            newProfiles[pk] = profileCache.get(pk)!;
                            if (currentProfiles[pk] !== newProfiles[pk]) {
                                hasChanged = true;
                            }
                        }
                    });

                    if (
                        hasChanged ||
                        Object.keys(newProfiles).length !== Object.keys(currentProfiles).length
                    ) {
                        return newProfiles;
                    }
                    return currentProfiles;
                });
                return;
            }

            pubkeysToFetch.forEach((pk) => requestedPubkeys.add(pk));

            const handleEvent = (event: NostrEvent) => {
                try {
                    const profile = JSON.parse(event.content) as NostrProfile;
                    profileCache.set(event.pubkey, profile);
                    if (!cancelled) {
                        setProfiles((prev) => ({...prev, [event.pubkey]: profile}));
                    }
                } catch (e) {
                    Logger.getInstance().warn('Failed to parse Nostr profile', e instanceof Error ? e : new Error(String(e)));
                }
            };

            // Fetch historical profile events first (before subscribing to new ones)
            try {
                const events = await queryEventsWithTimeout(
                    pool,
                    relays,
                    [{kinds: [0], authors: pubkeysToFetch, limit: pubkeysToFetch.length}],
                    5000
                );
                for (const event of events) {
                    handleEvent(event);
                }
            } catch {
                // Ignore fetch errors, subscription will catch live events
            }

            if (cancelled) return;

            const sub = pool.subscribeMany(
                relays,
                {kinds: [0], authors: pubkeysToFetch},
                {
                    onevent: handleEvent,
                }
            );

            return () => {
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
    }, [pubkeysKey, relays]);

    return profiles;
};
