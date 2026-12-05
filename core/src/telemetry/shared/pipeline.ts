/**
 * Shared Pipeline Utilities
 * Generic filter → aggregate → rank → group pipeline for telemetry
 * Used by Journal, MatchDigest, and DigestPipeline
 */

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Evidence class weights for prioritization
 */
export const EVIDENCE_CLASS_WEIGHTS: Record<string, number> = {
    measured: 1.0,
    observed: 0.7,
    hypothesized: 0.4,
    asserted: 0.1,
};

/**
 * Default digest configuration
 */
export interface DigestConfig {
    lookbackDays: number;
    topSignalsPerWorkflow: number;
    evidenceClassWeights: Record<string, number>;
    decayHalfLifeDays: number;
    minCountForMeasured: number;
    minAgeForHypothesized: number;
}

export const DEFAULT_DIGEST_CONFIG: DigestConfig = {
    lookbackDays: 7,
    topSignalsPerWorkflow: 5,
    evidenceClassWeights: EVIDENCE_CLASS_WEIGHTS,
    decayHalfLifeDays: 30,
    minCountForMeasured: 3,
    minAgeForHypothesized: 14,
};

/**
 * Generic event filter by time range
 */
export function filterEventsByTime<T extends { bucket: string }>(
    events: T[],
    lookbackDays: number
): T[] {
    const cutoff = Date.now() - lookbackDays * MS_PER_DAY;
    return events.filter(e => new Date(e.bucket).getTime() >= cutoff);
}

/**
 * Simple aggregator for common case: count by key
 */
export function aggregateByKey<T extends { bucket: string }, K extends string>(
    events: T[],
    getKey: (event: T) => K,
    mergeExtra: (extra: unknown, event: T) => unknown = () => undefined,
    finalizeExtra: (extra: unknown) => unknown = e => e
): Array<{ key: K; count: number; firstSeen: string; lastSeen: string; extra: unknown }> {
    const map = new Map<K, { count: number; firstSeen: string; lastSeen: string; extra: unknown }>();

    for (const event of events) {
        const key = getKey(event);
        const existing = map.get(key);

        if (existing) {
            existing.count += 1;
            existing.lastSeen = event.bucket;
            existing.extra = mergeExtra(existing.extra, event);
        } else {
            map.set(key, {
                count: 1,
                firstSeen: event.bucket,
                lastSeen: event.bucket,
                extra: mergeExtra(undefined, event),
            });
        }
    }

    return Array.from(map.entries())
        .map(([key, value]) => ({
            key,
            count: value.count,
            firstSeen: value.firstSeen,
            lastSeen: value.lastSeen,
            extra: finalizeExtra(value.extra),
        }))
        .sort((a, b) => b.lastSeen.localeCompare(a.lastSeen));
}

/**
 * Generic ranker with configurable weight function
 */
export interface RankOptions<A, S> {
    computeAgeDays: (agg: A) => number;
    computeWeight: (agg: A, ageDays: number) => number;
    mapToSignal: (agg: A, ageDays: number, weight: number) => S;
}

export function rankAggregates<A, S>(
    aggregates: A[],
    options: RankOptions<A, S>
): S[] {
    return aggregates
        .map(agg => {
            const ageDays = options.computeAgeDays(agg);
            const weight = options.computeWeight(agg, ageDays);
            return options.mapToSignal(agg, ageDays, weight);
        })
        .sort((a, b) => {
            const wa = (a as unknown as { weight?: number }).weight ?? 0;
            const wb = (b as unknown as { weight?: number }).weight ?? 0;
            return wb - wa;
        });
}

/**
 * Generic grouper by a key function
 */
export function groupByKey<T, K extends string>(
    items: T[],
    getKey: (item: T) => K
): Map<K, T[]> {
    const groups = new Map<K, T[]>();
    for (const item of items) {
        const key = getKey(item);
        const arr = groups.get(key) ?? [];
        arr.push(item);
        groups.set(key, arr);
    }
    return groups;
}

/**
 * Create a default config with optional overrides
 */
export function createConfig<T>(defaults: T, overrides: Partial<T> = {}): T {
    return { ...defaults, ...overrides };
}

/**
 * Convert milliseconds to days (floor)
 */
export function msToDays(ms: number): number {
    return Math.floor(ms / MS_PER_DAY);
}

/**
 * Exponential decay function
 */
export function decay(ageDays: number, halfLifeDays: number): number {
    return Math.exp(-ageDays / halfLifeDays);
}

/**
 * Logarithmic count scaling
 */
export function logCount(count: number): number {
    return Math.log10(count + 1);
}