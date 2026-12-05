/**
 * Shared Match Digest Types and Utilities (W4.4)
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
} from './shared/pipeline.js';

export interface MatchDigestEvent {
    bucket: string;
    timestamp?: string;
    sessionId?: string;
    kind: 'new_match' | 'pending_action' | 'match_accepted' | 'match_dismissed' | 'action_completed';
    count: number;
    noteId?: string;
    matchId?: string;
    score?: number;
    actionType?: string;
}

export interface MatchDigestAggregate {
    bucket: string;
    kind: MatchDigestEvent['kind'];
    count: number;
    noteIds: string[];
    matchIds: string[];
    firstSeen: string;
    lastSeen: string;
    avgScore?: number;
}

export interface MatchDigestSignal {
    bucket: string;
    kind: MatchDigestEvent['kind'];
    count: number;
    ageDays: number;
    weight: number;
    noteIds: string[];
    matchIds: string[];
    avgScore?: number;
}

export interface MatchDigestConfig {
    lookbackDays: number;
    topSignalsPerKind: number;
    minScoreForNewMatch: number;
    quietHoursStart?: number;
    quietHoursEnd?: number;
    enabled: boolean;
    retentionDays?: number;
    lastPurge?: string;
}

export const DEFAULT_MATCH_DIGEST_CONFIG: MatchDigestConfig = {
    lookbackDays: 7,
    topSignalsPerKind: 5,
    minScoreForNewMatch: 0.5,
    quietHoursStart: 22,
    quietHoursEnd: 8,
    enabled: false,
    retentionDays: 90,
};

export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isInQuietHours(config: MatchDigestConfig, date: Date = new Date()): boolean {
    if (config.quietHoursStart === undefined || config.quietHoursEnd === undefined) {
        return false;
    }
    const hour = date.getHours();
    const start = config.quietHoursStart;
    const end = config.quietHoursEnd;

    if (start <= end) {
        return hour >= start && hour < end;
    } else {
        return hour >= start || hour < end;
    }
}

// Re-export shared pipeline functions
export { filterEventsByTime, msToDays, createConfig, groupByKey } from './shared/pipeline.js';

// MatchDigest-specific aggregate function (uses noteIds/matchIds/avgScore)
export function aggregateEvents(events: MatchDigestEvent[]): MatchDigestAggregate[] {
    return aggregateByKey(
        events,
        e => `${e.bucket}|${e.kind}`,
        (extra, event) => {
            const prev = (extra as MatchDigestAggregateExtra) ?? { noteIds: [], matchIds: [], totalScore: 0, scoreCount: 0 };
            return {
                noteIds: event.noteId ? [...prev.noteIds, event.noteId] : prev.noteIds,
                matchIds: event.matchId ? [...prev.matchIds, event.matchId] : prev.matchIds,
                totalScore: event.score !== undefined ? prev.totalScore + event.score : prev.totalScore,
                scoreCount: event.score !== undefined ? prev.scoreCount + 1 : prev.scoreCount,
            };
        },
        extra => {
            const e = extra as MatchDigestAggregateExtra;
            return {
                noteIds: e.noteIds,
                matchIds: e.matchIds,
                avgScore: e.scoreCount > 0 ? e.totalScore / e.scoreCount : undefined,
            };
        }
    ).map(r => {
        const extra = r.extra as MatchDigestAggregateResultExtra;
        return {
            bucket: r.key.split('|')[0],
            kind: r.key.split('|')[1] as MatchDigestEvent['kind'],
            count: r.count,
            noteIds: extra.noteIds,
            matchIds: extra.matchIds,
            firstSeen: r.firstSeen,
            lastSeen: r.lastSeen,
            avgScore: extra.avgScore,
        };
    }) as MatchDigestAggregate[];
}

interface MatchDigestAggregateResultExtra {
    noteIds: string[];
    matchIds: string[];
    avgScore?: number;
}

interface MatchDigestAggregateExtra {
    noteIds: string[];
    matchIds: string[];
    totalScore: number;
    scoreCount: number;
}

// MatchDigest-specific rank function
export function rankAggregates(
    aggregates: MatchDigestAggregate[],
    config: MatchDigestConfig = DEFAULT_MATCH_DIGEST_CONFIG
): MatchDigestSignal[] {
    return sharedRankAggregates(
        aggregates,
        {
            computeAgeDays: agg => msToDays(Date.now() - new Date(agg.lastSeen).getTime()),
            computeWeight: (agg, ageDays) => agg.count * Math.exp(-ageDays / 7),
            mapToSignal: (agg, ageDays, weight) => ({
                ...agg,
                ageDays,
                weight,
            }),
        }
    ) as MatchDigestSignal[];
}

export { groupByKey as groupSignalsByKind } from './shared/pipeline.js';

export function createMatchDigestConfig(overrides: Partial<MatchDigestConfig> = {}): MatchDigestConfig {
    return createConfig(DEFAULT_MATCH_DIGEST_CONFIG, overrides);
}

// --- Pipeline Types ---

export interface MatchDigestPipelineContext {
    events: MatchDigestEvent[];
    aggregates: MatchDigestAggregate[];
    signals: MatchDigestSignal[];
    config: MatchDigestConfig;
    metadata: Record<string, unknown>;
}

export type MatchDigestPipelineStage = (context: MatchDigestPipelineContext) => MatchDigestPipelineContext | Promise<MatchDigestPipelineContext>;

export function matchFilterStage(context: MatchDigestPipelineContext): MatchDigestPipelineContext {
    const { events, config } = context;
    const filtered = filterEventsByTime(events, config.lookbackDays);
    return { ...context, events: filtered };
}

export function matchAggregateStage(context: MatchDigestPipelineContext): MatchDigestPipelineContext {
    const { events } = context;
    const aggregates = aggregateEvents(events);
    return { ...context, aggregates };
}

export function matchRankStage(context: MatchDigestPipelineContext): MatchDigestPipelineContext {
    const { aggregates, config } = context;
    const signals = rankAggregates(aggregates, config);
    return { ...context, signals };
}

export function matchRenderStage(context: MatchDigestPipelineContext): MatchDigestPipelineContext {
    const { signals, config } = context;

    if (signals.length === 0) {
        return {
            ...context,
            metadata: { ...context.metadata, digest: 'No match events recorded in the lookback period.' },
        };
    }

    const byKind = groupByKey(signals, s => s.kind);

    const lines: string[] = [];
    for (const [kind, kindSignals] of byKind) {
        const top = kindSignals.slice(0, config.topSignalsPerKind);
        lines.push(`\n## ${kind.replace('_', ' ')} (${kindSignals.length} signals)`);
        for (const s of top) {
            const scoreStr = s.avgScore !== undefined ? ` (score: ${s.avgScore.toFixed(2)})` : '';
            lines.push(`- ${s.count}x ${s.noteIds.join(', ')}${scoreStr} [weight: ${s.weight.toFixed(1)}]`);
        }
    }

    return {
        ...context,
        metadata: { ...context.metadata, digest: lines.join('\n') },
    };
}

export function matchRenderJsonStage(context: MatchDigestPipelineContext): MatchDigestPipelineContext {
    const { signals } = context;
    const jsonDigest = {
        generatedAt: new Date().toISOString(),
        totalSignals: signals.length,
        byKind: Object.fromEntries(groupByKey(signals, s => s.kind)),
    };

    return {
        ...context,
        metadata: { ...context.metadata, jsonDigest },
    };
}

export class MatchDigestPipeline {
    private stages: MatchDigestPipelineStage[];

    constructor(stages: MatchDigestPipelineStage[]) {
        this.stages = stages;
    }

    static createDefault(): MatchDigestPipeline {
        return new MatchDigestPipeline([
            matchFilterStage,
            matchAggregateStage,
            matchRankStage,
            matchRenderStage,
        ]);
    }

    static createJson(): MatchDigestPipeline {
        return new MatchDigestPipeline([
            matchFilterStage,
            matchAggregateStage,
            matchRankStage,
            matchRenderJsonStage,
        ]);
    }

    async run(events: MatchDigestEvent[], config: MatchDigestConfig): Promise<MatchDigestPipelineContext> {
        let context: MatchDigestPipelineContext = {
            events,
            aggregates: [],
            signals: [],
            config,
            metadata: {},
        };

        for (const stage of this.stages) {
            context = await stage(context);
        }

        return context;
    }
}

export async function generateMatchDigest(
    events: MatchDigestEvent[],
    config: MatchDigestConfig = DEFAULT_MATCH_DIGEST_CONFIG
): Promise<string> {
    const pipeline = MatchDigestPipeline.createDefault();
    const context = await pipeline.run(events, config);
    return context.metadata.digest as string ?? 'No digest generated';
}

export async function generateJsonMatchDigest(
    events: MatchDigestEvent[],
    config: MatchDigestConfig = DEFAULT_MATCH_DIGEST_CONFIG
): Promise<any> {
    const pipeline = MatchDigestPipeline.createJson();
    const context = await pipeline.run(events, config);
    return context.metadata.jsonDigest;
}