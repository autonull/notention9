import { SURFACE_SELECTION, GENERATED_SURFACE_CANDIDATES } from '@/strategies/selectionData';
import type { GeneratedSurfaceId, SurfaceSelectionId } from '@/strategies/selectionData';

/** Returns true if a generated candidate is requested via URL or env var. */
export function isGeneratedSurfaceRequested(surfaceId: string): boolean {
    const candidate = GENERATED_SURFACE_CANDIDATES[surfaceId as GeneratedSurfaceId];
    if (!candidate) return false;
    const requested =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('generated') === candidate.flag;
    return requested || import.meta.env.VITE_UISG_GENERATED_SURFACE === '1';
}

/** Returns the component name if a variant is selected for this surface. */
export function getGeneratedComponent(surfaceId: string): string | null {
    const selection = SURFACE_SELECTION[surfaceId as SurfaceSelectionId];
    if (!selection || !selection.generated) return null;

    // 1) URL param ?variant=compact (any surface)
    const urlVariant =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('variant');

    // 2) Per-surface env var VITE_UISG_VARIANT_surfaceId (upper, dots->underscores)
    const envVariant = import.meta.env[
        `VITE_UISG_VARIANT_${surfaceId.replace(/\./g, '_').toUpperCase()}`
    ];

    // 3) Default variant from graph
    const defaultVariant = selection.defaultVariant ?? 'compact';

    // Precedence: URL > env > default; only valid if the variant exists
    const variants = (selection.variants ?? []).map(v => v.id);
    const chosen = [urlVariant, envVariant, defaultVariant].find(v =>
        v && variants.includes(v)
    );

    return chosen ? selection.component : null;
}

/** Returns true if a generated candidate is selected (any valid variant). */
export function isGeneratedSurfaceSelected(surfaceId: string): boolean {
    return getGeneratedComponent(surfaceId) !== null;
}

export { SURFACE_SELECTION, GENERATED_SURFACE_CANDIDATES };
export type { GeneratedSurfaceId, SurfaceSelectionId };