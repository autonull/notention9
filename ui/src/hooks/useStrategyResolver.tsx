/**
 * Strategy/profile context provider.
 * Seam-strategy resolution (useSeamStrategy/useResolvedStrategy) was
 * archived in TODO49 §1.3: 0 shipped consumers, and the shipped variant
 * path is useSurfaceVariant below. Profile config (active profile,
 * overrides, manual mode) stays for ProfileSettings.
 */

import { useMemo, useContext, createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { emitActionTrace, type ActionTrace } from '@notention/core';
import {
    profileRegistry,
    type StrategyProfile,
} from '@notention/core/ui/ProfileRegistry';
import { JsonStore } from '@notention/core/storage';
import { SEAM_ROLES, type SeamRole, resolveSeamId } from '../constants/seams';
import { initializeStrategySystem } from './strategyResolverInit';
import { useSettings } from './useSettingsContext';
import {
    GENERATED_SURFACE_CANDIDATES,
    isGeneratedSurfaceRequested,
    getGeneratedComponent,
    type GeneratedSurfaceId,
} from '../dev/generatedMatchCard';

// Strategy context for React components
export const RESOLUTION_ORDER = [
    'intent', 'flow', 'surface', 'strategy', 'generated-component',
] as const;

export type GeneratedSurfaceFallback = 'not-requested' | 'hand-built-only-callbacks';

export interface GeneratedSurfaceResolution {
    component: string | null;
    fallback?: GeneratedSurfaceFallback;
    trace: ActionTrace;
}

const generatedSurfaceResolution = (
    surfaceId: string,
    component: string | null,
    fallback?: GeneratedSurfaceFallback,
): GeneratedSurfaceResolution => ({
    component,
    ...(fallback ? { fallback } : {}),
    trace: {
        source: 'ui',
        intent: `select ${surfaceId}`,
        outcome: fallback ? 'blocked' : 'ok',
        stateChanges: [
            { path: 'uisg.order', to: RESOLUTION_ORDER.join(' -> ') },
            { path: 'uisg.surface', to: surfaceId },
            { path: 'uisg.component', to: component ?? 'hand-built' },
            ...(fallback ? [{ path: 'uisg.fallback', to: fallback }] : []),
        ],
    },
});

export function resolveGeneratedSurface(
    surfaceId: string,
    hasHandBuiltOnlyCallbacks: boolean,
): GeneratedSurfaceResolution {
    const component = getGeneratedComponent(surfaceId);
    if (!component) {
        return generatedSurfaceResolution(surfaceId, null, 'not-requested');
    }
    return hasHandBuiltOnlyCallbacks
        ? generatedSurfaceResolution(surfaceId, null, 'hand-built-only-callbacks')
        : generatedSurfaceResolution(surfaceId, component);
}

interface StrategyContextValue {
    getActiveProfile: () => StrategyProfile | undefined;
    setActiveProfile: (profileId: string) => boolean;
    setOverride: (seamRole: SeamRole, strategyId: string) => void;
    removeOverride: (seamRole: SeamRole) => void;
    setManualMode: (manual: boolean) => void;
    userId: string;
    isManualMode: boolean;
    activeProfileId: string;
    overrides: Record<string, string>;
}

const StrategyContext = createContext<StrategyContextValue | null>(null);

export function useStrategy(): StrategyContextValue {
    const context = useContext(StrategyContext);
    if (!context) {
        throw new Error('useStrategy must be used within a StrategyProvider');
    }
    return context;
}

interface StrategyProviderProps {
    children: ReactNode;
    userId?: string;
}

export function StrategyProvider({ children, userId = 'default-user' }: StrategyProviderProps) {
    const { settings, setSettings } = useSettings();
    const [userConfig, setUserConfigState] = useState(() => profileRegistry.getUserConfig(userId));
    const [settingsLoaded, setSettingsLoaded] = useState(false);

    // Load profile config from settings on mount
    useEffect(() => {
        if (settings.profile) {
            profileRegistry.importUserConfig(userId, settings.profile);
            setUserConfigState(profileRegistry.getUserConfig(userId));
        }
        setSettingsLoaded(true);
    }, [userId, settings.profile]);

    // Sync profile config changes to settings
    const persistConfig = useCallback(() => {
        const exported = profileRegistry.exportUserConfig(userId);
        if (exported) {
            setSettings(prev => ({
                ...prev,
                profile: {
                    activeProfileId: exported.activeProfileId,
                    manualMode: exported.manualMode,
                    overrides: exported.overrides,
                },
            }));
        }
    }, [userId, setSettings]);

    const getActiveProfile = useMemo(
        () => () => {
            const config = profileRegistry.getUserConfig(userId);
            return profileRegistry.getProfile(config.activeProfileId);
        },
        [userId]
    );

    const setActiveProfile = useMemo(() => (profileId: string) => {
        const result = profileRegistry.setActiveProfile(userId, profileId);
        if (result) {
            setUserConfigState(profileRegistry.getUserConfig(userId));
            persistConfig();
        }
        return result;
    }, [userId, persistConfig]);

    const setOverride = useMemo(() => (seamRole: SeamRole, strategyId: string) => {
        profileRegistry.setOverride(userId, seamRole, strategyId);
        setUserConfigState(profileRegistry.getUserConfig(userId));
        persistConfig();
    }, [userId, persistConfig]);

    const removeOverride = useMemo(() => (seamRole: SeamRole) => {
        profileRegistry.removeOverride(userId, seamRole);
        setUserConfigState(profileRegistry.getUserConfig(userId));
        persistConfig();
    }, [userId, persistConfig]);

    const setManualMode = useMemo(() => (manual: boolean) => {
        profileRegistry.setManualMode(userId, manual);
        setUserConfigState(profileRegistry.getUserConfig(userId));
        persistConfig();
    }, [userId, persistConfig]);

    const value = useMemo(
        () => ({
            getActiveProfile,
            setActiveProfile,
            setOverride,
            removeOverride,
            setManualMode,
            userId,
            isManualMode: userConfig.manualMode,
            activeProfileId: userConfig.activeProfileId,
            overrides: userConfig.overrides.overrides,
        }),
        [
            getActiveProfile,
            setActiveProfile,
            setOverride,
            removeOverride,
            setManualMode,
            userId,
            userConfig.manualMode,
            userConfig.activeProfileId,
            userConfig.overrides.overrides,
        ]
    );

    return <StrategyContext.Provider value={value}>{children}</StrategyContext.Provider>;
}

// Re-export for convenience
export { initializeStrategySystem } from './strategyResolverInit';

// Hook for components to get the resolved variant for a surface
import { getSelectedVariant as getSelectedVariantFn, getDefaultVariant as getDefaultVariantFn } from '../dev/generatedMatchCard';

export function useSurfaceVariant(surfaceId: string, dimension?: string): string | null {
    // Return the resolved variant (URL/env > context > graph default, §3.1)
    return getSelectedVariantFn(surfaceId, dimension);
}

export function useDefaultSurfaceVariant(surfaceId: string, dimension?: string): string | null {
    // Return the graph default variant
    return getDefaultVariantFn(surfaceId, dimension);
}