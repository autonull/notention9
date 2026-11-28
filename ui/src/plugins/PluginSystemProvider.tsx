/**
 * UI Plugin System - Provider & Context
 * 
 * React context provider for the plugin system.
 */

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { getPluginManager, type UnifiedMetaphor } from '@notention/core';
import { MetaphorViewPlugin, metaphorViewPlugin } from './metaphor/MetaphorViewPlugin.js';
import { MetaphorPlugin, metaphorPlugin } from './metaphor/MetaphorPlugin.js';
import type { PluginContextValue, UiPluginDefinition } from './PluginSystemTypes.js';

// ============================================================================
// React Context
// ============================================================================

export const PluginContext = createContext<PluginContextValue | null>(null);

/** Provider component for plugin system */
interface PluginProviderProps {
    children: React.ReactNode;
    /** Initial plugins to load */
    initialPlugins?: UiPluginDefinition[];
    /** Enable HMR in development */
    enableHmr?: boolean;
}

export function PluginProvider({ children, initialPlugins = [], enableHmr = import.meta.env.DEV }: PluginProviderProps) {
    const [pluginManager] = useState(() => getPluginManager());
    const [isReady, setIsReady] = useState(false);
    
    useEffect(() => {
        let mounted = true;
        
        async function initialize() {
            // Initialize core registries
            // These would be imported from core/ui
            // pluginManager.initialize({ strategyRegistry, profileRegistry, metaphorRegistry });
            
            // Register built-in plugins
            await registerBuiltInPlugins(pluginManager);
            
            // Load initial plugins
            for (const pluginDef of initialPlugins) {
                try {
                    await loadPluginDefinition(pluginManager, pluginDef);
                } catch (error) {
                    console.error(`Failed to load initial plugin ${pluginDef.id}:`, error);
                }
            }
            
            if (mounted) {
                setIsReady(true);
            }
        }
        
        initialize();
        
        return () => {
            mounted = false;
        };
    }, [pluginManager, initialPlugins]);
    
    // HMR setup
    useEffect(() => {
        if (!enableHmr || !import.meta.hot) return;
        
        import.meta.hot.accept((newModule) => {
            // Handle HMR for this module and its dependencies
            console.log('[PluginSystem] HMR update detected');
        });
    }, [enableHmr]);
    
    const value = useMemo<PluginContextValue>(() => ({
        pluginManager,
        isReady,
        loadPlugin: (specifier: string) => pluginManager.loadPlugin(specifier),
        activatePlugin: (id: string) => pluginManager.activatePlugin(id),
        deactivatePlugin: (id: string) => pluginManager.deactivatePlugin(id),
        isPluginActive: (id: string) => pluginManager.getPlugin(id)?.active ?? false,
        getPlugin: (id: string) => pluginManager.getPlugin(id)?.instance,
        getAllPlugins: () => pluginManager.getActivePlugins().map(s => s.instance),
        isFeatureEnabled: (key: string) => pluginManager.isFeatureEnabled(key),
        setFeatureEnabled: (key: string, enabled: boolean) => pluginManager.setFeatureEnabled(key, enabled),
        onFeatureFlagChange: (key: string, handler: (enabled: boolean) => void) => 
            pluginManager.onFeatureFlagChange(key, handler),
        registerComponent: (name: string, component: React.ComponentType<any>, seamId?: string, priority?: number) =>
            pluginManager.registerUiComponent(name, component, seamId, priority),
        getComponent: (name: string) => pluginManager.getUiComponent(name),
        getComponentsForSeam: (seamId: string) => 
            pluginManager.getUiComponentsForSeam(seamId).map(e => e.component),
        registerMetaphorView: (metaphorId: string, view: React.ComponentType<{ note: any; metaphor?: any }>) =>
            metaphorViewPlugin.registerView(metaphorId, view),
        getMetaphorView: (metaphorId: string) => metaphorViewPlugin.getViewForMetaphor(metaphorId),
    }), [pluginManager, isReady]);
    
    return (
        <PluginContext.Provider value={value}>
            {children}
        </PluginContext.Provider>
    );
}

/** Register built-in plugins */
async function registerBuiltInPlugins(pluginManager: import('@notention/core').PluginManager): Promise<void> {
    // The existing MetaphorPlugin and MetaphorViewPlugin are registered as plugins
    // They're already instantiated and registered in their respective files
    // Here we just ensure they're activated through the new system
    
    // Metaphor system is already initialized via its own plugin files
    // The new plugin system will coordinate with them
}

/** Load a plugin definition programmatically */
export async function loadPluginDefinition(
    pluginManager: import('@notention/core').PluginManager, 
    definition: UiPluginDefinition
): Promise<void> {
    const { createPluginFactory } = await import('@notention/core');
    const extensions = definition.extensions ?? {};
    const ui = definition.ui ?? {};
    
    const instance = createPluginFactory(
        definition,
        (api: import('@notention/core').PluginApi, config) => {
            // Core extensions
            for (const strategy of extensions.strategies ?? []) {
                api.strategies.register(strategy);
            }
            for (const profile of extensions.profiles ?? []) {
                api.profiles.registerProfile(profile);
            }
            for (const policy of extensions.policies ?? []) {
                api.profiles.registerPolicy(policy);
            }
            for (const experiment of extensions.experiments ?? []) {
                api.profiles.registerExperiment(experiment);
            }
            for (const metaphor of extensions.metaphors ?? []) {
                api.metaphors.registerUnifiedMetaphor(metaphor);
            }
            for (const metaphor of extensions.coreMetaphors ?? []) {
                api.metaphors.registerMetaphor(metaphor);
            }
            for (const command of extensions.commands ?? []) {
                api.commands.register(command);
            }
            
            // UI extensions
            for (const [name, component] of Object.entries(ui.components ?? {}) as [string, React.ComponentType<any>][]) {
                api.ui.registerComponent(name, component);
            }
            for (const [metaphorId, view] of Object.entries(ui.metaphorViews ?? []) as [string, React.ComponentType<{ note: any; metaphor?: UnifiedMetaphor }>][]) {
                api.ui.registerComponent(`metaphor-view-${metaphorId}`, view);
                metaphorViewPlugin.registerView(metaphorId, view);
            }
            for (const button of ui.toolbarButtons ?? []) {
                // Would register with toolbar system
                console.log(`Toolbar button registered: ${button.id}`);
            }
            for (const widget of ui.sidebarWidgets ?? []) {
                // Would register with sidebar system
                console.log(`Sidebar widget registered: ${widget.id}`);
            }
            for (const panel of ui.settingsPanels ?? []) {
                // Would register with settings system
                console.log(`Settings panel registered: ${panel.id}`);
            }
            
            // Event handlers
            for (const handler of extensions.eventHandlers ?? []) {
                api.events.on(handler.event, handler.handler, handler.priority);
            }
            
            // Feature flags
            for (const flag of extensions.featureFlags ?? []) {
                api.features.registerFlag(flag);
            }
            
            // Routes
            for (const route of extensions.routes ?? []) {
                api.routes.registerRoute(route.path, route.component, route.meta);
            }
        },
        (config) => {
            // Cleanup on deactivate
            // Note: Full cleanup requires tracking registrations
        },
        async (api: import('@notention/core').PluginApi, config) => {
            // Async initialization if needed
        }
    )(definition, definition.defaultConfig ?? {});
    
    // Register with plugin manager
    // We need to manually register since we're not using loadPlugin
    // This is a simplified version - in practice would use registerPlugin directly
    // For now, just activate
    const state = pluginManager.getPlugin(definition.id);
    if (state) {
        // Update instance
        (state as any).instance = instance;
        pluginManager.activatePlugin(definition.id);
    } else {
        // Register new - would need access to internal registerPlugin
        // This is a limitation of the current singleton pattern
        console.warn(`Plugin ${definition.id} not registered in manager, manual activation needed`);
    }
}