import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { SurfaceVariant, SurfaceVariantStatus, VariantMetrics, UisgGraph, UisgSurface } from './types.js';
import { loadGraph, saveGraph } from './cliUtils.js';
import { ROOT } from './paths.js';
import {
    checkPromotionEvidence,
    type EffectRisk,
    type EvidenceRequirements,
    type VariantEvidence,
} from './evidenceGate.js';

/**
 * Variant store (TODO46 U2): graph.json `surface.variants{}` is the single
 * canonical store. `doc/uisg/variants.json` is a generated export, rewritten
 * on every mutation and freshness-checked by `uisg check`.
 */
const DEFAULT_FILE = resolve(ROOT, 'doc/uisg/variants.json');
const DEFAULT_DECISIONS_FILE = resolve(ROOT, 'doc/uisg/decisions.jsonl');

export interface VariantRecord extends SurfaceVariant {
    surface: string;
    id: string;
}

export interface VariantsData {
    version: number;
    updatedAt: string;
    variants: VariantRecord[];
}

export type VariantPatch = Partial<Pick<SurfaceVariant, 'template' | 'propsSchema' | 'strategyOverrides' | 'description'>>;

export interface VariantDiff {
    surface: string;
    from: string;
    to: string;
    changes: Array<{ field: string; before: unknown; after: unknown }>;
}

const variantsFile = (): string => process.env.NOTENTION_UISG_VARIANTS ?? DEFAULT_FILE;
const decisionsFile = (): string => process.env.NOTENTION_UISG_DECISIONS ?? DEFAULT_DECISIONS_FILE;
const graphFile = (): string | undefined => process.env.NOTENTION_UISG_GRAPH;

const graphFlags = (): Map<string, string> =>
    graphFile() ? new Map([['graph', graphFile()!]]) : new Map();
const loadG = (): UisgGraph => loadGraph(graphFlags());
const saveG = (g: UisgGraph): void => saveGraph(g, graphFile());

const surfaceNode = (g: UisgGraph, surface: string): UisgSurface => {
    const node = g.nodes.find(n => n.id === surface && n.type === 'surface') as UisgSurface | undefined;
    if (!node) throw new Error(`Surface ${surface} not found in graph`);
    return node;
};

/** Dimension-scoped defaults (§3.1): legacy `defaultVariant` mirrors the first dimension's default. */
const dimensionOf = (node: UisgSurface, variantId: string) =>
    Object.entries(node.variantDimensions ?? {}).find(([, spec]) => spec.variants.includes(variantId));

const syncLegacyDefault = (node: UisgSurface): void => {
    const first = Object.values(node.variantDimensions ?? {})[0];
    if (first) node.defaultVariant = first.default;
};

const latestPromotedIn = (node: UisgSurface, variantIds: string[], exclude: string): string | undefined => {
    let best: string | undefined;
    let bestAt = '';
    for (const vid of variantIds) {
        const v = node.variants?.[vid];
        if (vid === exclude || v?.status !== 'promoted') continue;
        if (!best || (v.promotedAt ?? '') > bestAt) {
            bestAt = v.promotedAt ?? '';
            best = vid;
        }
    }
    return best;
};

const toRecord = (surface: string, id: string, v: SurfaceVariant): VariantRecord => ({
    ...v,
    surface,
    id,
    updatedAt: v.updatedAt ?? v.promotedAt,
});

export function listVariants(filter: { surface?: string | undefined; status?: SurfaceVariantStatus | undefined } = {}): VariantRecord[] {
    const g = loadG();
    const out: VariantRecord[] = [];
    for (const node of g.nodes) {
        if (node.type !== 'surface' || (filter.surface && node.id !== filter.surface)) continue;
        for (const [id, v] of Object.entries(node.variants ?? {})) {
            if (!filter.status || v.status === filter.status) out.push(toRecord(node.id, id, v));
        }
    }
    return out;
}

export function loadVariants(): VariantsData {
    const variants = listVariants();
    const stamp = variants.flatMap(v => [v.updatedAt ?? '', v.promotedAt ?? '']).sort().pop() ?? '';
    return { version: 1, updatedAt: stamp, variants };
}

const normalizeRecord = (r: VariantRecord): Record<string, unknown> => Object.fromEntries(
    ['surface', 'id', 'createdAt', 'updatedAt', 'template', 'propsSchema', 'strategyOverrides', 'description', 'status', 'promotedAt', 'metrics']
        .map(k => [k, (r as unknown as Record<string, unknown>)[k]])
        .filter(([, v]) => v !== undefined));

const sortedRecords = (records: VariantRecord[]): VariantRecord[] =>
    [...records].sort((a, b) => a.surface.localeCompare(b.surface) || a.id.localeCompare(b.id));

/** Rewrite the generated variants.json export from the graph. Returns record count. */
export function writeVariantsExport(g: UisgGraph = loadG()): number {
    const records = sortedRecords(listVariantsFrom(g)).map(normalizeRecord) as unknown as VariantRecord[];
    writeFileSync(variantsFile(), JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), variants: records }, null, 2) + '\n');
    return records.length;
}

function listVariantsFrom(g: UisgGraph): VariantRecord[] {
    const out: VariantRecord[] = [];
    for (const node of g.nodes) {
        if (node.type !== 'surface') continue;
        for (const [id, v] of Object.entries(node.variants ?? {})) out.push(toRecord(node.id, id, v));
    }
    return out;
}

/** True when variants.json disagrees with the graph-derived records. */
export function variantsExportStale(): boolean {
    const expected = sortedRecords(listVariants()).map(normalizeRecord);
    const actual = (JSON.parse(readFileSync(variantsFile(), 'utf8')) as VariantsData).variants
        .map(normalizeRecord)
        .sort((a, b) => String(a.surface).localeCompare(String(b.surface)) || String(a.id).localeCompare(String(b.id)));
    return JSON.stringify(actual) !== JSON.stringify(expected);
}

function mutate(surface: string, id: string, fn: (node: UisgSurface, variant: SurfaceVariant) => void): VariantRecord {
    const g = loadG();
    const node = surfaceNode(g, surface);
    const variant = node.variants?.[id];
    if (!variant) throw new Error(`Variant ${surface}/${id} not found`);
    fn(node, variant);
    saveG(g);
    writeVariantsExport(g);
    return toRecord(surface, id, variant);
}

export function createVariant(surface: string, id: string, patch: VariantPatch = {}, fromId?: string): VariantRecord {
    const g = loadG();
    const node = surfaceNode(g, surface);
    node.variants ??= {};
    if (node.variants[id]) throw new Error(`Variant ${surface}/${id} already exists`);
    const base = fromId ? node.variants[fromId] : undefined;
    if (fromId && !base) throw new Error(`Variant ${surface}/${fromId} not found`);
    const now = new Date().toISOString();
    const variant: SurfaceVariant = {
        template: base?.template,
        propsSchema: base?.propsSchema,
        strategyOverrides: base?.strategyOverrides,
        description: base?.description ?? `${id} variant of ${surface}`,
        status: 'experimental',
        ...patch,
        createdAt: now,
        updatedAt: now,
    };
    node.variants[id] = variant;
    saveG(g);
    writeVariantsExport(g);
    return toRecord(surface, id, variant);
}

export interface PromoteVariantOptions {
    metrics?: VariantMetrics | undefined;
    evidence?: Partial<VariantEvidence> | undefined;
    requirements?: EvidenceRequirements | undefined;
    /** Effect risk of the surface's capabilities; selects the evidence tier (default consequential). */
    effectRisk?: EffectRisk | undefined;
}

export function promoteVariant(surface: string, id: string, options: PromoteVariantOptions = {}): VariantRecord {
    const g = loadG();
    const node = surfaceNode(g, surface);
    if (!node.variants?.[id]) throw new Error(`Variant ${surface}/${id} not found`);
    const verdict = checkPromotionEvidence(options.evidence, options.requirements, options.effectRisk);
    if (verdict.status !== 'promotable') {
        throw new Error(`Promotion denied for ${surface}/${id}: ${verdict.reasons.join(', ')}`);
    }
    const now = new Date().toISOString();
    const record = mutate(surface, id, (n, variant) => {
        variant.status = 'promoted';
        variant.promotedAt = now;
        variant.updatedAt = now;
        if (options.metrics) variant.metrics = options.metrics;
        const dim = dimensionOf(n, id);
        if (dim) {
            dim[1].default = id;
            syncLegacyDefault(n);
        } else {
            n.defaultVariant = id;
        }
    });
    appendFileSync(decisionsFile(), JSON.stringify({
        type: 'variant-promotion',
        surface,
        variant: id,
        status: 'promoted',
        runId: verdict.evidence.runId,
        sampleCount: verdict.evidence.sampleCount,
        evidenceClass: verdict.evidence.evidenceClass,
        tier: verdict.tier,
        provisional: verdict.provisional,
        gates: verdict.evidence.gates,
        // Simulated provenance (§3.9): persisted so explain/changelog never
        // lose that a caution promotion rested on simulated evidence.
        ...(verdict.evidence.simulated ? { simulated: verdict.evidence.simulated } : {}),
        at: now,
    }) + '\n');
    return record;
}

export interface ArchiveVariantOptions {
    reason?: string | undefined;
}

export function archiveVariant(surface: string, id: string, options: ArchiveVariantOptions = {}): VariantRecord {
    const now = new Date().toISOString();
    const record = mutate(surface, id, (node, variant) => {
        variant.status = 'archived';
        variant.updatedAt = now;
        const dim = dimensionOf(node, id);
        if (dim) {
            const [dimName, spec] = dim;
            spec.variants = spec.variants.filter(v => v !== id);
            if (spec.default === id) spec.default = latestPromotedIn(node, spec.variants, id);
            for (const [ctx, vid] of Object.entries(spec.contextDefaults ?? {}))
                if (vid === id) delete spec.contextDefaults![ctx];
            if (spec.contextDefaults && !Object.keys(spec.contextDefaults).length) delete spec.contextDefaults;
            if (!spec.variants.length) delete node.variantDimensions![dimName];
            syncLegacyDefault(node);
        } else if (node.defaultVariant === id) {
            node.defaultVariant = undefined;
        }
    });
    // Archive records (TODO46 #34 gap): promote appends a decision record;
    // archive must too, or the changelog/explain trail loses the reason.
    appendFileSync(decisionsFile(), JSON.stringify({
        type: 'variant-archive',
        surface,
        variant: id,
        status: 'archived',
        ...(options.reason ? { reason: options.reason } : {}),
        at: now,
    }) + '\n');
    return record;
}

export function rollbackVariant(surface: string, variantId: string): VariantRecord {
    const g = loadG();
    const node = surfaceNode(g, surface);
    if (node.variants?.[variantId]?.status !== 'promoted') {
        throw new Error(`Variant ${surface}/${variantId} is not promoted; cannot rollback`);
    }
    return mutate(surface, variantId, (n, variant) => {
        variant.status = 'candidate';
        variant.updatedAt = new Date().toISOString();
        const dim = dimensionOf(n, variantId);
        if (dim) {
            dim[1].default = latestPromotedIn(n, dim[1].variants, variantId);
            syncLegacyDefault(n);
            return;
        }
        let previousDefault: string | undefined;
        let previousPromotedAt = '';
        for (const [vid, v] of Object.entries(n.variants ?? {})) {
            if (vid !== variantId && v.status === 'promoted' && v.promotedAt && v.promotedAt > previousPromotedAt) {
                previousPromotedAt = v.promotedAt;
                previousDefault = vid;
            }
        }
        n.defaultVariant = previousDefault;
    });
}

const findRecord = (surface: string, id: string): VariantRecord => {
    const record = listVariants({ surface }).find(r => r.id === id);
    if (!record) throw new Error(`Variant ${surface}/${id} not found`);
    return record;
};

export function diffVariants(surface: string, fromId: string, toId: string): VariantDiff {
    const from = findRecord(surface, fromId);
    const to = findRecord(surface, toId);
    const fields = ['template', 'propsSchema', 'strategyOverrides', 'description', 'status', 'promotedAt', 'metrics'] as const;
    const changes = fields
        .filter(field => JSON.stringify(from[field]) !== JSON.stringify(to[field]))
        .map(field => ({ field, before: from[field], after: to[field] }));
    return { surface, from: fromId, to: toId, changes };
}

export function exportVariants(surface: string, format: 'md' | 'json' = 'md'): string {
    const variants = listVariants({ surface });
    if (format === 'json') return JSON.stringify(variants, null, 2);
    const rows = variants.map(record =>
        `| ${record.id} | ${record.status} | ${record.description} | ${record.metrics ? JSON.stringify(record.metrics) : ''} |`);
    return [
        `# Variants: ${surface}`,
        '',
        '| Variant | Status | Description | Metrics |',
        '| --- | --- | --- | --- |',
        ...rows,
    ].join('\n');
}

/** Regenerate the variants.json export from the graph (graph is canonical). */
export function syncVariants(): { added: number; updated: number; removed: number } {
    return { added: 0, updated: writeVariantsExport(), removed: 0 };
}
