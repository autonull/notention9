export const GENERATED_SURFACE_CANDIDATES = {
    'surface.match-card': { component: 'MatchCard', flag: 'match-card' },
} as const;

export type GeneratedSurfaceId = keyof typeof GENERATED_SURFACE_CANDIDATES;

export function isGeneratedSurfaceRequested(surfaceId: string): boolean {
    const candidate = GENERATED_SURFACE_CANDIDATES[surfaceId as GeneratedSurfaceId];
    if (!candidate) return false;
    const requested =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('generated') === candidate.flag;
    return requested || import.meta.env.VITE_UISG_GENERATED_SURFACE === '1';
}
