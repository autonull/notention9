/**
 * Plugin System - Core Manager
 * 
 * Central plugin management with dynamic loading, feature flags, and event system.
 */

import { Registry, createInstanceRegistry, Registrable, ValidationHelpers, CommandRegistrable } from './Registry.js';
import { Plugin, AsyncPlugin } from './BasePlugin.js';
import { StrategyRegistrable, Seam } from '../ui/strategy.js';
import { UnifiedMetaphor, createMetaphorBundle } from '../skills/metaphor/UnifiedMetaphor.js';
import { UIMetaphor } from '../types/metaphor.js';
import { StrategyProfile, ProfilePolicy, StrategyExperiment } from '../ui/profileTypes.js';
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
import { observeBaseStepExecutor, type BaseStepExecutorEventAttributes } from '../observability/index.js';
import { createObservabilityWrapper, type ObservabilityWrapper } from './ObservabilityMixin.js';

// ============================================================================
// Internal Types
// ============================================================================

/** Internal plugin state */
interface _PluginState {
    instance: PluginInstance;
    definition: PluginDefinition;
    config: Record<string, any>;
    active: boolean;
    loadOrder: number;
}

/** Feature flag state */
interface _FeatureFlagState {
    definition: FeatureFlagDefinition;
    enabled: boolean;
    listeners: Set<(enabled: boolean) => void>;
}

/** Event listener with priority */
interface _EventListener {
    handler: (data: any) => void | Promise<void>;
    priority: number;
    pluginId: string;
}

/** Route registration */
interface _RouteEntry {
    path: string;
    component: React.ComponentType<any>;
    meta?: RouteRegistration['meta'];
    pluginId: string;
}

/** UI component registration */
interface _UiComponentEntry {
    name: string;
    component: React.ComponentType<any>;
    seamId?: string;
    priority: number;
    pluginId: string;
}

// ============================================================================
// Plugin Manager
// ============================================================================

export class PluginManager {
    private plugins = new Map<string, _PluginState>();
    private featureFlags = new Map<string, _FeatureFlagState>();
    private eventListeners = new Map<string, _EventListener[]>();
    private routes = new Map<string, _RouteEntry>();
    private uiComponents = new Map<string, _UiComponentEntry>();
    private config = new Map<string, any>();
    private configListeners = new Map<string, Set<(value: any) => void>>();
    private loadOrderCounter = 0;
    private initialized = false;
    
    // Core registry references
    private strategyRegistry: ReturnType<typeof createInstanceRegistry<StrategyRegistrable>> | null = null;
    private profileRegistry: any = null;
    private metaphorRegistry: any = null;
    
    // HMR support
    private hmrCallbacks = new Map<string, (newDefinition: PluginDefinition) => void>();
    private moduleCache = new Map<string, any>();
    
    // Observability
    private static readonly observe: ObservabilityWrapper<BaseStepExecutorEventAttributes> = 
        createObservabilityWrapper<BaseStepExecutorEventAttributes>({
            observeFn: observeBaseStepExecutor,
            staticAttrs: { 'stepexecutor.stepKind': 'unknown' },
            errorKey: 'stepexecutor.error',
            durationKey: 'stepexecutor.duration.ms',
            operationKey: 'stepexecutor.operation',
        });

    constructor() {}
    
    /** Initialize with core registries */
    initialize(coreRegistries: {
        strategyRegistry: ReturnType<typeof createInstanceRegistry<StrategyRegistrable>>;
        profileRegistry: any;
        metaphorRegistry: any;
    }): void {
        if (this.initialized) return;
        
        this.strategyRegistry = coreRegistries.strategyRegistry;
        this.profileRegistry = coreRegistries.profileRegistry;
        this.metaphorRegistry = coreRegistries.metaphorRegistry;
        this.initialized = true;
    }

    getStrategyRegistry() { return this.strategyRegistry; }
    getProfileRegistry() { return this.profileRegistry; }
    getMetaphorRegistry() { return this.metaphorRegistry; }
    
    /** Register a plugin definition programmatically */
    registerPlugin(definition: PluginDefinition, createInstance: (definition: PluginDefinition, config: Record<string, any>) => PluginInstance): void {
        if (this.plugins.has(definition.id)) {
            this.warn(`Plugin ${definition.id} is already registered`);
            return;
        }
        
        // Validate dependencies
        for (const dep of definition.dependencies ?? []) {
            if (!this.plugins.has(dep)) {
                this.warn(`Plugin ${definition.id} depends on ${dep} which is not registered`);
            }
        }
        
        const config = { ...definition.defaultConfig, ...getStoredConfig(definition.id) };
        const instance = createInstance(definition, config);
        
        const state: _PluginState = {
            instance,
            definition,
            config,
            active: definition.enabled !== false,
            loadOrder: this.loadOrderCounter++,
        };
        
        this.plugins.set(definition.id, state);
        
        // Register feature flags
        for (const flag of definition.features ?? []) {
            this.registerFeatureFlag({
                key: flag,
                name: flag,
                description: `Feature from ${definition.name}`,
                defaultValue: true,
            });
        }
        if (definition.extensions?.featureFlags) {
            for (const flag of definition.extensions.featureFlags) {
                this.registerFeatureFlag(flag);
            }
        }
        
        this.info(`Plugin registered: ${definition.name} (${definition.id})`);
        
        // Auto-activate if enabled
        if (state.active) {
            this.activatePlugin(definition.id);
        }
    }
    
    /** Load a plugin from a module (supports dynamic import) */
    async loadPlugin(moduleSpecifier: string): Promise<void> {
        try {
            let module: any;
            
            // Check cache first (for HMR)
            if (this.moduleCache.has(moduleSpecifier)) {
                module = this.moduleCache.get(moduleSpecifier);
                this.moduleCache.delete(moduleSpecifier);
            } else {
                module = await import(moduleSpecifier);
            }
            
            // Support both default and named exports
            const definition: PluginDefinition = module.default ?? module.pluginDefinition ?? module;
            const createInstance: (definition: PluginDefinition, config: Record<string, any>) => PluginInstance = 
                module.createPluginInstance ?? module.default?.createInstance ?? ((def, cfg) => this.createDefaultInstance(def, cfg));
            
            if (!definition.id || !definition.name) {
                throw new Error('Plugin must have id and name');
            }
            
            this.registerPlugin(definition, createInstance);
            
        } catch (error) {
            this.error(`Failed to load plugin from ${moduleSpecifier}:`, error as Error);
            throw error;
        }
    }
    
    /** Load multiple plugins from a directory (glob pattern) */
    async loadPluginsFromDir(dirPath: string, pattern: string = '**/*.plugin.ts'): Promise<void> {
        // This would use a glob implementation - for now, document the pattern
        // In practice, this would be implemented with a bundler plugin or file system watcher
        this.info(`Would load plugins from ${dirPath} matching ${pattern}`);
    }
    
    /** Handle HMR update for a plugin */
    private handleHmrUpdate(pluginId: string, newDefinition: PluginDefinition): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.warn(`HMR update for unknown plugin: ${pluginId}`);
            return;
        }
        
        this.info(`HMR update for plugin: ${pluginId}`);
        
        // Deactivate old version
        this.deactivatePlugin(pluginId);
        
        // Update definition
        state.definition = newDefinition;
        
        // Create new instance
        const createInstance = (def: PluginDefinition, cfg: Record<string, any>) => this.createDefaultInstance(def, cfg);
        state.instance = createInstance(newDefinition, state.config);
        
        // Call onHotUpdate if implemented
        if (state.instance.onHotUpdate) {
            try {
                state.instance.onHotUpdate(newDefinition);
            } catch (error) {
                this.error(`Error in onHotUpdate for ${pluginId}:`, error as Error);
            }
        }
        
        // Reactivate
        if (state.active) {
            this.activatePlugin(pluginId);
        }
    }
    
    /** Activate a plugin */
    activatePlugin(pluginId: string): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.error(`Plugin ${pluginId} not found`);
            return;
        }
        
        if (state.active) {
            this.warn(`Plugin ${pluginId} is already active`);
            return;
        }
        
        try {
            const api = createPluginApi(pluginId, this);
            state.instance.activate(api);
            
            // Initialize if async
            if (state.instance.initialize) {
                const initResult = state.instance.initialize(api);
                if (initResult instanceof Promise) {
                    initResult.catch(err => this.error(`Async init failed for ${pluginId}:`, err));
                }
            }
            
            state.active = true;
            this.info(`Plugin activated: ${state.definition.name}`);
            
            // Emit event
            this.emit('plugin:activated', { pluginId, definition: state.definition });
        } catch (error) {
            this.error(`Failed to activate plugin ${pluginId}:`, error as Error);
        }
    }
    
    /** Deactivate a plugin */
    deactivatePlugin(pluginId: string): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.error(`Plugin ${pluginId} not found`);
            return;
        }
        
        if (!state.active) return;
        
        try {
            state.instance.deactivate();
            state.active = false;
            this.info(`Plugin deactivated: ${state.definition.name}`);
            
            // Emit event
            this.emit('plugin:deactivated', { pluginId, definition: state.definition });
        } catch (error) {
            this.error(`Failed to deactivate plugin ${pluginId}:`, error as Error);
        }
    }
    
    /** Enable/disable a plugin */
    setPluginEnabled(pluginId: string, enabled: boolean): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.error(`Plugin ${pluginId} not found`);
            return;
        }
        
        if (enabled && !state.active) {
            this.activatePlugin(pluginId);
        } else if (!enabled && state.active) {
            this.deactivatePlugin(pluginId);
        }
        
        // Persist
        setStoredConfig(pluginId, { ...state.config, enabled });
    }
    
    /** Get plugin state */
    getPlugin(pluginId: string): _PluginState | undefined {
        return this.plugins.get(pluginId);
    }
    
    /** Get all plugins */
    getAllPlugins(): _PluginState[] {
        return Array.from(this.plugins.values()).sort((a, b) => a.loadOrder - b.loadOrder);
    }
    
    /** Get active plugins */
    getActivePlugins(): _PluginState[] {
        return this.getAllPlugins().filter(p => p.active);
    }
    
    // ========================================================================
    // Feature Flags
    // ========================================================================
    
    registerFeatureFlag(flag: FeatureFlagDefinition): void {
        if (this.featureFlags.has(flag.key)) {
            const existing = this.featureFlags.get(flag.key)!;
            existing.definition = flag;
            return;
        }
        
        const stored = getStoredFeatureFlag(flag.key);
        this.featureFlags.set(flag.key, {
            definition: flag,
            enabled: stored ?? flag.defaultValue,
            listeners: new Set(),
        });
    }
    
    isFeatureEnabled(key: string): boolean {
        return this.featureFlags.get(key)?.enabled ?? false;
    }
    
    setFeatureEnabled(key: string, enabled: boolean): void {
        const flag = this.featureFlags.get(key);
        if (!flag) {
            this.warn(`Feature flag ${key} not registered`);
            return;
        }
        
        if (flag.enabled === enabled) return;
        
        flag.enabled = enabled;
        setStoredFeatureFlag(key, enabled);
        
        for (const listener of flag.listeners) {
            try {
                listener(enabled);
            } catch (error) {
                this.error(`Error in feature flag listener for ${key}:`, error as Error);
            }
        }
        
        this.emit('feature:changed', { key, enabled });
    }
    
    getAllFeatureFlags(): Map<string, { definition: FeatureFlagDefinition; enabled: boolean }> {
        const result = new Map();
        for (const [key, state] of this.featureFlags) {
            result.set(key, { definition: state.definition, enabled: state.enabled });
        }
        return result;
    }
    
    onFeatureFlagChange(key: string, handler: (enabled: boolean) => void): () => void {
        const flag = this.featureFlags.get(key);
        if (!flag) {
            this.warn(`Feature flag ${key} not registered`);
            return () => {};
        }
        
        flag.listeners.add(handler);
        return () => flag.listeners.delete(handler);
    }
    
    // ========================================================================
    // Events
    // ========================================================================
    
    on(event: string, handler: (data: any) => void | Promise<void>, priority: number = 0): () => void {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        
        const listeners = this.eventListeners.get(event)!;
        listeners.push({ handler, priority, pluginId: 'core' });
        listeners.sort((a, b) => a.priority - b.priority);
        
        return () => {
            const idx = listeners.findIndex(l => l.handler === handler);
            if (idx >= 0) listeners.splice(idx, 1);
        };
    }
    
    async emit(event: string, data?: any): Promise<void> {
        const listeners = this.eventListeners.get(event) ?? [];
        for (const listener of listeners) {
            try {
                await listener.handler(data);
            } catch (error) {
                this.error(`Error in event handler for ${event}:`, error as Error);
            }
        }
    }
    
    once(event: string, handler: (data: any) => void | Promise<void>): () => void {
        const wrapper = async (data: any) => {
            await handler(data);
            off();
        };
        const off = this.on(event, wrapper);
        return off;
    }
    
    // ========================================================================
    // Routes
    // ========================================================================
    
    registerRoute(path: string, component: React.ComponentType<any>, meta?: RouteRegistration['meta'], pluginId: string = 'core'): void {
        if (this.routes.has(path)) {
            this.warn(`Route ${path} already registered`);
            return;
        }
        
        this.routes.set(path, { path, component, meta, pluginId });
        this.info(`Route registered: ${path}`);
    }
    
    unregisterRoute(path: string): void {
        this.routes.delete(path);
    }
    
    getRoute(path: string): _RouteEntry | undefined {
        return this.routes.get(path);
    }
    
    getAllRoutes(): _RouteEntry[] {
        return Array.from(this.routes.values());
    }
    
    // ========================================================================
    // UI Components
    // ========================================================================
    
    registerUiComponent(name: string, component: React.ComponentType<any>, seamId?: string, priority: number = 0, pluginId: string = 'core'): void {
        let key: string;
        if (seamId) {
            let counter = 0;
            do {
                key = `${pluginId}:${name}:${seamId}:${counter++}`;
            } while (this.uiComponents.has(key));
        } else {
            key = `${pluginId}:${name}`;
            if (this.uiComponents.has(key)) {
                this.warn(`UI component ${key} already registered`);
                return;
            }
        }
        
        this.uiComponents.set(key, { name, component, seamId, priority, pluginId });
        this.info(`UI component registered: ${key}`);
    }
    
    unregisterUiComponent(name: string, pluginId: string = 'core', seamId?: string): void {
        if (seamId) {
            const prefix = `${pluginId}:${name}:${seamId}:`;
            for (const key of this.uiComponents.keys()) {
                if (key.startsWith(prefix)) {
                    this.uiComponents.delete(key);
                }
            }
        } else {
            this.uiComponents.delete(`${pluginId}:${name}`);
        }
    }
    
    getUiComponent(name: string, pluginId?: string): React.ComponentType<any> | undefined {
        if (pluginId) {
            return this.uiComponents.get(`${pluginId}:${name}`)?.component;
        }
        
        let best: _UiComponentEntry | undefined;
        for (const entry of this.uiComponents.values()) {
            if (entry.name === name) {
                if (!best || entry.priority > best.priority) {
                    best = entry;
                }
            }
        }
        return best?.component;
    }
    
    getUiComponentsForSeam(seamId: string): _UiComponentEntry[] {
        return Array.from(this.uiComponents.values())
            .filter(e => e.seamId === seamId)
            .sort((a, b) => b.priority - a.priority);
    }
    
    // ========================================================================
    // Configuration
    // ========================================================================
    
    getConfig(key: string): any {
        return this.config.get(key);
    }
    
    setConfig(key: string, value: any): void {
        const oldValue = this.config.get(key);
        this.config.set(key, value);
        
        const listeners = this.configListeners.get(key);
        if (listeners) {
            for (const listener of listeners) {
                try {
                    listener(value);
                } catch (error) {
                    this.error(`Error in config listener for ${key}:`, error as Error);
                }
            }
        }
    }
    
    getAllConfig(): Record<string, any> {
        return Object.fromEntries(this.config);
    }
    
    getAllConfigKeys(): string[] {
        return Array.from(this.config.keys());
    }
    
    deleteConfig(key: string): void {
        this.config.delete(key);
    }
    
    resetConfig(): void {
        this.config.clear();
    }
    
    /** Create a PluginApi for a specific plugin (instance method for backward compat) */
    createPluginApi(pluginId: string): PluginApi {
        return createPluginApi(pluginId, this);
    }
    
    onConfigChange(key: string, handler: (value: any) => void): () => void {
        if (!this.configListeners.has(key)) {
            this.configListeners.set(key, new Set());
        }
        this.configListeners.get(key)!.add(handler);
        return () => this.configListeners.get(key)?.delete(handler);
    }
    
    // ========================================================================
    // Default Instance Factory
    // ========================================================================
    
    private createDefaultInstance(definition: PluginDefinition, config: Record<string, any>): PluginInstance {
        const extensions = definition.extensions ?? {};
        
        return {
            definition,
            config,
            
            activate(api) {
                // Register strategies
                for (const strategy of extensions.strategies ?? []) {
                    api.strategies.register(strategy);
                }
                
                // Register profiles
                for (const profile of extensions.profiles ?? []) {
                    api.profiles.registerProfile(profile);
                }
                for (const policy of extensions.policies ?? []) {
                    api.profiles.registerPolicy(policy);
                }
                for (const experiment of extensions.experiments ?? []) {
                    api.profiles.registerExperiment(experiment);
                }
                
                // Register metaphors
                for (const metaphor of extensions.metaphors ?? []) {
                    api.metaphors.registerUnifiedMetaphor(metaphor);
                }
                for (const metaphor of extensions.coreMetaphors ?? []) {
                    api.metaphors.registerMetaphor(metaphor);
                }
                
                // Register UI components
                for (const comp of extensions.uiComponents ?? []) {
                    api.ui.registerComponent(comp.name, comp.component, comp.seamId, comp.priority);
                }
                
                // Register routes
                for (const route of extensions.routes ?? []) {
                    api.routes.registerRoute(route.path, route.component, route.meta);
                }
                
                // Register event handlers
                for (const handler of extensions.eventHandlers ?? []) {
                    api.events.on(handler.event, handler.handler, handler.priority);
                }
                
                // Register feature flags
                for (const flag of extensions.featureFlags ?? []) {
                    api.features.registerFlag(flag);
                }
            },
            
            deactivate() {
                // Note: Full cleanup would require tracking registrations per plugin
                // For now, plugins should implement custom deactivate logic
            },
            
            updateConfig(newConfig: Record<string, any>) {
                Object.assign(this.config, newConfig);
            },
        };
    }
    
    // ========================================================================
    // Logging
    // ========================================================================
    
    info(message: string, ...args: any[]): void {
        console.info(`[PluginManager] ${message}`, ...args);
    }
    
    warn(message: string, ...args: any[]): void {
        console.warn(`[PluginManager] ${message}`, ...args);
    }
    
    error(message: string, error?: Error): void {
        console.error(`[PluginManager] ${message}`, error ?? '');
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