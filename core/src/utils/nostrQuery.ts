import { SimplePool, Filter } from 'nostr-tools';
import type { NostrEvent } from '../types/index.js';

export const queryEventsWithTimeout = (
  pool: SimplePool,
  relays: string[],
  filters: Filter[],
  timeoutMs = 5000,
): Promise<NostrEvent[]> => {
  // Use pool.querySync for each filter (more efficient than subscribeMap)
  // querySync takes a single filter, so we call it for each filter
  const promises = filters.map(filter =>
    pool.querySync(relays, filter, { maxWait: timeoutMs }).catch(() => [])
  );
  return Promise.all(promises).then(results => results.flat() as NostrEvent[]);
};
