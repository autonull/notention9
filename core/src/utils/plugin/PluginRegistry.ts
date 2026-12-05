import { Logger } from '../logging.js';
import { getStoredConfig, setStoredConfig } from '../PluginStorage.js';
import type { PluginDefinition, PluginInstance, PluginApi } from '../PluginTypes.js';
import { createPluginApi } from '../PluginApi.js';
import { EventBus } from './EventBus.js';
import { FeatureFlagManager, type FeatureFlagDefinition } from './FeatureFlagManager.js';
import { RouteRegistry, type RouteEntry, type RouteRegistration } from './RouteRegistry.js';
import { UiComponentRegistry, type UiComponentEntry } from './UiComponentRegistry.js';
import { createInstanceRegistry } from '../Registry.js';
import type { StrategyRegistrable } from '../../ui/strategy.js';

/** Internal plugin state */
export interface PluginState {
    instance: PluginInstance;
    definition: PluginDefinition;
    config: Record<string, any>;
    active: boolean;
    loadOrder: number;
}

/**
 * Plugin registry - handles plugin registration, activation/deactivation, and lifecycle.
 * Implements the PluginManager interface for createPluginApi compatibility.
 */
export class PluginRegistry {
    private plugins = new Map<string, PluginState>();
    private loadOrderCounter = 0;
    private initialized = false;

    // Core registry references
    private strategyRegistry: ReturnType<typeof createInstanceRegistry<StrategyRegistrable>> | null = null;
    private profileRegistry: any = null;
    private metaphorRegistry: any = null;

    // HMR support
    private hmrCallbacks = new Map<string, (newDefinition: PluginDefinition) => void>();
    private moduleCache = new Map<string, any>();

    // Configuration (delegated to FeatureFlagManager for now, but we need our own)
    private config = new Map<string, any>();
    private configListeners = new Map<string, Set<(value: any) => void>>();

    // Child managers
    readonly events = new EventBus();
    readonly features = new FeatureFlagManager();
    readonly routes = new RouteRegistry();
    readonly ui = new UiComponentRegistry();

    private readonly logger = Logger.create('PluginRegistry');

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

    // ========================================================================
    // Logging (for createPluginApi compatibility)
    // ========================================================================
    info(message: string, ...args: any[]): void { this.logger.info(message, ...args); }
    warn(message: string, ...args: any[]): void { this.logger.warn(message, ...args); }
    error(message: string, error?: Error): void { this.logger.error(message, error); }

    // ========================================================================
    // Plugin Registration & Lifecycle
    // ========================================================================

    /** Register a plugin definition programmatically */
    register(definition: PluginDefinition, createInstance: (definition: PluginDefinition, config: Record<string, any>) => PluginInstance): void {
        if (this.plugins.has(definition.id)) {
            this.logger.warn(`Plugin ${definition.id} is already registered`);
            return;
        }

        // Validate dependencies
        for (const dep of definition.dependencies ?? []) {
            if (!this.plugins.has(dep)) {
                this.logger.warn(`Plugin ${definition.id} depends on ${dep} which is not registered`);
            }
        }

        const config = { ...definition.defaultConfig, ...getStoredConfig(definition.id) };
        const instance = createInstance(definition, config);

        const state: PluginState = {
            instance,
            definition,
            config,
            active: definition.enabled !== false,
            loadOrder: this.loadOrderCounter++,
        };

        this.plugins.set(definition.id, state);

        // Register feature flags
        for (const flag of definition.features ?? []) {
            this.features.register({
                key: flag,
                name: flag,
                description: `Feature from ${definition.name}`,
                defaultValue: true,
            });
        }
        if (definition.extensions?.featureFlags) {
            for (const flag of definition.extensions.featureFlags) {
                this.features.register(flag);
            }
        }

        this.logger.info(`Plugin registered: ${definition.name} (${definition.id})`);

        // Auto-activate if enabled
        if (state.active) {
            this.activate(definition.id);
        }
    }

    /** Load a plugin from a module (supports dynamic import) */
    async load(moduleSpecifier: string): Promise<void> {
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

            this.register(definition, createInstance);

        } catch (error) {
            this.logger.error(`Failed to load plugin from ${moduleSpecifier}:`, error as Error);
            throw error;
        }
    }

    /** Handle HMR update for a plugin */
    handleHmrUpdate(pluginId: string, newDefinition: PluginDefinition): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.logger.warn(`HMR update for unknown plugin: ${pluginId}`);
            return;
        }

        this.logger.info(`HMR update for plugin: ${pluginId}`);

        // Deactivate old version
        this.deactivate(pluginId);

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
                this.logger.error(`Error in onHotUpdate for ${pluginId}:`, error as Error);
            }
        }

        // Reactivate
        if (state.active) {
            this.activate(pluginId);
        }
    }

    /** Activate a plugin */
    activate(pluginId: string): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.logger.error(`Plugin ${pluginId} not found`);
            return;
        }

        if (state.active) {
            this.logger.warn(`Plugin ${pluginId} is already active`);
            return;
        }

        try {
            const api = createPluginApi(pluginId, this);
            state.instance.activate(api);

            // Initialize if async
            if (state.instance.initialize) {
                const initResult = state.instance.initialize(api);
                if (initResult instanceof Promise) {
                    initResult.catch(err => this.logger.error(`Async init failed for ${pluginId}:`, err));
                }
            }

            state.active = true;
            this.logger.info(`Plugin activated: ${state.definition.name}`);

            // Emit event
            this.events.emit('plugin:activated', { pluginId, definition: state.definition });
        } catch (error) {
            this.logger.error(`Failed to activate plugin ${pluginId}:`, error as Error);
        }
    }

    /** Deactivate a plugin */
    deactivate(pluginId: string): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.logger.error(`Plugin ${pluginId} not found`);
            return;
        }

        if (!state.active) return;

        try {
            state.instance.deactivate();
            state.active = false;
            this.logger.info(`Plugin deactivated: ${state.definition.name}`);

            // Emit event
            this.events.emit('plugin:deactivated', { pluginId, definition: state.definition });
        } catch (error) {
            this.logger.error(`Failed to deactivate plugin ${pluginId}:`, error as Error);
        }
    }

    /** Enable/disable a plugin */
    setEnabled(pluginId: string, enabled: boolean): void {
        const state = this.plugins.get(pluginId);
        if (!state) {
            this.logger.error(`Plugin ${pluginId} not found`);
            return;
        }

        if (enabled && !state.active) {
            this.activate(pluginId);
        } else if (!enabled && state.active) {
            this.deactivate(pluginId);
        }

        // Persist
        setStoredConfig(pluginId, { ...state.config, enabled });
    }

    /** Get plugin state */
    get(pluginId: string): PluginState | undefined {
        return this.plugins.get(pluginId);
    }

    /** Get all plugins */
    getAll(): PluginState[] {
        return Array.from(this.plugins.values()).sort((a, b) => a.loadOrder - b.loadOrder);
    }

    /** Get active plugins */
    getActive(): PluginState[] {
        return this.getAll().filter(p => p.active);
    }

    /** Create a PluginApi for a specific plugin */
    createPluginApi(pluginId: string): PluginApi {
        return createPluginApi(pluginId, this);
    }

    // ========================================================================
    // Feature Flags (delegate to FeatureFlagManager)
    // ========================================================================
    registerFeatureFlag(flag: FeatureFlagDefinition): void { this.features.register(flag); }
    isFeatureEnabled(key: string): boolean { return this.features.isEnabled(key); }
    setFeatureEnabled(key: string, enabled: boolean): void { this.features.setEnabled(key, enabled); }
    getAllFeatureFlags(): Map<string, { definition: FeatureFlagDefinition; enabled: boolean }> { return this.features.getAll(); }
    onFeatureFlagChange(key: string, handler: (enabled: boolean) => void): () => void { return this.features.onChange(key, handler); }

    // ========================================================================
    // Events (delegate to EventBus)
    // ========================================================================
    on(event: string, handler: (data: any) => void | Promise<void>, priority: number = 0): () => void {
        return this.events.on(event, handler, priority, 'core');
    }
    async emit(event: string, data?: any): Promise<void> {
        await this.events.emit(event, data);
    }
    once(event: string, handler: (data: any) => void | Promise<void>): () => void {
        return this.events.once(event, handler, 'core');
    }

    // ========================================================================
    // Routes (delegate to RouteRegistry)
    // ========================================================================
    registerRoute(path: string, component: React.ComponentType<any>, meta?: RouteRegistration['meta'], pluginId: string = 'core'): void {
        this.routes.register(path, component, meta, pluginId);
    }
    unregisterRoute(path: string): void { this.routes.unregister(path); }
    getRoute(path: string): RouteEntry | undefined { return this.routes.get(path); }
    getAllRoutes(): RouteEntry[] { return this.routes.getAll(); }

    // ========================================================================
    // UI Components (delegate to UiComponentRegistry)
    // ========================================================================
    registerUiComponent(name: string, component: React.ComponentType<any>, seamId?: string, priority: number = 0, pluginId: string = 'core'): void {
        this.ui.register(name, component, seamId, priority, pluginId);
    }
    unregisterUiComponent(name: string, pluginId: string = 'core', seamId?: string): void {
        this.ui.unregister(name, pluginId, seamId);
    }
    getUiComponent(name: string, pluginId?: string): React.ComponentType<any> | undefined {
        return this.ui.get(name, pluginId);
    }
    getUiComponentsForSeam(seamId: string): UiComponentEntry[] {
        return this.ui.getForSeam(seamId);
    }

    // ========================================================================
    // Configuration
    // ========================================================================
    getConfig(key: string): any { return this.config.get(key); }
    setConfig(key: string, value: any): void {
        const oldValue = this.config.get(key);
        this.config.set(key, value);
        const listeners = this.configListeners.get(key);
        if (listeners) {
            for (const listener of listeners) {
                try { listener(value); } catch (error) { this.logger.error(`Error in config listener for ${key}:`, error as Error); }
            }
        }
    }
    getAllConfig(): Record<string, any> { return Object.fromEntries(this.config); }
    getAllConfigKeys(): string[] { return Array.from(this.config.keys()); }
    deleteConfig(key: string): void { this.config.delete(key); }
    resetConfig(): void { this.config.clear(); }
    onConfigChange(key: string, handler: (value: any) => void): () => void {
        if (!this.configListeners.has(key)) { this.configListeners.set(key, new Set()); }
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
                for (const strategy of extensions.strategies ?? []) { api.strategies.register(strategy); }
                for (const profile of extensions.profiles ?? []) { api.profiles.registerProfile(profile); }
                for (const policy of extensions.policies ?? []) { api.profiles.registerPolicy(policy); }
                for (const experiment of extensions.experiments ?? []) { api.profiles.registerExperiment(experiment); }
                for (const metaphor of extensions.metaphors ?? []) { api.metaphors.registerUnifiedMetaphor(metaphor); }
                for (const metaphor of extensions.coreMetaphors ?? []) { api.metaphors.registerMetaphor(metaphor); }
                for (const comp of extensions.uiComponents ?? []) { api.ui.registerComponent(comp.name, comp.component, comp.seamId, comp.priority); }
                for (const route of extensions.routes ?? []) { api.routes.registerRoute(route.path, route.component, route.meta); }
                for (const handler of extensions.eventHandlers ?? []) { api.events.on(handler.event, handler.handler, handler.priority); }
                for (const flag of extensions.featureFlags ?? []) { api.features.registerFlag(flag); }
            },

            deactivate() {
                // Note: Full cleanup would require tracking registrations per plugin
            },

            updateConfig(newConfig: Record<string, any>) {
                Object.assign(this.config, newConfig);
            },
        };
    }
}