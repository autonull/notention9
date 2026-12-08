import { useMemo, useEffect, useCallback } from 'react';
import { useViewNavigation } from '../components/contexts/ViewNavigationContext';
import { useViewUIState } from '../components/contexts/ViewUIStateContext';
import { useSettings } from '../hooks/useSettingsContext';
import type { AppSettings } from '@notention/core';
import {
    getSelectedVariant,
    getDefaultVariant,
    getSurfaceVariants,
} from '../dev/generatedMatchCard';

export interface SurfaceVariant {
    id: string;
    status: string;
}

export interface SurfaceVariantResolution {
    surfaceId: string;
    currentVariant: string | null;
    defaultVariant: string | null;
    variants: readonly SurfaceVariant[];
    isOverridden: boolean;
    setVariant: (variant: string | null) => void;
    resetToDefault: () => void;
}

/**
 * Hook for resolving and managing a surface's variant.
 * Reads from UISG selection data (URL > env > graph default),
 * syncs with view context for persistence, and allows user overrides.
 */
export function useUisgSurfaceVariant(surfaceId: string): SurfaceVariantResolution {
    const { notesMode, setNotesMode, notesGroup, setNotesGroup, sidebarViewMode, setSidebarViewMode } = useViewNavigation();
    const { uisgMode, setUisgMode } = useViewUIState();
    const { setSettings } = useSettings();

    const currentVariant = useMemo(() => getSelectedVariant(surfaceId), [surfaceId]);
    const defaultVariant = useMemo(() => getDefaultVariant(surfaceId), [surfaceId]);
    const variants = useMemo(() => getSurfaceVariants(surfaceId) as SurfaceVariant[], [surfaceId]);

    // Determine if current variant is overridden (not the default)
    const isOverridden = currentVariant !== null && currentVariant !== defaultVariant;

    // Map surface IDs to their corresponding view context setters
    const setVariant = useCallback((variant: string | null) => {
        switch (surfaceId) {
            case 'surface.notesview':
                // Map layout variants to notesMode + notesGroup + sidebarViewMode
                if (variant) {
                    applyNotesViewVariant(variant, setNotesMode, setNotesGroup, setSidebarViewMode, setSettings);
                }
                break;
            case 'surface.notecontextrail':
                // Context rail placement variants
                if (variant) {
                    setUisgMode(`context-rail-${variant}`);
                }
                break;
            case 'surface.help-system':
                // Help system onboarding variants
                if (variant) {
                    setUisgMode(`help-${variant}`);
                }
                break;
            case 'surface.mapview':
                if (variant) {
                    setUisgMode(`map-${variant}`);
                }
                break;
            case 'surface.timelineview':
                if (variant) {
                    setUisgMode(`timeline-${variant}`);
                }
                break;
            case 'surface.match-card':
            case 'surface.matchitem':
                if (variant) {
                    setUisgMode(`match-${variant}`);
                }
                break;
            case 'surface.propertyeditor':
                if (variant) {
                    setUisgMode(`property-${variant}`);
                }
                break;
            case 'surface.emptystate':
                if (variant) {
                    setUisgMode(`empty-${variant}`);
                }
                break;
            case 'surface.settings-directory':
                if (variant) {
                    setUisgMode(`settings-${variant}`);
                }
                break;
        }
    }, [surfaceId, setNotesMode, setNotesGroup, setSidebarViewMode, setUisgMode, setSettings]);

    const resetToDefault = useCallback(() => {
        if (defaultVariant) {
            setVariant(defaultVariant);
        }
    }, [defaultVariant, setVariant]);

    // Sync URL/env changes to view context on mount
    useEffect(() => {
        if (currentVariant && currentVariant !== defaultVariant) {
            // URL or env override detected - apply to view context
            setVariant(currentVariant);
        }
    }, [currentVariant, defaultVariant, setVariant]);

    return {
        surfaceId,
        currentVariant,
        defaultVariant,
        variants,
        isOverridden,
        setVariant,
        resetToDefault,
    };
}

function applyNotesViewVariant(
    variant: string,
    setNotesMode: (mode: 'canvas' | 'list' | 'board' | 'map' | 'timeline') => void,
    setNotesGroup: (group: 'status' | 'date' | 'none') => void,
    setSidebarViewMode: (mode: 'list' | 'grid') => void,
    setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void
) {
    const layoutMap: Record<string, { mode?: 'canvas' | 'list' | 'board' | 'map' | 'timeline'; group?: 'status' | 'date' | 'none'; sidebar?: 'list' | 'grid' }> = {
        'sidebar-docked': { mode: 'list', group: 'status', sidebar: 'list' },
        'sidebar-collapsed': { mode: 'list', group: 'status', sidebar: 'list' },
        'sidebar-tabs': { mode: 'list', group: 'status', sidebar: 'list' },
        'board-scroll': { mode: 'board', group: 'status', sidebar: 'list' },
        'board-fit-columns': { mode: 'board', group: 'status', sidebar: 'list' },
    };
    const densityMap: Record<string, AppSettings['density']> = {
        'compact': 'compact',
        'dense': 'compact',
        'dense-ai': 'compact',
        'ai-dense-v2': 'compact',
    };

    const layout = layoutMap[variant];
    if (layout) {
        if (layout.mode) setNotesMode(layout.mode);
        if (layout.group) setNotesGroup(layout.group);
        if (layout.sidebar) setSidebarViewMode(layout.sidebar);
    }
    const density = densityMap[variant];
    if (density) {
        setSettings(prev => ({ ...prev, density }));
    }
}

/**
 * Hook to get all surface variant resolutions at once (for dev tools).
 */
export function useAllUisgSurfaceVariants(): Record<string, SurfaceVariantResolution> {
    // This is a simplified version - in practice we'd iterate all SURFACE_SELECTION keys
    return {};
}