import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {getPublicKey} from 'nostr-tools';
import type {NostrEvent} from '@notention/core/network/nostr';
import type {Property} from '@notention/core/ontology';
import {
    DEFAULT_RELAYS,
    extractPropertiesFromTags,
    hexToBytes,
    pool,
    queryEventsWithTimeout,
    SEMANTIC_NOTE_KIND
} from '@notention/core/network/nostr';

export interface UseNostrEventsOptions {
    /** Relay URLs to connect to */
    relays?: string[];
    /** Event kinds to subscribe to */
    kinds?: number[];
    /** Limit per relay */
    limit?: number;
    /** Additional filters */
    filters?: Record<string, any>;
    /** Batch events before updating state (ms) */
    batchMs?: number;
    /** Initial loading timeout (ms) */
    loadingTimeoutMs?: number;
    /** Whether to auto-connect on mount */
    immediate?: boolean;
    /** Callback when new events arrive */
    onEvent?: (event: NostrEvent) => void;
    /** Callback when batch is flushed */
    onBatch?: (events: NostrEvent[]) => void;
    /** Callback for passive learning from event properties */
    onProperties?: (properties: Property[]) => void;
}

export interface UseNostrEventsReturn {
    /** All received events */
    events: NostrEvent[];
    /** Whether currently loading initial events */
    isLoading: boolean;
    /** Current subscription error if any */
    error: Error | null;
    /** Unique author pubkeys from events */
    authorPubkeys: string[];
    /** Subscribe/connect to relays */
    connect: () => void;
    /** Unsubscribe/disconnect from relays */
    disconnect: () => void;
    /** Clear all events */
    clear: () => void;
    /** Manually add an event (for optimistic updates) */
    addEvent: (event: NostrEvent) => void;
}

/**
 * Shared hook for subscribing to Nostr events from relays.
 * Handles connection lifecycle, event batching, deduplication, and passive learning.
 * Used by useNetworkData, useNetworkDiscovery, useNetworkManagement, useNetworkView.
 */
export function useNostrEvents(
    options: UseNostrEventsOptions = {}
): UseNostrEventsReturn {
    const {
        relays = DEFAULT_RELAYS,
        kinds = [1, SEMANTIC_NOTE_KIND],
        limit = 50,
        filters = {},
        batchMs = 500,
        loadingTimeoutMs = 1500,
        immediate = true,
        onEvent,
        onBatch,
        onProperties,
    } = options;

    const [events, setEvents] = useState<NostrEvent[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const seenEventIdsRef = useRef(new Set<string>());
    const pendingEventsRef = useRef<NostrEvent[]>([]);
    const batchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const subscriptionRef = useRef<any>(null);
    const loadingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const isConnectedRef = useRef(false);
    const optionsRef = useRef(options);
    optionsRef.current = options;

    const authorPubkeys = useMemo(() => {
        const pubkeys = new Set(events.map(e => e.pubkey));
        return Array.from(pubkeys);
    }, [events]);

    const flushBatch = useCallback(() => {
        const {onBatch: batchCb, onProperties: propsCb} = optionsRef.current;
        
        if (pendingEventsRef.current.length > 0) {
            const newEvents = [...pendingEventsRef.current];
            setEvents(prev => [...prev, ...newEvents]);

            // Passive learning: extract properties from new events
            if (propsCb) {
                const allProps = newEvents.flatMap(evt => 
                    extractPropertiesFromTags(evt.tags)
                );
                if (allProps.length > 0) {
                    propsCb(allProps);
                }
            }

            batchCb?.(newEvents);
            pendingEventsRef.current = [];
        }
        batchTimeoutRef.current = null;
    }, []);

    const handleEvent = useCallback((event: NostrEvent) => {
        const {onEvent: eventCb} = optionsRef.current;
        
        if (!seenEventIdsRef.current.has(event.id)) {
            seenEventIdsRef.current.add(event.id);
            pendingEventsRef.current.push(event);
            eventCb?.(event);

            if (!batchTimeoutRef.current) {
                batchTimeoutRef.current = setTimeout(flushBatch, batchMs);
            }
        }
    }, [batchMs, flushBatch]);

    const connect = useCallback(async () => {
        if (isConnectedRef.current) return;
        
        // Don't connect if no relays configured
        if (!relays || relays.length === 0) {
            console.log('[useNostrEvents] connect skipped: no relays');
            return;
        }
        
        console.log('[useNostrEvents] connect called, relays:', relays);
        setIsLoading(true);
        setError(null);
        seenEventIdsRef.current.clear();
        pendingEventsRef.current = [];
        
        if (batchTimeoutRef.current) {
            clearTimeout(batchTimeoutRef.current);
            batchTimeoutRef.current = null;
        }

        try {
            const {kinds: currentKinds, limit: currentLimit, filters: currentFilters} = optionsRef.current;
            
            // Fetch historical events first (before subscribing to live events)
            try {
                console.log('[useNostrEvents] querying historical events...');
                const historicalEvents = await queryEventsWithTimeout(
                    pool,
                    relays,
                    [{...(currentKinds !== undefined ? {kinds: currentKinds} : {}), ...(currentLimit !== undefined ? {limit: currentLimit} : {}), ...currentFilters}],
                    5000
                );
                console.log('[useNostrEvents] historical events fetched:', historicalEvents.length);
                for (const event of historicalEvents) {
                    handleEvent(event);
                }
            } catch (e) {
                console.log('[useNostrEvents] historical query failed:', e);
                // Ignore fetch errors, subscription will catch live events
            }

            subscriptionRef.current = pool.subscribeMany(
                relays,
                {...(currentKinds !== undefined ? {kinds: currentKinds} : {}), ...(currentLimit !== undefined ? {limit: currentLimit} : {}), ...currentFilters},
                {onevent: handleEvent}
            );

            isConnectedRef.current = true;
            // The historical query settled above (EOSE or its maxWait), so
            // the relay has answered: end loading now and let live events
            // stream in via subscriptions. Waiting out loadingTimeoutMs
            // after this point left the network/explore feed on its
            // skeleton for a guaranteed 10s past the answer;
            // the timeout remains below only as a backstop.
            setIsLoading(false);
            console.log('[useNostrEvents] subscription created, loading cleared; timeout backstop:', loadingTimeoutMs);

            loadingTimeoutRef.current = setTimeout(() => {
                console.log('[useNostrEvents] loading timeout fired');
                setIsLoading(false);
            }, loadingTimeoutMs);
        } catch (err) {
            console.log('[useNostrEvents] connect error:', err);
            const error = err instanceof Error ? err : new Error(String(err));
            setError(error);
            setIsLoading(false);
            isConnectedRef.current = false;
        }
    }, [relays, handleEvent, loadingTimeoutMs]);

    const disconnect = useCallback(() => {
        if (subscriptionRef.current) {
            subscriptionRef.current.close();
            subscriptionRef.current = null;
        }
        if (batchTimeoutRef.current) {
            clearTimeout(batchTimeoutRef.current);
            batchTimeoutRef.current = null;
        }
        if (loadingTimeoutRef.current) {
            clearTimeout(loadingTimeoutRef.current);
            loadingTimeoutRef.current = null;
        }
        isConnectedRef.current = false;
        setIsLoading(false);
    }, []);

    const clear = useCallback(() => {
        setEvents([]);
        seenEventIdsRef.current.clear();
        pendingEventsRef.current = [];
    }, []);

    const addEvent = useCallback((event: NostrEvent) => {
        if (!seenEventIdsRef.current.has(event.id)) {
            seenEventIdsRef.current.add(event.id);
            setEvents(prev => [...prev, event]);
        }
    }, []);

    // Auto-connect on mount
    useEffect(() => {
        if (immediate) {
            connect();
        }
        return () => {
            disconnect();
        };
    }, []); // Only run once on mount/unmount

    // Reconnect when relays or kinds change, or connect when relays become available
    const prevRelaysRef = useRef(relays);
    const prevKindsRef = useRef(kinds);
    const prevLimitRef = useRef(limit);

    const arraysEqual = (a: unknown[], b: unknown[]) => {
        if (a === b) return true;
        if (!a || !b || a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) return false;
        }
        return true;
    };

    useEffect(() => {
        const relaysChanged = prevRelaysRef.current !== relays;
        const kindsChanged = !arraysEqual(prevKindsRef.current as unknown[], kinds as unknown[]);
        const limitChanged = prevLimitRef.current !== limit;
        const relaysNowAvailable = relays && relays.length > 0 && (!prevRelaysRef.current || prevRelaysRef.current.length === 0);

        console.log('[useNostrEvents] reconnect check:', {relaysChanged, kindsChanged, limitChanged, relaysNowAvailable, isConnected: isConnectedRef.current, relays});

        if (isConnectedRef.current && (relaysChanged || kindsChanged || limitChanged)) {
            console.log('[useNostrEvents] reconnecting...');
            prevRelaysRef.current = relays;
            prevKindsRef.current = kinds;
            prevLimitRef.current = limit;
            disconnect();
            connect();
        } else if (relaysNowAvailable && !isConnectedRef.current) {
            console.log('[useNostrEvents] connecting for first time (relays now available)...');
            prevRelaysRef.current = relays;
            prevKindsRef.current = kinds;
            prevLimitRef.current = limit;
            connect();
        }
    }, [relays, kinds, limit, disconnect, connect]);

    return {
        events,
        isLoading,
        error,
        authorPubkeys,
        connect,
        disconnect,
        clear,
        addEvent,
    };
}

/**
 * Hook for getting the current user's pubkey from settings.
 * Extracted from useNetworkData for reuse.
 */
export function useCurrentUserPubkey(privkey: string | undefined): string | null {
    return useMemo(
        () => privkey ? getPublicKey(hexToBytes(privkey)) : null,
        [privkey]
    );
}