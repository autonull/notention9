import { SURFACE_SELECTION, GENERATED_SURFACE_CANDIDATES } from '@/strategies/selectionData';
import type { GeneratedSurfaceId, SurfaceSelectionId } from '@/strategies/selectionData';

type SurfaceVariant = { readonly id: string; readonly status: string };
type SurfaceSelection = {
    readonly defaultVariant?: string;
    readonly generated: boolean;
    readonly component: string;
    readonly variants: readonly SurfaceVariant[];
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

/** Returns the selected variant id for a surface (for any surface with variants). */
export function getSelectedVariant(surfaceId: string): string | null {
    const selection = SURFACE_SELECTION[surfaceId as SurfaceSelectionId] as SurfaceSelection | undefined;
    if (!selection || !selection.variants?.length) return null;

    // 1) URL param ?variant=compact (any surface)
    const urlVariant =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('variant');

    // 2) Per-surface URL param ?variant.surfaceId=compact
    const surfaceUrlVariant =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get(`variant.${surfaceId}`);

    // 3) Per-surface env var VITE_UISG_VARIANT_surfaceId (upper, dots->underscores)
    const envVariant = import.meta.env[
        `VITE_UISG_VARIANT_${surfaceId.replace(/\./g, '_').toUpperCase()}`
    ];

    // 4) Default variant from graph
    const defaultVariant = selection.defaultVariant ?? selection.variants[0]?.id;

    // Precedence: surface-specific URL > global URL > env > default; only valid if the variant exists
    const variants = selection.variants.map(v => v.id);
    const chosen = [surfaceUrlVariant, urlVariant, envVariant, defaultVariant].find(v =>
        v && variants.includes(v)
    );

    return chosen ?? null;
}

/** Returns the component name if a variant is selected for this surface (generated surfaces only). */
export function getGeneratedComponent(surfaceId: string): string | null {
    const selection = SURFACE_SELECTION[surfaceId as SurfaceSelectionId] as SurfaceSelection | undefined;
    if (!selection || !selection.generated) return null;

    const variant = getSelectedVariant(surfaceId);
    return variant ? selection.component : null;
}

/** Returns true if a generated candidate is selected (any valid variant). */
export function isGeneratedSurfaceSelected(surfaceId: string): boolean {
    return getGeneratedComponent(surfaceId) !== null;
}

/** Returns all available variants for a surface. */
export function getSurfaceVariants(surfaceId: string): readonly SurfaceVariant[] {
    const selection = SURFACE_SELECTION[surfaceId as SurfaceSelectionId] as SurfaceSelection | undefined;
    if (!selection || !selection.variants) return [];
    return selection.variants;
}

/** Returns the default variant for a surface. */
export function getDefaultVariant(surfaceId: string): string | null {
    const selection = SURFACE_SELECTION[surfaceId as SurfaceSelectionId] as SurfaceSelection | undefined;
    if (!selection) return null;
    return selection.defaultVariant ?? selection.variants?.[0]?.id ?? null;
}

export { SURFACE_SELECTION, GENERATED_SURFACE_CANDIDATES };
export type { GeneratedSurfaceId, SurfaceSelectionId };