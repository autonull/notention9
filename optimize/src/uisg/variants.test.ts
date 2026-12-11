import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { canonicalize } from './canonicalize.js';
import { validateGraph } from './validate.js';
import { UISG_SCHEMA_VERSION, type UisgGraph, type UisgSurface } from './types.js';
import {
    archiveVariant, createVariant, diffVariants, exportVariants, listVariants, promoteVariant, rollbackVariant,
} from './variants.js';

const dimensionedSurface: UisgSurface = {
    id: 'surface.dim', name: 'Dimension surface', status: 'implemented', type: 'surface', component: 'Dim',
    defaultVariant: 'sidebar-a',
    variants: {
        'sidebar-a': { description: 'Sidebar A', status: 'promoted' },
        'sidebar-b': { description: 'Sidebar B', status: 'candidate' },
        'board-a': { description: 'Board A', status: 'candidate' },
        'board-b': { description: 'Board B', status: 'candidate' },
    },
    variantDimensions: {
        sidebar: { variants: ['sidebar-a', 'sidebar-b'], default: 'sidebar-a' },
        board: { variants: ['board-a', 'board-b'], default: 'board-a' },
    },
};

const graph = (version: number): UisgGraph => ({
    version,
    nodes: [{ id: 'surface.test', name: 'Test surface', status: 'implemented', type: 'surface', component: 'Test' }, dimensionedSurface],
    edges: [],
    hyperedges: [],
});

describe('graph v3 schema', () => {
    it('rejects v2 graphs', () => {
        const result = validateGraph(graph(2));
        expect(result.ok).toBe(false);
        expect(result.issues[0]).toMatchObject({ code: 'schema', ref: 'version' });
    });

    it('loads v3 graphs with variants', () => {
        const result = validateGraph({
            version: UISG_SCHEMA_VERSION,
            nodes: [{
                id: 'surface.test', name: 'Test surface', status: 'implemented', type: 'surface', component: 'Test',
                defaultVariant: 'dense',
                variants: {
                    dense: { description: 'Dense', status: 'experimental', template: 'item-dense' },
                },
            }],
            edges: [],
            hyperedges: [],
        });
        expect(result.ok).toBe(true);
        expect((result.graph!.nodes[0] as UisgSurface).variants!.dense.template).toBe('item-dense');
    });

    it('rejects overlapping or dangling variant dimensions', () => {
        const result = validateGraph({
            version: UISG_SCHEMA_VERSION,
            nodes: [{
                ...dimensionedSurface,
                variantDimensions: {
                    sidebar: { variants: ['sidebar-a', 'ghost'], default: 'sidebar-a' },
                    board: { variants: ['sidebar-a', 'board-a'], default: 'nope' },
                },
            }],
            edges: [],
            hyperedges: [],
        });
        const codes = result.issues.map(i => i.code);
        expect(codes).toContain('variant-dimension-unknown');
        expect(codes).toContain('variant-dimension-overlap');
        expect(codes).toContain('variant-dimension-default');
    });

    it('canonicalizes variant maps deterministically', () => {
        const canon = canonicalize({
            version: UISG_SCHEMA_VERSION,
            nodes: [{
                id: 'surface.test', name: 'Test surface', status: 'implemented', type: 'surface', component: 'Test',
                defaultVariant: 'dense',
                variants: {
                    sparse: { description: 'Sparse', status: 'candidate', template: 'item-sparse' },
                    dense: { description: 'Dense', status: 'experimental', template: 'item-dense', strategyOverrides: { layout: 'stacked', display: 'inline' } },
                },
            }],
            edges: [],
            hyperedges: [],
        });
        const surface = canon.nodes[0] as UisgSurface;
        expect(Object.keys(surface.variants!)).toEqual(['dense', 'sparse']);
        expect(Object.keys(surface.variants!.dense.strategyOverrides!)).toEqual(['display', 'layout']);
        expect(JSON.stringify(canonicalize(canon))).toBe(JSON.stringify(canon));
    });
});

describe('variant registry', () => {
    let dir: string;
    let file: string;
    let graphPath: string;
    const previous = process.env.NOTENTION_UISG_VARIANTS;
    const previousDecisions = process.env.NOTENTION_UISG_DECISIONS;
    const previousGraph = process.env.NOTENTION_UISG_GRAPH;

    beforeEach(() => {
        dir = mkdtempSync(join(tmpdir(), 'uisg-variants-'));
        file = join(dir, 'variants.json');
        process.env.NOTENTION_UISG_VARIANTS = file;
        process.env.NOTENTION_UISG_DECISIONS = join(dir, 'decisions.jsonl');
        graphPath = join(dir, 'graph.json');
        writeFileSync(graphPath, JSON.stringify(graph(UISG_SCHEMA_VERSION)));
        process.env.NOTENTION_UISG_GRAPH = graphPath;
    });

    afterEach(() => {
        rmSync(dir, { recursive: true, force: true });
        if (previous === undefined) delete process.env.NOTENTION_UISG_VARIANTS;
        else process.env.NOTENTION_UISG_VARIANTS = previous;
        if (previousDecisions === undefined) delete process.env.NOTENTION_UISG_DECISIONS;
        else process.env.NOTENTION_UISG_DECISIONS = previousDecisions;
        if (previousGraph === undefined) delete process.env.NOTENTION_UISG_GRAPH;
        else process.env.NOTENTION_UISG_GRAPH = previousGraph;
    });

    const humanEvidence = {
        evidenceClass: 'human' as const,
        sampleCount: 1,
        runId: 'probe-test',
        gates: {
            privacyInvariants: true,
            planValid: true,
            actionEffectsValid: true,
            manualA11yReview: true,
        },
    };

    it('supports create, list, promote, archive, diff, and export', () => {
        createVariant('surface.test', 'dense', { description: 'Dense list', template: 'item-dense' });
        createVariant('surface.test', 'sparse', { description: 'Sparse list' });

        expect(listVariants({ surface: 'surface.test' }).map(({ id }) => id)).toEqual(['dense', 'sparse']);
        expect(() => createVariant('surface.test', 'dense')).toThrow(/already exists/);
        expect(createVariant('surface.test', 'dense-copy', {}, 'dense').template).toBe('item-dense');

        const promoted = promoteVariant('surface.test', 'dense', {
            metrics: { bundleKb: 12, f1: 0.91, taskTimeMs: 800, visualPass: true },
            evidence: humanEvidence,
        });
        expect(promoted).toMatchObject({ status: 'promoted', metrics: { bundleKb: 12, visualPass: true } });
        expect(promoted.promotedAt).toBeDefined();

        const diff = diffVariants('surface.test', 'dense', 'sparse');
        expect(diff.changes.map(({ field }) => field)).toEqual(expect.arrayContaining(['template', 'status']));

        expect(exportVariants('surface.test', 'json')).toContain('"dense"');
        expect(exportVariants('surface.test', 'md')).toContain('| dense | promoted |');

        const archived = archiveVariant('surface.test', 'sparse', { reason: 'label-only claim, no rendering' });
        expect(archived.status).toBe('archived');
        // Archive appends a variant-archive decision record like promote (#34 gap)
        const decisions = readFileSync(join(dir, 'decisions.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));
        expect(decisions).toContainEqual(expect.objectContaining({
            type: 'variant-archive', surface: 'surface.test', variant: 'sparse',
            status: 'archived', reason: 'label-only claim, no rendering',
        }));
        expect(decisions.find((d: { type: string }) => d.type === 'variant-archive').at).toBeDefined();
        expect(listVariants({ surface: 'surface.test', status: 'archived' }).map(({ id }) => id)).toEqual(['sparse']);
        // variants.json is a generated export of the graph store (U2)
        expect(existsSync(file)).toBe(true);
        const exported = JSON.parse(readFileSync(file, 'utf8')).variants;
        expect(exported.map((v: { id: string }) => v.id)).toContain('dense');
        expect(exported.map((v: { id: string }) => v.id)).toContain('sparse');
        expect(exported.find((v: { id: string }) => v.id === 'dense').status).toBe('promoted');
    });

    it('rejects unknown variants', () => {
        expect(() => promoteVariant('surface.test', 'missing')).toThrow(/not found/);
    });

    it('promotes within a dimension without moving the legacy default (§3.1)', () => {
        const node = () => (JSON.parse(readFileSync(graphPath, 'utf8')).nodes
            .find((n: { id: string }) => n.id === 'surface.dim')) as UisgSurface;
        const opts = { evidence: humanEvidence, effectRisk: 'normal' as const };

        promoteVariant('surface.dim', 'board-b', opts);
        expect(node().variantDimensions!.board.default).toBe('board-b');
        expect(node().defaultVariant).toBe('sidebar-a');

        promoteVariant('surface.dim', 'sidebar-b', opts);
        expect(node().variantDimensions!.sidebar.default).toBe('sidebar-b');
        expect(node().defaultVariant).toBe('sidebar-b');

        rollbackVariant('surface.dim', 'sidebar-b');
        expect(node().variantDimensions!.sidebar.default).toBe('sidebar-a');
        expect(node().defaultVariant).toBe('sidebar-a');
        expect(node().variantDimensions!.board.default).toBe('board-b');
    });

    it('archive removes the variant from its dimension and drops empty dimensions (§3.4)', () => {
        const dimNode = () => (JSON.parse(readFileSync(graphPath, 'utf8')).nodes
            .find((n: { id: string }) => n.id === 'surface.dim')) as UisgSurface;

        archiveVariant('surface.dim', 'board-a');
        expect(dimNode().variantDimensions!.board.variants).toEqual(['board-b']);
        expect(dimNode().variantDimensions!.board.default).toBeUndefined();
        archiveVariant('surface.dim', 'board-b');
        expect(dimNode().variantDimensions!.board).toBeUndefined();
        expect(dimNode().defaultVariant).toBe('sidebar-a');
        expect(validateGraph(JSON.parse(readFileSync(graphPath, 'utf8'))).ok).toBe(true);
    });

    it('keeps a variant without human evidence as candidate', () => {
        createVariant('surface.test', 'guarded', { description: 'Guarded' });

        expect(() => promoteVariant('surface.test', 'guarded')).toThrow(/no human session/);
        expect(() => promoteVariant('surface.test', 'guarded', {
            evidence: { ...humanEvidence, evidenceClass: 'synthetic' },
        })).toThrow(/no human session/);
        expect(() => promoteVariant('surface.test', 'guarded', {
            evidence: { ...humanEvidence, gates: { ...humanEvidence.gates, privacyInvariants: false } },
        })).toThrow(/privacyInvariants failed/);
    });
});
