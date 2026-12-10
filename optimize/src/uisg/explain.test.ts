import { describe, expect, it } from 'vitest';
import { buildChangelog, explainSurface, formatExplanation } from './explain.js';
import { summarizeCells, type DecisionResult } from './decide.js';
import type { UisgGraph } from './types.js';
import type { VariantPromotionRecord } from './records.js';

const graph = {
    version: 4,
    nodes: [
        {
            id: 'surface.notesview',
            name: 'NotesView',
            type: 'surface',
            status: 'implemented',
            defaultVariant: 'sidebar-tabs',
            variantDimensions: {
                sidebar: { variants: ['sidebar-docked', 'sidebar-collapsed', 'sidebar-tabs'], default: 'sidebar-tabs' },
                board: {
                    variants: ['board-scroll', 'board-fit-columns'],
                    default: 'board-fit-columns',
                    contextDefaults: { desktop: 'board-scroll' },
                },
            },
            variants: {
                'sidebar-docked': { description: 'current', status: 'promoted' },
                'sidebar-collapsed': { description: 'fix', status: 'candidate' },
                'sidebar-tabs': { description: 'fix', status: 'promoted' },
                'board-scroll': { description: 'current', status: 'promoted' },
                'board-fit-columns': { description: 'fix', status: 'promoted' },
            },
        },
        {
            id: 'surface.legacy',
            name: 'Legacy',
            type: 'surface',
            status: 'implemented',
            defaultVariant: 'shipped',
            variants: {
                shipped: { description: 'old', status: 'promoted' },
                next: { description: 'untested', status: 'experimental' },
            },
        },
    ],
    edges: [],
    hyperedges: [],
} as unknown as UisgGraph;

const decision = (runId: string, variant: string, status: DecisionResult['decisions'][number]['status'], softScore: number): DecisionResult => ({
    runId,
    decisions: [{
        surface: 'surface.notesview',
        variant,
        status,
        hardGateFailures: [],
        softScore,
        metrics: { bundleSizeKb: 0, chunkCount: 0, taskTimeMs: 0, interactionCount: 0, errorCount: 0, toneViolations: 0, typeErrors: 0, accessibilityViolations: 0 },
        evidence: { evidenceClass: 'synthetic', sampleCount: 2 },
        evidenceStatus: 'promotable',
        evidenceReasons: [],
    }],
    promoted: [], rejected: [], flagged: [], candidates: [],
});

const promotions: VariantPromotionRecord[] = [
    { type: 'variant-promotion', surface: 'surface.notesview', variant: 'sidebar-tabs', status: 'promoted', evidenceClass: 'synthetic', tier: 'reversible', provisional: true, at: '2026-12-09T00:00:00Z' },
    { type: 'variant-promotion', surface: 'surface.legacy', variant: 'shipped', status: 'promoted', evidenceClass: 'grandfathered', grandfathered: true },
];

describe('explainSurface (§3.8)', () => {
    it('reports dimension-scoped defaults with context defaults', () => {
        const exp = explainSurface(graph, 'surface.notesview', [], promotions);
        expect(exp.defaults).toEqual([
            { dimension: 'sidebar', variant: 'sidebar-tabs', contextDefaults: undefined },
            { dimension: 'board', variant: 'board-fit-columns', contextDefaults: { desktop: 'board-scroll' } },
        ]);
    });

    it('names almost-won variants by latest PASS/candidate score, excluding defaults', () => {
        const decisions = [
            decision('100', 'sidebar-collapsed', 'PASS', 0.8),
            decision('200', 'sidebar-collapsed', 'CANDIDATE', 0.6),
            decision('150', 'sidebar-docked', 'PASS', 0.9),
        ];
        const exp = explainSurface(graph, 'surface.notesview', decisions, promotions);
        // Latest collapsed decision is CANDIDATE 0.6; docked PASS 0.9 but docked is a default-context variant? No: docked is not any default.
        expect(exp.almostWon.map(d => d.variant)).toEqual(['sidebar-docked', 'sidebar-collapsed']);
        expect(exp.latestDecisions.find(d => d.variant === 'sidebar-collapsed')?.decisionRunId).toBe('200');
    });

    it('flags grandfathered promotions and live variants without PASS as missing evidence', () => {
        const exp = explainSurface(graph, 'surface.legacy', [], promotions);
        expect(exp.missingEvidence).toEqual([
            'shipped: promoted grandfathered with no evidence record (debt, not proof)',
            'next: live experimental with no PASS decision (latest: none)',
        ]);
        expect(formatExplanation(exp)).toContain('Missing evidence:');
    });

    it('passes a fully-evidenced surface with no missing evidence', () => {
        const decisions = [decision('300', 'sidebar-collapsed', 'PASS', 0.7)];
        const exp = explainSurface(graph, 'surface.notesview', decisions, [
            ...promotions.filter(p => p.surface === 'surface.notesview'),
            { type: 'variant-promotion', surface: 'surface.notesview', variant: 'sidebar-docked', status: 'promoted', evidenceClass: 'synthetic' },
            { type: 'variant-promotion', surface: 'surface.notesview', variant: 'board-scroll', status: 'promoted', evidenceClass: 'synthetic' },
            { type: 'variant-promotion', surface: 'surface.notesview', variant: 'board-fit-columns', status: 'promoted', evidenceClass: 'synthetic' },
        ]);
        expect(exp.missingEvidence).toEqual([]);
    });

    it('throws for an unknown surface', () => {
        expect(() => explainSurface(graph, 'surface.nope', [], [])).toThrow('not found');
    });
});

describe('buildChangelog (§3.8)', () => {
    it('groups variant records by date, newest first, citing evidence class', () => {
        const md = buildChangelog([
            { type: 'variant-promotion', surface: 'surface.a', variant: 'one', evidenceClass: 'synthetic', sampleCount: 2, tier: 'reversible', provisional: true, at: '2026-12-09T01:00:00Z' },
            { type: 'variant-archive', surface: 'surface.b', variant: 'old', reason: 'label-only', at: '2026-12-10T01:00:00Z' },
            { type: 'lifecycle', nodeId: 'surface.c', at: '2026-12-11T01:00:00Z' },
        ]);
        expect(md.indexOf('2026-12-10')).toBeLessThan(md.indexOf('2026-12-09'));
        expect(md).toContain('Promoted surface.a/one (synthetic n=2, reversible, provisional)');
        expect(md).toContain('Archived surface.b/old — label-only');
        expect(md).not.toContain('surface.c');
    });
});

describe('summarizeCells (§3.8)', () => {
    it('aggregates contexts, cell counts, and per-surface variants without the matrix report', () => {
        const summary = summarizeCells([
            { journey: 'organize-notes', context: 'desktop', status: 'passed', surfaceVariants: { 'surface.notesview': 'sidebar-tabs' }, metrics: {} as never },
            { journey: 'organize-notes.mobile', context: 'mobile', status: 'passed', surfaceVariants: { 'surface.notesview': 'sidebar-tabs' }, metrics: {} as never },
            { journey: 'organize-notes.mobile', profile: 'hand-built', status: 'failed', metrics: {} as never },
        ], 'matrix_1');
        expect(summary).toEqual({
            matrixRunId: 'matrix_1',
            contexts: ['desktop', 'hand-built', 'mobile'],
            cellCount: 3,
            passedCellCount: 2,
            surfaces: { 'surface.notesview': { variants: ['sidebar-tabs'], contexts: ['desktop', 'mobile'], cellCount: 2 } },
        });
    });
});
