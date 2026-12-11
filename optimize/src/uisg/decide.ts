import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from './paths.js';
import {
    checkPromotionEvidence,
    type EffectRisk,
    type EvidenceRequirements,
    type PromotionGate,
    type PromotionStatus,
    type VariantEvidence,
} from './evidenceGate.js';
import { readAxeAuditTotals } from './metrics.js';

const POLICY_FILE = resolve(ROOT, 'doc/uisg/policy.json');
const BASELINES_DIR = resolve(ROOT, 'doc/uisg/baselines');
const DECISIONS_DIR = resolve(ROOT, 'doc/uisg');

const decisionFile = (runId: string): string =>
    resolve(process.env.NOTENTION_UISG_DECISION_DIR ?? DECISIONS_DIR, `decision-${runId}.json`);

/**
 * Resolve a --decision flag value to a decision file. New files are
 * `decision-<ts>.json` (TODO46 U5); legacy `decision-decision-<ts>.json`
 * files (§4.7) remain resolvable by bare ts or legacy flag spelling.
 */
export function decisionFileFor(flagValue: string): string {
    const dir = process.env.NOTENTION_UISG_DECISION_DIR ?? DECISIONS_DIR;
    const bare = flagValue.replace(/^decision-/, '').replace(/\.json$/, '');
    const candidates = [`decision-${bare}.json`, `decision-decision-${bare}.json`];
    for (const name of candidates) {
        const path = resolve(dir, name);
        if (existsSync(path)) return path;
    }
    return resolve(dir, candidates[0]!);
}

export function latestDecisionFile(): string | undefined {
    const dir = process.env.NOTENTION_UISG_DECISION_DIR ?? DECISIONS_DIR;
    return readdirSync(dir)
        .filter(f => f.startsWith('decision-') && f.endsWith('.json'))
        .sort()
        .pop();
}

export interface DecisionPolicy {
    hardGates: {
        zeroTypeErrors: boolean;
        zeroAccessibilityViolations: boolean;
        toneViolationsBaseline: number;
        bundleSizeDeltaKb: number;
        privacyInvariants: boolean;
        planValid: boolean;
        actionEffectsValid: boolean;
        manualA11yReview: boolean;
        humanSessions: number;
        /** Effect risk tiering the evidence gate; absent = consequential (human evidence required). */
        effectRisk?: EffectRisk | undefined;
    };
    softGates: {
        taskTimeMs: { weight: number; target: number };
        interactionCount: { weight: number; target: number };
        matchF1: { weight: number; target: number };
    };
    visualThreshold: number;
    perSurfaceOverrides?: Record<string, Partial<DecisionPolicy>> | undefined;
    perJourneyOverrides?: Record<string, Partial<DecisionPolicy>> | undefined;
}

export interface VariantDecision {
    surface: string;
    variant: string;
    status: 'PASS' | 'FAIL' | 'REGRESS' | 'CANDIDATE';
    hardGateFailures: string[];
    softScore: number;
    metrics: CellMetrics;
    baseline?: CellMetrics | undefined;
    evidence: VariantEvidence;
    evidenceStatus: PromotionStatus;
    evidenceReasons: string[];
}

export interface CellMetrics {
    bundleSizeKb: number;
    chunkCount: number;
    taskTimeMs: number;
    interactionCount: number;
    errorCount: number;
    toneViolations: number;
    typeErrors: number;
    accessibilityViolations: number;
    /** Observation-backed privacy inputs (§3.7); absent on legacy bundles (proxy applies). */
    consoleErrorCount?: number | undefined;
    networkFailureCount?: number | undefined;
    matchF1?: number | undefined;
    matchPrecision?: number | undefined;
    matchRecall?: number | undefined;
}

/** Legibility summary (TODO46 §3.8): enough context to reconstruct the
 *  decision from the committed decision file alone, without the gitignored
 *  matrix report. */
export interface DecisionSummary {
    matrixRunId?: string | undefined;
    contexts: string[];
    cellCount: number;
    passedCellCount: number;
    surfaces: Record<string, { variants: string[]; contexts: string[]; cellCount: number }>;
}

export interface DecisionResult {
    runId: string;
    decisions: VariantDecision[];
    promoted: string[];
    rejected: string[];
    flagged: string[];
    candidates: string[];
    /** Absent in legacy decision files written before §3.8. */
    summary?: DecisionSummary | undefined;
}

export function summarizeCells(cells: DecideCell[], matrixRunId?: string | undefined): DecisionSummary {
    const contexts = new Set<string>();
    const surfaces: DecisionSummary['surfaces'] = {};
    for (const cell of cells) {
        const ctx = cell.context ?? cell.profile;
        if (ctx) contexts.add(ctx);
        for (const [surfaceId, variantId] of Object.entries(cell.surfaceVariants ?? {})) {
            const entry = surfaces[surfaceId] ?? { variants: [], contexts: [], cellCount: 0 };
            if (!entry.variants.includes(variantId)) entry.variants.push(variantId);
            if (ctx && !entry.contexts.includes(ctx)) entry.contexts.push(ctx);
            entry.cellCount += 1;
            surfaces[surfaceId] = entry;
        }
    }
    return {
        matrixRunId,
        contexts: [...contexts].sort(),
        cellCount: cells.length,
        passedCellCount: cells.filter(c => c.status === 'passed').length,
        surfaces,
    };
}

export interface Baseline {
    journey: string;
    variant?: string | undefined;
    metrics: CellMetrics;
    visualPass?: boolean | undefined;
    sampleCount: number;
    updatedAt: string;
}

export const DEFAULT_POLICY: DecisionPolicy = {
    hardGates: {
        zeroTypeErrors: true,
        zeroAccessibilityViolations: true,
        toneViolationsBaseline: 0,
        bundleSizeDeltaKb: 5,
        privacyInvariants: true,
        planValid: true,
        actionEffectsValid: true,
        manualA11yReview: true,
        humanSessions: 1,
    },
    softGates: {
        taskTimeMs: { weight: 0.3, target: 30000 },
        interactionCount: { weight: 0.2, target: 10 },
        matchF1: { weight: 0.5, target: 0.8 },
    },
    visualThreshold: 0.99,
};

function loadPolicy(file: string = POLICY_FILE): DecisionPolicy {
    try {
        return JSON.parse(readFileSync(file, 'utf8')) as DecisionPolicy;
    } catch {
        return DEFAULT_POLICY;
    }
}

function getPolicyFor(journey: string, variant: string | undefined, policy: DecisionPolicy): DecisionPolicy {
    let result = { ...policy };
    if (policy.perJourneyOverrides?.[journey]) {
        result = deepMergePolicy(result, policy.perJourneyOverrides[journey]!);
    }
    if (variant && policy.perSurfaceOverrides?.[variant]) {
        result = deepMergePolicy(result, policy.perSurfaceOverrides[variant]!);
    }
    return result;
}

function deepMergePolicy(base: DecisionPolicy, override: Partial<DecisionPolicy>): DecisionPolicy {
    const result = { ...base };
    for (const [key, value] of Object.entries(override)) {
        if (value !== undefined) {
            if (
                typeof value === 'object' &&
                value !== null &&
                !Array.isArray(value) &&
                typeof result[key as keyof DecisionPolicy] === 'object' &&
                result[key as keyof DecisionPolicy] !== null &&
                !Array.isArray(result[key as keyof DecisionPolicy])
            ) {
                (result as Record<string, unknown>)[key] = deepMergePolicy(
                    (result as Record<string, unknown>)[key] as DecisionPolicy,
                    value as Partial<DecisionPolicy>
                );
            } else {
                (result as Record<string, unknown>)[key] = value;
            }
        }
    }
    return result;
}

function normalizeMetric(value: number, target: number, lowerIsBetter: boolean = true): number {
    if (target === 0) return value === 0 ? 1 : 0;
    if (lowerIsBetter) {
        return Math.max(0, 1 - value / target);
    }
    return Math.min(1, value / target);
}

function checkHardGates(metrics: CellMetrics, baseline: CellMetrics | undefined, policy: DecisionPolicy): string[] {
    const failures: string[] = [];

    if (policy.hardGates.zeroTypeErrors && metrics.typeErrors > 0) {
        failures.push(`Type errors: ${metrics.typeErrors} (must be 0)`);
    }

    if (policy.hardGates.zeroAccessibilityViolations && metrics.accessibilityViolations > 0) {
        failures.push(`Accessibility violations: ${metrics.accessibilityViolations} (must be 0)`);
    }

    const toneBaseline = baseline?.toneViolations ?? policy.hardGates.toneViolationsBaseline;
    if (metrics.toneViolations > toneBaseline) {
        failures.push(`Tone violations: ${metrics.toneViolations} > baseline ${toneBaseline}`);
    }

    if (baseline) {
        const bundleDelta = metrics.bundleSizeKb - baseline.bundleSizeKb;
        if (bundleDelta > policy.hardGates.bundleSizeDeltaKb) {
            failures.push(`Bundle size delta: +${bundleDelta}KB > ${policy.hardGates.bundleSizeDeltaKb}KB`);
        }
    }

    return failures;
}

/**
 * Soft score is reporting-only (TODO46 U6): it never decides PASS/FAIL.
 * With a baseline, task/interaction components score relative to that
 * baseline (equal = 1, 2x slower = 0.5); without one they score against
 * the absolute policy targets (recalibrated for hand-built journeys).
 */
export function calculateSoftScore(metrics: CellMetrics, baseline: CellMetrics | undefined, policy: DecisionPolicy): number {
    const { taskTimeMs, interactionCount, matchF1 } = policy.softGates;
    const relative = (value: number, base: number | undefined, target: number): number =>
        base !== undefined && base > 0
            ? (value <= 0 ? 1 : Math.min(1, base / value))
            : normalizeMetric(value, target);

    let score = relative(metrics.taskTimeMs, baseline?.taskTimeMs, taskTimeMs.target) * taskTimeMs.weight;
    let totalWeight = taskTimeMs.weight;
    score += relative(metrics.interactionCount, baseline?.interactionCount, interactionCount.target) * interactionCount.weight;
    totalWeight += interactionCount.weight;

    if (metrics.matchF1 !== undefined) {
        score += normalizeMetric(metrics.matchF1, matchF1.target, false) * matchF1.weight;
        totalWeight += matchF1.weight;
    }

    return totalWeight > 0 ? score / totalWeight : 0;
}

export function loadBaselines(): Map<string, Baseline> {
    const baselines = new Map<string, Baseline>();
    try {
        if (!existsSync(BASELINES_DIR)) return baselines;
        const files = readdirSync(BASELINES_DIR);
        if (!files.length) return baselines;
        for (const file of files) {
            if (!file.endsWith('.json')) continue;
            const content = JSON.parse(readFileSync(resolve(BASELINES_DIR, file), 'utf8')) as Baseline;
            const key = content.variant ? `${content.journey}/${content.variant}` : content.journey;
            baselines.set(key, content);
        }
    } catch {
        // ignore
    }
    return baselines;
}

function saveBaseline(baseline: Baseline): void {
    const filename = baseline.variant ? `${baseline.journey}--${baseline.variant}.json` : `${baseline.journey}.json`;
    writeFileSync(resolve(BASELINES_DIR, filename), JSON.stringify(baseline, null, 2) + '\n');
}

export function updateBaseline(
    journey: string,
    variant: string | undefined,
    metrics: CellMetrics,
    visualPass?: boolean
): Baseline {
    const key = variant ? `${journey}/${variant}` : journey;
    const baselines = loadBaselines();
    const existing = baselines.get(key);
    const sampleCount = (existing?.sampleCount ?? 0) + 1;

    // Running median for numeric metrics (simplified: just keep latest for now)
    const baseline: Baseline = {
        journey,
        variant,
        metrics,
        visualPass,
        sampleCount,
        updatedAt: new Date().toISOString(),
    };
    saveBaseline(baseline);
    return baseline;
}

const requirementsFrom = (policy: DecisionPolicy): EvidenceRequirements => ({
    gates: [
        policy.hardGates.privacyInvariants !== false && 'privacyInvariants',
        policy.hardGates.planValid !== false && 'planValid',
        policy.hardGates.actionEffectsValid !== false && 'actionEffectsValid',
        policy.hardGates.manualA11yReview !== false && 'manualA11yReview',
    ].filter((gate): gate is PromotionGate => Boolean(gate)),
    humanSessions: policy.hardGates.humanSessions ?? 1,
});

export interface DecideCell {
    journey: string;
    variant?: string | undefined;
    metrics: CellMetrics;
    visualPass?: boolean | undefined;
    status?: string | undefined;
    context?: string | undefined;
    profile?: string | undefined;
    surfaceVariants?: Record<string, string> | undefined;
}

export interface DecideOptions {
    /** Graph `risk` per surface id; presentation surfaces without one default to 'normal'. */
    surfaceRisks?: Record<string, EffectRisk> | undefined;
    /** Graph defaultVariant per surface id, for baseline lookup. */
    surfaceDefaults?: Record<string, string> | undefined;
}

/**
 * Presentation-surface risk resolution (ratified #39, TODO47 §2.1): the
 * graph `risk` when it is a valid tier, else the reversible 'normal'
 * default. Single resolver for decide/promote/auto-promote. Surfaces gain
 * an explicit graph `risk` when touched with a known effect tier; absent
 * stays 'normal' by decision, not by omission.
 */
export const resolveSurfaceRisk = (risk: unknown): EffectRisk =>
    risk === 'normal' || risk === 'caution' || risk === 'destructive' || risk === 'consequential' ? risk : 'normal';

const normalizeCellMetrics = (metrics: Partial<CellMetrics>): CellMetrics => ({
    bundleSizeKb: metrics.bundleSizeKb ?? 0,
    chunkCount: metrics.chunkCount ?? 0,
    taskTimeMs: metrics.taskTimeMs ?? 0,
    interactionCount: metrics.interactionCount ?? 0,
    errorCount: metrics.errorCount ?? 0,
    toneViolations: metrics.toneViolations ?? 0,
    typeErrors: metrics.typeErrors ?? 0,
    accessibilityViolations: metrics.accessibilityViolations ?? 0,
    consoleErrorCount: metrics.consoleErrorCount,
    networkFailureCount: metrics.networkFailureCount,
    matchF1: metrics.matchF1,
    matchPrecision: metrics.matchPrecision,
    matchRecall: metrics.matchRecall,
});

/** Worst-case aggregation across the cells of one surface/variant group. */
export function aggregateCellMetrics(cells: DecideCell[]): CellMetrics {
    const norm = cells.map(c => normalizeCellMetrics(c.metrics));
    const max = (pick: (m: CellMetrics) => number) => Math.max(0, ...norm.map(pick));
    return {
        bundleSizeKb: max(m => m.bundleSizeKb),
        chunkCount: max(m => m.chunkCount),
        taskTimeMs: max(m => m.taskTimeMs),
        interactionCount: norm.reduce((sum, m) => sum + m.interactionCount, 0),
        errorCount: norm.reduce((sum, m) => sum + m.errorCount, 0),
        toneViolations: max(m => m.toneViolations),
        typeErrors: max(m => m.typeErrors),
        accessibilityViolations: max(m => m.accessibilityViolations),
        consoleErrorCount: norm.some(m => m.consoleErrorCount !== undefined) ? max(m => m.consoleErrorCount ?? 0) : undefined,
        networkFailureCount: norm.some(m => m.networkFailureCount !== undefined) ? max(m => m.networkFailureCount ?? 0) : undefined,
        matchF1: norm.find(m => m.matchF1 !== undefined)?.matchF1,
        matchPrecision: norm.find(m => m.matchPrecision !== undefined)?.matchPrecision,
        matchRecall: norm.find(m => m.matchRecall !== undefined)?.matchRecall,
    };
}

export function decide(
    results: { cells: DecideCell[]; runId?: string | undefined },
    baselineResults: { cells: DecideCell[] } | null,
    policyFile?: string,
    evidence: Record<string, VariantEvidence> = {},
    options: DecideOptions = {}
): DecisionResult {
    const policy = loadPolicy(policyFile);
    const runId = `${Date.now()}`;

    const baselineMap = new Map<string, CellMetrics>();
    const visualBaselineMap = new Map<string, boolean>();

    // Load persistent baselines
    const baselines = loadBaselines();

    // Add baseline results from matrix run (baseline variants)
    if (baselineResults) {
        for (const cell of baselineResults.cells) {
            if (!cell.variant) {
                baselineMap.set(cell.journey, cell.metrics);
                if (cell.visualPass !== undefined) visualBaselineMap.set(cell.journey, cell.visualPass);
            }
        }
    }

    // Merge persistent baselines
    for (const [key, baseline] of baselines) {
        if (!baselineMap.has(key)) {
            baselineMap.set(key, baseline.metrics);
        }
        if (baseline.visualPass !== undefined && !visualBaselineMap.has(key)) {
            visualBaselineMap.set(key, baseline.visualPass);
        }
    }

    const decisions: VariantDecision[] = [];

    for (const cell of results.cells) {
        if (!cell.variant) continue;

        const baseline = baselineMap.get(cell.journey);
        const cellPolicy = getPolicyFor(cell.journey, cell.variant, policy);
        const hardGateFailures = checkHardGates(cell.metrics, baseline, cellPolicy);
        const softScore = calculateSoftScore(cell.metrics, baseline, cellPolicy);
        const visualPass = cell.visualPass ?? visualBaselineMap.get(cell.journey) ?? true;
        const verdict = checkPromotionEvidence(evidence[`${cell.journey}/${cell.variant}`], requirementsFrom(cellPolicy), cellPolicy.hardGates.effectRisk);
        const gateFailures = [
            ...hardGateFailures,
            ...verdict.failures.map(gate => `Evidence gate failed: ${gate}`),
        ];

        let status: VariantDecision['status'] = 'PASS';

        if (gateFailures.length > 0) {
            status = 'FAIL';
        } else if (verdict.status === 'candidate') {
            status = 'CANDIDATE';
        } else if (baseline && !visualPass) {
            status = 'REGRESS';
        }
        // softScore is reporting-only (U6): absolute slowness never regresses.

        decisions.push({
            surface: cell.journey,
            variant: cell.variant,
            status,
            hardGateFailures: gateFailures,
            softScore,
            metrics: cell.metrics,
            baseline,
            evidence: verdict.evidence,
            evidenceStatus: verdict.status,
            evidenceReasons: verdict.reasons,
        });
    }

    // Surface-variant cells (P1.4): group by surfaceId/variantId across journeys/contexts.
    // Evidence, absent a manifest entry, is synthesized from the run itself —
    // only gates backed by recorded outcomes are marked: passed cells back
    // plan/action validity, captured console/network counts back the privacy
    // gate when present (§3.7; legacy bundles fall back to the failed-
    // assertions proxy), and fresh clean axe totals back automated a11y.
    const seenKeys = new Set(decisions.map(d => `${d.surface}/${d.variant}`));
    const axe = readAxeAuditTotals(resolve(ROOT, 'doc/uisg'));
    const axeClean = axe.lines > 0 && axe.critical + axe.serious === 0;
    const groupCells = (cells: DecideCell[]): Map<string, { surface: string; variant: string; cells: DecideCell[] }> => {
        const groups = new Map<string, { surface: string; variant: string; cells: DecideCell[] }>();
        for (const cell of cells) {
            for (const [surfaceId, variantId] of Object.entries(cell.surfaceVariants ?? {})) {
                const key = `${surfaceId}/${variantId}`;
                const group = groups.get(key) ?? { surface: surfaceId, variant: variantId, cells: [] };
                group.cells.push(cell);
                groups.set(key, group);
            }
        }
        return groups;
    };
    const baselineGroups = groupCells(baselineResults?.cells ?? []);
    const baselineFor = (surfaceId: string, variantId: string): CellMetrics | undefined => {
        const exact = baselineGroups.get(`${surfaceId}/${variantId}`);
        if (exact) return aggregateCellMetrics(exact.cells);
        const defaultVariant = options.surfaceDefaults?.[surfaceId];
        const dflt = defaultVariant ? baselineGroups.get(`${surfaceId}/${defaultVariant}`) : undefined;
        return dflt ? aggregateCellMetrics(dflt.cells) : undefined;
    };
    for (const [key, group] of groupCells(results.cells)) {
        if (seenKeys.has(key)) continue;
        const metrics = aggregateCellMetrics(group.cells);
        if (axe.lines > 0) metrics.accessibilityViolations = axe.critical + axe.serious;
        const total = group.cells.length;
        const passed = group.cells.filter(c => c.status === 'passed').length;
        const allPassed = total > 0 && passed === total;
        const synth: VariantEvidence = {
            evidenceClass: 'synthetic',
            sampleCount: passed,
            runId: results.runId,
            gates: {
                // Observation-backed when the bundle captured console/network
                // (§3.7 counts present); legacy bundles keep the proxy.
                privacyInvariants: allPassed && metrics.errorCount === 0
                    && (metrics.consoleErrorCount ?? 0) === 0
                    && (metrics.networkFailureCount ?? 0) === 0,
                planValid: allPassed,
                actionEffectsValid: allPassed && metrics.errorCount === 0,
                manualA11yReview: undefined,
            },
            a11yEvidence: axeClean ? 'automated' : undefined,
        };
        const ev = evidence[key] ?? synth;
        const baseline = baselineFor(group.surface, group.variant);
        const cellPolicy = getPolicyFor(group.surface, group.variant, policy);
        const effectRisk = options.surfaceRisks?.[group.surface] ?? 'normal';
        const verdict = checkPromotionEvidence(ev, requirementsFrom(cellPolicy), effectRisk);
        const gateFailures = [
            ...checkHardGates(metrics, baseline, cellPolicy),
            ...verdict.failures.map(gate => `Evidence gate failed: ${gate}`),
        ];
        // Synthetic-evidence floor (U6): run-synthesized evidence promotes
        // only at >=2 passed cells spanning >=2 contexts. Manifest evidence
        // (possibly carrying a recorded waiver) is exempt.
        const passedCells = group.cells.filter(c => c.status === 'passed');
        const contexts = new Set(passedCells.map(c => c.context ?? c.profile ?? '').filter(Boolean));
        const floorUnmet = !evidence[key] && verdict.status === 'promotable'
            && (passedCells.length < 2 || contexts.size < 2);
        const reasons = floorUnmet
            ? [...verdict.reasons, `synthetic floor: ${passedCells.length} passed cell(s) in ${contexts.size} context(s); needs >=2 cells in >=2 contexts or a waiver`]
            : verdict.reasons;
        let status: VariantDecision['status'] = 'PASS';
        if (gateFailures.length > 0) status = 'FAIL';
        else if (verdict.status === 'candidate' || floorUnmet) status = 'CANDIDATE';
        else if (baseline && baseline.taskTimeMs > 0 && metrics.taskTimeMs > 2 * baseline.taskTimeMs) status = 'REGRESS';
        decisions.push({
            surface: group.surface,
            variant: group.variant,
            status,
            hardGateFailures: gateFailures,
            softScore: calculateSoftScore(metrics, baseline, cellPolicy),
            metrics,
            baseline,
            evidence: verdict.evidence,
            evidenceStatus: verdict.status,
            evidenceReasons: reasons,
        });
    }

    const promoted = decisions.filter(d => d.status === 'PASS').map(d => `${d.surface}/${d.variant}`);
    const rejected = decisions.filter(d => d.status === 'FAIL').map(d => `${d.surface}/${d.variant}`);
    const flagged = decisions.filter(d => d.status === 'REGRESS').map(d => `${d.surface}/${d.variant}`);
    const candidates = decisions.filter(d => d.status === 'CANDIDATE').map(d => `${d.surface}/${d.variant}`);

    const result: DecisionResult = {
        runId, decisions, promoted, rejected, flagged, candidates,
        summary: summarizeCells(results.cells, results.runId),
    };

    writeFileSync(decisionFile(runId), JSON.stringify(result, null, 2) + '\n');

    return result;
}

export function loadBaseline(runId: string): { cells: Array<{ journey: string; variant?: string; metrics: CellMetrics; visualPass?: boolean }> } | null {
    try {
        const file = resolve(ROOT, `doc/uisg/matrix-${runId}.json`);
        return JSON.parse(readFileSync(file, 'utf8'));
    } catch {
        return null;
    }
}