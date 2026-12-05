/**
 * Plugin System - Core Manager
 * 
 * Central plugin management with dynamic loading, feature flags, and event system.
 * This is now a thin wrapper over the modular plugin system in ./plugin/
 */

import type { StrategyRegistrable } from '../ui/strategy.js';
import { createInstanceRegistry } from './Registry.js';
import type React from 'react';

import type {
    PluginDefinition,
    PluginInstance,
    PluginState,
    FeatureFlagState,
    EventListener,
    RouteEntry,
    UiComponentEntry,
    PluginManifest,
    PluginExtensions,
    UiComponentRegistration,
    RouteRegistration,
    EventHandlerRegistration,
    FeatureFlagDefinition,
    PluginConfigSchema,
} from './PluginTypes.js';
import { createPluginApi } from './PluginApi.js';
import type { PluginApi } from './PluginTypes.js';

export { createPluginApi };
import { getStoredConfig, setStoredConfig, getStoredFeatureFlag, setStoredFeatureFlag } from './PluginStorage.js';
import { getSingleton, resetSingleton } from './singleton.js';
import { Logger } from './logging.js';

// Re-export modular components
export {
    EventBus,
    FeatureFlagManager,
    type FeatureFlagDefinition,
    RouteRegistry,
    type RouteEntry,
    type RouteRegistration,
    UiComponentRegistry,
    type UiComponentEntry,
    type UiComponentRegistration,
    PluginRegistry,
    type PluginState,
} from './plugin/index.js';

import {
    PluginRegistry,
    type PluginState as _PluginState,
} from './plugin/index.js';

// ============================================================================
// Plugin Manager (Facade)
// ============================================================================

export class PluginManager {
    private registry: PluginRegistry;

    constructor() {
        this.registry = new PluginRegistry();
    }

    /** Initialize with core registries */
    initialize(coreRegistries: {
        strategyRegistry: ReturnType<typeof createInstanceRegistry<StrategyRegistrable>>;
        profileRegistry: any;
        metaphorRegistry: any;
    }): void {
        this.registry.initialize(coreRegistries);
    }

    getStrategyRegistry() { return this.registry.getStrategyRegistry(); }
    getProfileRegistry() { return this.registry.getProfileRegistry(); }
    getMetaphorRegistry() { return this.registry.getMetaphorRegistry(); }

    /** Register a plugin definition programmatically */
    registerPlugin(definition: PluginDefinition, createInstance: (definition: PluginDefinition, config: Record<string, any>) => PluginInstance): void {
        this.registry.register(definition, createInstance);
    }

    /** Load a plugin from a module (supports dynamic import) */
    async loadPlugin(moduleSpecifier: string): Promise<void> {
        await this.registry.load(moduleSpecifier);
    }

    /** Load multiple plugins from a directory (glob pattern) */
    async loadPluginsFromDir(dirPath: string, pattern: string = '**/*.plugin.ts'): Promise<void> {
        this.logger.info(`Would load plugins from ${dirPath} matching ${pattern}`);
    }

    /** Handle HMR update for a plugin */
    handleHmrUpdate(pluginId: string, newDefinition: PluginDefinition): void {
        this.registry.handleHmrUpdate(pluginId, newDefinition);
    }

    /** Activate a plugin */
    activatePlugin(pluginId: string): void {
        this.registry.activate(pluginId);
    }

    /** Deactivate a plugin */
    deactivatePlugin(pluginId: string): void {
        this.registry.deactivate(pluginId);
    }

    /** Enable/disable a plugin */
    setPluginEnabled(pluginId: string, enabled: boolean): void {
        this.registry.setEnabled(pluginId, enabled);
    }

    /** Get plugin state */
    getPlugin(pluginId: string): _PluginState | undefined {
        return this.registry.get(pluginId);
    }

    /** Get all plugins */
    getAllPlugins(): _PluginState[] {
        return this.registry.getAll();
    }

    /** Get active plugins */
    getActivePlugins(): _PluginState[] {
        return this.registry.getActive();
    }

    // Delegate to child managers

    /** Feature Flags */
    registerFeatureFlag(flag: FeatureFlagDefinition): void {
        this.registry.features.register(flag);
    }

    isFeatureEnabled(key: string): boolean {
        return this.registry.features.isEnabled(key);
    }

    setFeatureEnabled(key: string, enabled: boolean): void {
        this.registry.features.setEnabled(key, enabled);
    }

    getAllFeatureFlags(): Map<string, { definition: FeatureFlagDefinition; enabled: boolean }> {
        return this.registry.features.getAll();
    }

    onFeatureFlagChange(key: string, handler: (enabled: boolean) => void): () => void {
        return this.registry.features.onChange(key, handler);
    }

    /** Events */
    on(event: string, handler: (data: any) => void | Promise<void>, priority: number = 0): () => void {
        return this.registry.events.on(event, handler, priority, 'core');
    }

    async emit(event: string, data?: any): Promise<void> {
        await this.registry.events.emit(event, data);
    }

    once(event: string, handler: (data: any) => void | Promise<void>): () => void {
        return this.registry.events.once(event, handler, 'core');
    }

    /** Routes */
    registerRoute(path: string, component: React.ComponentType<any>, meta?: RouteRegistration['meta'], pluginId: string = 'core'): void {
        this.registry.routes.register(path, component, meta, pluginId);
    }

    unregisterRoute(path: string): void {
        this.registry.routes.unregister(path);
    }

    getRoute(path: string): RouteEntry | undefined {
        return this.registry.routes.get(path);
    }

    getAllRoutes(): RouteEntry[] {
        return this.registry.routes.getAll();
    }

    /** UI Components */
    registerUiComponent(name: string, component: React.ComponentType<any>, seamId?: string, priority: number = 0, pluginId: string = 'core'): void {
        this.registry.ui.register(name, component, seamId, priority, pluginId);
    }

    unregisterUiComponent(name: string, pluginId: string = 'core', seamId?: string): void {
        this.registry.ui.unregister(name, pluginId, seamId);
    }

    getUiComponent(name: string, pluginId?: string): React.ComponentType<any> | undefined {
        return this.registry.ui.get(name, pluginId);
    }

    getUiComponentsForSeam(seamId: string): UiComponentEntry[] {
        return this.registry.ui.getForSeam(seamId);
    }

    /** Configuration */
    getConfig(key: string): any {
        return this.registry.getConfig(key);
    }

    setConfig(key: string, value: any): void {
        this.registry.setConfig(key, value);
    }

    getAllConfig(): Record<string, any> {
        return this.registry.getAllConfig?.() ?? {};
    }

    getAllConfigKeys(): string[] {
        return this.registry.getAllConfigKeys?.() ?? [];
    }

    deleteConfig(key: string): void {
        this.registry.deleteConfig?.(key);
    }

    resetConfig(): void {
        this.registry.resetConfig?.();
    }

    /** Create a PluginApi for a specific plugin (instance method for backward compat) */
    createPluginApi(pluginId: string): PluginApi {
        return this.registry.createPluginApi(pluginId);
    }

    onConfigChange(key: string, handler: (value: any) => void): () => void {
        return this.registry.onConfigChange?.(key, handler) ?? (() => {});
    }

    private readonly logger = Logger.create('PluginManager');

    info(message: string, ...args: any[]): void {
        this.logger.info(message, ...args);
    }

    warn(message: string, ...args: any[]): void {
        this.logger.warn(message, ...args);
    }

    error(message: string, error?: Error): void {
        this.logger.error(message, error);
    }
}

// ============================================================================
// Singleton Instance & Exports
// ============================================================================

/** Get the singleton plugin manager instance */
export function getPluginManager(): PluginManager {
    return getSingleton(PluginManager, () => new PluginManager());
}

/** Reset the plugin manager (for testing) */
export function resetPluginManager(): void {
    const manager = getSingleton(PluginManager, () => null as any);
    if (manager) {
        for (const state of manager.getAllPlugins()) {
            if (state.active) {
                try {
                    state.instance.deactivate();
                } catch {}
            }
        }
        resetSingleton(PluginManager);
    }
}

/** Create a plugin definition helper */
export function createPluginDefinition(definition: PluginDefinition): PluginDefinition {
    return {
        enabled: true,
        features: [],
        ...definition,
    };
}

/** Create a plugin instance factory */
export function createPluginFactory<C extends Record<string, any>>(
    definition: PluginDefinition,
    activate: (api: PluginApi, config: C) => void,
    deactivate: (config: C) => void = () => {},
    initialize?: (api: PluginApi, config: C) => Promise<void> | void
) {
    return (def: PluginDefinition, config: Record<string, any>) => ({
        definition: def,
        config,
        initialize: initialize ? (api: PluginApi) => initialize(api, config as C) : undefined,
        activate: (api: PluginApi) => activate(api, config as C),
        deactivate: () => deactivate(config as C),
        updateConfig: (newConfig: Record<string, any>) => Object.assign(config, newConfig),
    });
}