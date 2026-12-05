/**
 * Shared Journal Types and Utilities (Phase 3.1)
 * Can be imported by both Node.js and browser builds
 */

import type { EvidenceClass } from '../schemas/evidence.js';
import {
    filterEventsByTime,
    aggregateByKey,
    rankAggregates as sharedRankAggregates,
    groupByKey,
    createConfig,
    msToDays,
    decay,
    logCount,
    type DigestConfig,
    DEFAULT_DIGEST_CONFIG,
    EVIDENCE_CLASS_WEIGHTS,
    MS_PER_DAY,
} from './shared/pipeline.js';
import type { FrictionKind, FrictionEvent, FrictionAggregate, FrictionSignal, JournalConfig } from './frictionUtils.js';
import { inferEvidenceClass, computeWeight } from './frictionUtils.js';

// Re-export shared pipeline functions
export {
    filterEventsByTime,
    aggregateByKey,
    rankAggregates,
    groupByKey,
    createConfig,
    msToDays,
    decay,
    logCount,
    type DigestConfig,
    DEFAULT_DIGEST_CONFIG,
    EVIDENCE_CLASS_WEIGHTS,
    MS_PER_DAY,
} from './shared/pipeline.js';

// Re-export frictionUtils functions
export {
    inferEvidenceClass,
    computeWeight,
    serializeFrictionEvents,
    parseFrictionJsonl,
    filterFrictionEventsSince,
    createSessionId,
    aggregateEvents,
    rankAggregates as rankFrictionAggregates,
    groupSignalsByWorkflow,
    createDigestConfig,
    type FrictionKind,
    type FrictionEvent,
    type FrictionAggregate,
    type FrictionSignal,
    type FrictionJsonlParseResult,
    type JournalConfig,
} from './frictionUtils.js';

// Journal-specific constants
export const DIGEST_TOP_SIGNALS_PER_WORKFLOW = 5;
export const DIGEST_LOOKBACK_DAYS = 7;
export const DEFAULT_JOURNAL_RETENTION_DAYS = 90;
export const JOURNAL_AUTO_FLUSH_INTERVAL_MS = 30_000;

/**
 * Generate weekly digest (aggregates only, no PII)
 * Shared implementation for both Node and browser journals
 */
export function generateWeeklyDigest(
    signals: FrictionSignal[],
    config: JournalConfig,
    options: {
        topSignalsPerWorkflow?: number;
        lookbackDays?: number;
    } = {}
): string {
    const topSignalsPerWorkflow = options.topSignalsPerWorkflow ?? DIGEST_TOP_SIGNALS_PER_WORKFLOW;

    if (signals.length === 0) {
        return 'No friction events recorded this week.';
    }

    const byWorkflow = groupByKey(signals, s => s.workflow);

    let digest = `📊 Friction Digest — ${new Date().toISOString().split('T')[0]}\n\n`;

    for (const [workflow, items] of byWorkflow) {
        digest += `## ${workflow}\n`;
        for (const item of items.slice(0, topSignalsPerWorkflow)) {
            const evidenceIcon = { measured: '🔴', observed: '🟡', hypothesized: '🟢', asserted: '⚪' }[item.evidenceClass];
            digest += `  ${evidenceIcon} ${item.kind} (${item.seam}): ${item.count}×, ${item.ageDays}d old, weight ${item.weight.toFixed(2)}\n`;
        }
        digest += '\n';
    }

    digest += `---\nSignals: ${signals.length} | Retention: ${config.retentionDays}d | Opt-in: ${config.enabled ? 'ON' : 'OFF'}\n`;

    return digest;
}

/**
 * Aggregate friction counts per kind.
 * Shared implementation for both Node and browser journals.
 */
export function getFrictionCounts(
    signals: FrictionSignal[]
): Array<{ kind: FrictionKind; count: number; halfLifeWeightedCount: number }> {
    const byKind = new Map<FrictionKind, { count: number; halfLifeWeightedCount: number }>();

    for (const signal of signals) {
        const existing = byKind.get(signal.kind) ?? { count: 0, halfLifeWeightedCount: 0 };
        existing.count += signal.count;
        existing.halfLifeWeightedCount += signal.weight;
        byKind.set(signal.kind, existing);
    }

    return Array.from(byKind.entries())
        .map(([kind, data]) => ({ kind, ...data }))
        .sort((a, b) => b.halfLifeWeightedCount - a.halfLifeWeightedCount);
}

/**
 * Default journal configuration
 */
export const DEFAULT_JOURNAL_CONFIG: JournalConfig = {
    enabled: true,
    retentionDays: DEFAULT_JOURNAL_RETENTION_DAYS,
};

/**
 * Create a journal config with optional overrides
 */
export function createJournalConfig(overrides: Partial<JournalConfig> = {}): JournalConfig {
    return createConfig(DEFAULT_JOURNAL_CONFIG, overrides);
}