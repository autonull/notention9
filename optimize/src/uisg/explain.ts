import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './paths.js';
import type { DecisionResult } from './decide.js';
import type { VariantPromotionRecord } from './records.js';
import type { UisgGraph, UisgSurface } from './types.js';

/**
 * Evidence legibility (TODO46 §3.8): answer "why this default, what almost
 * won, what evidence is missing" from committed artifacts alone — graph.json,
 * decision-*.json files, and decisions.jsonl. Matrix reports are gitignored
 * and never consulted, so the answer survives a fresh clone.
 */

export interface ExplanationDefault {
    dimension: string;
    variant?: string | undefined;
    contextDefaults?: Record<string, string> | undefined;
}

export interface ExplanationDecision {
    variant: string;
    status: string;
    softScore: number;
    evidenceClass?: string | undefined;
    sampleCount?: number | undefined;
    decisionRunId: string;
}

export interface SurfaceExplanation {
    surface: string;
    name?: string | undefined;
    defaults: ExplanationDefault[];
    promotions: Array<{
        variant: string;
        evidenceClass?: string | undefined;
        tier?: string | undefined;
        provisional?: boolean | undefined;
        grandfathered?: boolean | undefined;
        at?: string | undefined;
    }>;
    latestDecisions: ExplanationDecision[];
    almostWon: ExplanationDecision[];
    missingEvidence: string[];
}

const str = (v: unknown): string | undefined => typeof v === 'string' && v ? v : undefined;
const num = (v: unknown): number | undefined => typeof v === 'number' ? v : undefined;

/** Load every committed decision-*.json in doc/uisg (or NOTENTION_UISG_DECISION_DIR). */
export function loadDecisionResults(dir: string = process.env.NOTENTION_UISG_DECISION_DIR ?? resolve(ROOT, 'doc/uisg')): DecisionResult[] {
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
        .filter(f => f.startsWith('decision-') && f.endsWith('.json'))
        .sort()
        .flatMap(f => {
            try {
                const data = JSON.parse(readFileSync(resolve(dir, f), 'utf8')) as DecisionResult;
                return Array.isArray(data.decisions) ? [data] : [];
            } catch {
                return [];
            }
        });
}

export function explainSurface(
    graph: UisgGraph,
    surfaceId: string,
    decisionResults: DecisionResult[],
    promotionRecords: VariantPromotionRecord[]
): SurfaceExplanation {
    const node = graph.nodes.find(n => n.id === surfaceId && n.type === 'surface') as UisgSurface | undefined;
    if (!node) throw new Error(`Surface ${surfaceId} not found in graph`);

    const defaults: ExplanationDefault[] = node.variantDimensions
        ? Object.entries(node.variantDimensions).map(([dimension, spec]) => ({
            dimension,
            variant: spec.default,
            contextDefaults: spec.contextDefaults,
        }))
        : [{ dimension: 'default', variant: node.defaultVariant }];
    const defaultVariants = new Set(defaults.flatMap(d => [
        d.variant,
        ...Object.values(d.contextDefaults ?? {}),
    ].filter((v): v is string => Boolean(v))));

    const promotions = new Map<string, SurfaceExplanation['promotions'][number]>();
    for (const record of promotionRecords) {
        if (record.surface !== surfaceId) continue;
        promotions.set(record.variant, {
            variant: record.variant,
            evidenceClass: str(record.evidenceClass),
            tier: str(record.tier),
            provisional: record.provisional === true ? true : undefined,
            grandfathered: record.grandfathered === true ? true : undefined,
            at: str(record.at) ?? str(record.promotedAt),
        });
    }

    const byVariant = new Map<string, ExplanationDecision[]>();
    for (const result of decisionResults) {
        for (const d of result.decisions) {
            if (d.surface !== surfaceId) continue;
            const entry: ExplanationDecision = {
                variant: d.variant,
                status: d.status,
                softScore: d.softScore,
                evidenceClass: d.evidence.evidenceClass,
                sampleCount: d.evidence.sampleCount,
                decisionRunId: result.runId,
            };
            byVariant.set(d.variant, [...(byVariant.get(d.variant) ?? []), entry]);
        }
    }
    const latestDecisions = [...byVariant.entries()]
        .map(([variant, list]) => ({ variant, latest: [...list].sort((a, b) => b.decisionRunId.localeCompare(a.decisionRunId))[0]! }))
        .map(({ latest }) => latest);

    const almostWon = latestDecisions
        .filter(d => !defaultVariants.has(d.variant) && (d.status === 'PASS' || d.status === 'CANDIDATE'))
        .sort((a, b) => b.softScore - a.softScore);

    const latestByVariant = new Map(latestDecisions.map(d => [d.variant, d]));
    const missingEvidence: string[] = [];
    for (const [variantId, variant] of Object.entries(node.variants ?? {})) {
        const promotion = promotions.get(variantId);
        if (variant.status === 'promoted' && promotion?.grandfathered)
            missingEvidence.push(`${variantId}: promoted grandfathered with no evidence record (debt, not proof)`);
        else if (variant.status === 'promoted' && !promotion)
            missingEvidence.push(`${variantId}: promoted but no decisions.jsonl record (check should fail)`);
        else if ((variant.status === 'candidate' || variant.status === 'experimental')
            && latestByVariant.get(variantId)?.status !== 'PASS')
            missingEvidence.push(`${variantId}: live ${variant.status} with no PASS decision (latest: ${latestByVariant.get(variantId)?.status ?? 'none'})`);
    }

    return {
        surface: node.id,
        name: node.name,
        defaults,
        promotions: [...promotions.values()],
        latestDecisions,
        almostWon,
        missingEvidence,
    };
}

export function formatExplanation(exp: SurfaceExplanation): string {
    const lines = [
        `${exp.surface}${exp.name ? ` (${exp.name})` : ''}`,
        '',
        'Defaults:',
        ...exp.defaults.map(d => `  ${d.dimension}: ${d.variant ?? '(none)'}${d.contextDefaults
            ? ` [${Object.entries(d.contextDefaults).map(([ctx, v]) => `${ctx} → ${v}`).join(', ')}]`
            : ''}`),
    ];
    if (exp.promotions.length) {
        lines.push('', 'Promotion records (decisions.jsonl):',
            ...exp.promotions.map(p => `  ${p.variant}: ${p.evidenceClass ?? '?'}${p.tier ? ` tier=${p.tier}` : ''}${p.provisional ? ' provisional' : ''}${p.grandfathered ? ' grandfathered (no evidence)' : ''}${p.at ? ` at ${p.at}` : ''}`));
    }
    if (exp.latestDecisions.length) {
        lines.push('', 'Latest decision per variant:',
            ...exp.latestDecisions.map(d => `  ${d.variant}: ${d.status} (score ${d.softScore.toFixed(2)}, ${d.evidenceClass ?? '?'} n=${d.sampleCount ?? '?'}, decision ${d.decisionRunId})`));
    }
    if (exp.almostWon.length) {
        lines.push('', 'Almost won (PASS/candidate, not the current default):',
            ...exp.almostWon.map(d => `  ${d.variant}: ${d.status} score ${d.softScore.toFixed(2)}`));
    }
    lines.push('', 'Missing evidence:',
        ...(exp.missingEvidence.length ? exp.missingEvidence.map(m => `  ${m}`) : ['  none — every live variant has a PASS decision and every promotion carries evidence']));
    return lines.join('\n');
}

export type ChangelogRecord = Record<string, unknown>;

/** decisions.jsonl → promotion notes (TODO46 §3.8, accelerant 8). Variant lines only. */
export function buildChangelog(records: ChangelogRecord[]): string {
    const entries = records
        .filter(r => r.type === 'variant-promotion' || r.type === 'variant-archive')
        .map(r => ({
            date: (str(r.at) ?? str(r.promotedAt) ?? 'undated').slice(0, 10),
            line: r.type === 'variant-promotion'
                ? `- Promoted ${str(r.surface)}/${str(r.variant)} (${str(r.evidenceClass) ?? 'evidence n/a'} n=${num(r.sampleCount) ?? 0}${str(r.tier) ? `, ${str(r.tier)}` : ''}${r.provisional ? ', provisional' : ''}${r.grandfathered ? ', grandfathered — no evidence claimed' : ''})`
                : `- Archived ${str(r.surface)}/${str(r.variant)}${str(r.reason) ? ` — ${str(r.reason)}` : ''}`,
        }))
        .sort((a, b) => b.date.localeCompare(a.date) || a.line.localeCompare(b.line));
    if (!entries.length) return '# Variant changelog\n\nNo variant promotion or archive records.\n';
    const byDate = new Map<string, string[]>();
    for (const e of entries) byDate.set(e.date, [...(byDate.get(e.date) ?? []), e.line]);
    return [
        '# Variant changelog',
        '',
        'Generated from `doc/uisg/decisions.jsonl` by `pnpm uisg changelog`.',
        '',
        ...[...byDate.entries()].flatMap(([date, lines]) => [`## ${date}`, '', ...lines, '']),
    ].join('\n');
}
