import { SURFACE_SELECTION, GENERATED_SURFACE_CANDIDATES } from '@/strategies/selectionData';
import type { GeneratedSurfaceId, SurfaceSelectionId } from '@/strategies/selectionData';

type SurfaceVariant = { readonly id: string; readonly status: string };
type VariantDimensionSelection = {
    readonly default?: string;
    readonly contextDefaults?: Readonly<Record<string, string>>;
    readonly variants: readonly SurfaceVariant[];
};
type SurfaceSelection = {
    readonly defaultVariant?: string;
    readonly generated: boolean;
    readonly component: string;
    readonly variants: readonly SurfaceVariant[];
    readonly dimensions?: Readonly<Record<string, VariantDimensionSelection>>;
};

/** Returns true if a generated candidate is requested via URL or env var. */
export function isGeneratedSurfaceRequested(surfaceId: string): boolean {
    const candidate = GENERATED_SURFACE_CANDIDATES[surfaceId as GeneratedSurfaceId];
    if (!candidate) return false;
    const requested =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('generated') === candidate.flag;
    return requested || import.meta.env.VITE_UISG_GENERATED_SURFACE === '1';
}

const hashQuery = (): URLSearchParams =>
    new URLSearchParams(window.location.hash.split('?')[1] ?? '');

/** Archived variants are catalogue history, not selectable (§3.4 prune). */
const selectionOf = (surfaceId: string): SurfaceSelection | undefined => {
    const selection = SURFACE_SELECTION[surfaceId as SurfaceSelectionId] as SurfaceSelection | undefined;
    if (!selection) return undefined;
    const live = (vs: readonly SurfaceVariant[]) => vs.filter(v => v.status !== 'archived');
    return {
        ...selection,
        variants: live(selection.variants),
        ...(selection.dimensions ? {
            dimensions: Object.fromEntries(Object.entries(selection.dimensions)
                .map(([dim, spec]) => [dim, { ...spec, variants: live(spec.variants) }])),
        } : {}),
    };
};

const envVar = (name: string): string | undefined =>
    typeof import.meta !== 'undefined' ? import.meta.env[name] : undefined;

/** Device context keys, mirroring LiveContextProvider thresholds (TODO46 U9/M1). */
function deviceContextKey(): 'mobile' | 'tablet' | 'desktop' {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1024;
    return width < 600 ? 'mobile' : width < 900 ? 'tablet' : 'desktop';
}

function contextDefaultFor(spec: VariantDimensionSelection): string | undefined {
    if (!spec.contextDefaults) return undefined;
    const ids = new Set(spec.variants.map(v => v.id));
    const keys: string[] = [deviceContextKey()];
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        keys.push('reduced-motion');
    }
    for (const key of keys) {
        const hit = spec.contextDefaults[key];
        if (hit && ids.has(hit)) return hit;
    }
    return undefined;
}

interface DimensionResolution {
    variant: string | null;
    explicit: boolean;
}

function resolveDimension(surfaceId: string, dimension: string, spec: VariantDimensionSelection): DimensionResolution {
    const search = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const hash = typeof window !== 'undefined' ? hashQuery() : null;
    const ids = spec.variants.map(v => v.id);
    const inDim = (v: string | null | undefined): v is string => Boolean(v && ids.includes(v));

    const dimUrl = hash?.get(`variant.${surfaceId}.${dimension}`) ?? search?.get(`variant.${surfaceId}.${dimension}`);
    const surfaceUrl = hash?.get(`variant.${surfaceId}`) ?? search?.get(`variant.${surfaceId}`);
    const globalUrl = hash?.get('variant') ?? search?.get('variant');
    const sidEnv = surfaceId.replace(/\./g, '_').toUpperCase();
    const dimEnv = envVar(`VITE_UISG_VARIANT_${sidEnv}_${dimension.toUpperCase()}`);
    const surfaceEnv = envVar(`VITE_UISG_VARIANT_${sidEnv}`);

    const explicit = [dimUrl, surfaceUrl, globalUrl, dimEnv, surfaceEnv].find(inDim);
    if (explicit) return { variant: explicit, explicit: true };

    const fallback = contextDefaultFor(spec) ?? spec.default ?? spec.variants[0]?.id ?? null;
    return { variant: inDim(fallback) ? fallback : null, explicit: false };
}

/**
 * Returns the selected variant id for a surface. With a dimension (§3.1),
 * resolves within that variant dimension (per-dimension URL param
 * `variant.<surface>.<dimension>`, legacy surface/global params when the
 * variant belongs to the dimension, then context default, then the
 * dimension default). Without a dimension, legacy single-slot resolution.
 */
export function getSelectedVariant(surfaceId: string, dimension?: string): string | null {
    const selection = selectionOf(surfaceId);
    if (!selection || !selection.variants?.length) return null;

    if (dimension && selection.dimensions?.[dimension]) {
        return resolveDimension(surfaceId, dimension, selection.dimensions[dimension]).variant;
    }

    // The app is hash-routed (#/notes?variant.…), and journey seeds put
    // params in the fragment — location.search alone never sees them.
    const search = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const hash = typeof window !== 'undefined' ? hashQuery() : null;
    const surfaceKey = `variant.${surfaceId}`;

    // 1) Per-surface URL param ?variant.surfaceId=compact (hash, then search)
    const surfaceUrlVariant = hash?.get(surfaceKey) ?? search?.get(surfaceKey);
    // 2) Global URL param ?variant=compact (hash, then search)
    const urlVariant = hash?.get('variant') ?? search?.get('variant');

    // 3) Per-surface env var VITE_UISG_VARIANT_surfaceId (upper, dots->underscores)
    const envVariant = envVar(`VITE_UISG_VARIANT_${surfaceId.replace(/\./g, '_').toUpperCase()}`);

    // 4) Default variant from graph
    const defaultVariant = selection.defaultVariant ?? selection.variants[0]?.id;

    // Precedence: surface-specific URL > global URL > env > default; only valid if the variant exists
    const variants = selection.variants.map(v => v.id);
    const chosen = [surfaceUrlVariant, urlVariant, envVariant, defaultVariant].find(v =>
        v && variants.includes(v)
    );

    return chosen ?? null;
}

/** True when a variant for the surface/dimension came from URL or env (not a default). */
export function hasExplicitVariant(surfaceId: string, dimension?: string): boolean {
    const selection = selectionOf(surfaceId);
    if (!selection || !selection.variants?.length) return false;
    if (dimension && selection.dimensions?.[dimension]) {
        return resolveDimension(surfaceId, dimension, selection.dimensions[dimension]).explicit;
    }
    const def = getDefaultVariant(surfaceId);
    const current = getSelectedVariant(surfaceId);
    return current !== null && current !== def;
}

/** Resolved variant per dimension ({} for single-slot surfaces). */
export function getSelectedVariants(surfaceId: string): Record<string, string | null> {
    const selection = selectionOf(surfaceId);
    if (!selection?.dimensions) return {};
    return Object.fromEntries(Object.keys(selection.dimensions)
        .map(dimension => [dimension, getSelectedVariant(surfaceId, dimension)]));
}

/** Returns the component name if a variant is selected for this surface (generated surfaces only). */
export function getGeneratedComponent(surfaceId: string): string | null {
    const selection = selectionOf(surfaceId);
    if (!selection || !selection.generated) return null;

    const variant = getSelectedVariant(surfaceId);
    return variant ? selection.component : null;
}

/** Returns true if a generated candidate is selected (any valid variant). */
export function isGeneratedSurfaceSelected(surfaceId: string): boolean {
    return getGeneratedComponent(surfaceId) !== null;
}

/** Returns all available variants for a surface (or one dimension, when given). */
export function getSurfaceVariants(surfaceId: string, dimension?: string): readonly SurfaceVariant[] {
    const selection = selectionOf(surfaceId);
    if (!selection) return [];
    if (dimension && selection.dimensions?.[dimension]) return selection.dimensions[dimension].variants;
    return selection.variants ?? [];
}

/** Returns the declared default variant for a surface (or one dimension, context-free). */
export function getDefaultVariant(surfaceId: string, dimension?: string): string | null {
    const selection = selectionOf(surfaceId);
    if (!selection) return null;
    if (dimension && selection.dimensions?.[dimension]) {
        const spec = selection.dimensions[dimension];
        return spec.default ?? spec.variants[0]?.id ?? null;
    }
    return selection.defaultVariant ?? selection.variants?.[0]?.id ?? null;
}

export { SURFACE_SELECTION, GENERATED_SURFACE_CANDIDATES };
export type { GeneratedSurfaceId, SurfaceSelectionId };
