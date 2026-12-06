import { SimplePool, Filter } from 'nostr-tools';
import type { NostrEvent } from '../types/index.js';

/**
 * Query historical events from relays with a timeout.
 * Uses pool.querySync for each filter (more efficient than subscribeMap).
 */
export const queryEventsWithTimeout = (
  pool: SimplePool,
  relays: string[],
  filters: Filter[],
  timeoutMs = 5000,
): Promise<NostrEvent[]> => {
  const promises = filters.map(filter =>
    pool.querySync(relays, filter, { maxWait: timeoutMs }).catch(() => [])
  );
  return Promise.all(promises).then(results => results.flat() as NostrEvent[]);
};

/**
 * Alias for queryEventsWithTimeout - more descriptive name for historical event fetching.
 * Used by useNostrProfile, useContacts, useNostrEvents.
 */
export const fetchHistoricalEvents = queryEventsWithTimeout;
