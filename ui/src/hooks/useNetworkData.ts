import {useMemo} from 'react';
import {getPublicKey} from 'nostr-tools';
import {hexToBytes, SEMANTIC_NOTE_KIND} from '@notention/core/network/nostr';
import {useNostrProfile} from './useNostrProfile';
import {useSettings} from './useSettingsContext';
import {useGardener} from './useGardener';
import {useNostrEvents, useCurrentUserPubkey} from './utils';

interface UseNetworkDataProps {
    relays?: string[];
}

export function useNetworkData({relays}: UseNetworkDataProps = {}) {
    const {settings} = useSettings();
    const {learnFromProperties} = useGardener();
    const effectiveRelays = settings.nostr?.relays || relays;

    const pubkey = useCurrentUserPubkey(settings.nostr?.privkey ?? undefined);

    const {
        events,
        isLoading,
        authorPubkeys,
        connect,
        disconnect,
        clear,
        addEvent,
    } = useNostrEvents({
        relays: effectiveRelays,
        kinds: [1, SEMANTIC_NOTE_KIND],
        limit: 50,
        batchMs: 500,
        loadingTimeoutMs: 10000, // Increased for test environment
        immediate: true,
        onProperties: learnFromProperties,
    });

    const profiles = useNostrProfile(authorPubkeys);

    // Keep setEvents for backward compatibility (used by useNetworkView)
    const setEvents = useMemo(() => addEvent, [addEvent]);

    return {
        events,
        isLoading,
        pubkey,
        profiles,
        setEvents,
        // New methods from useNostrEvents
        connect,
        disconnect,
        clear,
    };
}