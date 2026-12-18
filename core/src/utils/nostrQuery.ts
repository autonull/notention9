import { SimplePool, type Filter } from 'nostr-tools';
import type { NostrEvent } from '../types/index.js';

/**
 * Query historical events from relays with a timeout.
 * Uses pool.subscribeMap to batch all relay+filter combinations in one call.
 */
export const queryEventsWithTimeout = (
  pool: SimplePool,
  relays: string[],
  filters: Filter[],
  timeoutMs = 5000,
): Promise<NostrEvent[]> => {
  const requests = relays.flatMap(url => filters.map(filter => ({ url, filter })));

  return new Promise<NostrEvent[]>((resolve, reject) => {
    const events: NostrEvent[] = [];
    let resolved = false;

    const sub = pool.subscribeMap(requests, {
      maxWait: timeoutMs,
      onevent: (event: NostrEvent) => {
        events.push(event);
      },
      oneose: () => {
        if (!resolved) {
          resolved = true;
          sub.close();
          resolve(events);
        }
      },
      onclose: (reason) => {
        if (!resolved) {
          resolved = true;
          resolve(events);
        }
      }
    });
  });
};

/**
 * Alias for queryEventsWithTimeout - more descriptive name for historical event fetching.
 * Used by useNostrProfile, useContacts, useNostrEvents.
 */
export const fetchHistoricalEvents = queryEventsWithTimeout;
