/**
 * UI Plugin System - React Hooks
 * 
 * React hooks for accessing plugin system functionality.
 */

import { useContext, useState, useEffect, useCallback } from 'react';
import type { PluginContextValue, ToolbarButtonConfig, SidebarWidgetConfig, SettingsPanelConfig, UiPluginDefinition, PluginInstance, FeatureFlagDefinition } from './PluginSystemTypes.js';
import { PluginContext } from './PluginSystemProvider.js';

// ============================================================================
// React Hooks
// ============================================================================

/** Hook to access plugin system */
export function usePluginSystem(): PluginContextValue {
    const context = useContext(PluginContext);
    if (!context) {
        throw new Error('usePluginSystem must be used within PluginProvider');
    }
    return context;
}

/** Hook to check if a feature flag is enabled */
export function useFeatureFlag(key: string): boolean {
    const { isFeatureEnabled, onFeatureFlagChange } = usePluginSystem();
    const [enabled, setEnabled] = useState(() => isFeatureEnabled(key));
    
    useEffect(() => {
        const cleanup = onFeatureFlagChange(key, setEnabled);
        return cleanup;
    }, [key, onFeatureFlagChange]);
    
    return enabled;
}

/** Hook to get a plugin component by name */
export function usePluginComponent(name: string): React.ComponentType<any> | undefined {
    const { getComponent } = usePluginSystem();
    return getComponent(name);
}

/** Hook to get all components for a seam */
export function useSeamComponents(seamId: string): React.ComponentType<any>[] {
    const { getComponentsForSeam } = usePluginSystem();
    return getComponentsForSeam(seamId);
}

/** Hook to get a metaphor view */
export function useMetaphorView(metaphorId: string): React.ComponentType<{ note: any; metaphor?: any }> | undefined {
    const { getMetaphorView } = usePluginSystem();
    return getMetaphorView(metaphorId);
}

/** Hook to load a plugin dynamically */
export function usePluginLoader(): (specifier: string) => Promise<void> {
    const { loadPlugin } = usePluginSystem();
    return useCallback(async (specifier: string) => {
        await loadPlugin(specifier);
    }, [loadPlugin]);
}

/** Hook to activate/deactivate a plugin */
export function usePluginControl(pluginId: string): { active: boolean; activate: () => void; deactivate: () => void } {
    const { isPluginActive, activatePlugin, deactivatePlugin } = usePluginSystem();
    const [active, setActive] = useState(() => isPluginActive(pluginId));
    
    const activate = useCallback(() => {
        activatePlugin(pluginId);
        setActive(true);
    }, [activatePlugin, pluginId]);
    
    const deactivate = useCallback(() => {
        deactivatePlugin(pluginId);
        setActive(false);
    }, [deactivatePlugin, pluginId]);
    
    // Sync with external changes
    useEffect(() => {
        setActive(isPluginActive(pluginId));
    }, [isPluginActive, pluginId]);
    
    return { active, activate, deactivate };
}

/** Hook to get all active plugins */
export function useActivePlugins(): PluginInstance[] {
    const { getAllPlugins } = usePluginSystem();
    const [plugins, setPlugins] = useState<PluginInstance[]>([]);
    
    useEffect(() => {
        setPlugins(getAllPlugins());
    }, [getAllPlugins]);
    
    return plugins;
}