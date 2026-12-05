/**
 * Plugin System - API Factories
 * 
 * Factory functions to create plugin-scoped API surfaces.
 */

import type {
    StrategyRegistryApi,
    ProfileRegistryApi,
    MetaphorRegistryApi,
    CommandRegistryApi,
    UiExtensionApi,
    RouteRegistryApi,
    EventApi,
    FeatureFlagApi,
    ConfigApi,
    PluginLogger,
    PluginStorage,
    FeatureFlagDefinition,
    RouteRegistration,
    EventHandlerRegistration,
    UiComponentRegistration,
} from './PluginTypes.js';
import type { PluginApi } from './PluginTypes.js';
import type { PluginManagerInterface } from './PluginManagerInterface.js';
import { createPluginStorage } from './PluginStorage.js';
import { Logger } from './logging.js';

// ============================================================================
// API Factory
// ============================================================================

/** Create a complete PluginApi for a specific plugin */
export function createPluginApi(
    pluginId: string,
    pluginManager: PluginManagerInterface
): PluginApi {
    return {
        strategies: createStrategyApi(pluginId, pluginManager),
        profiles: createProfileApi(pluginId, pluginManager),
        metaphors: createMetaphorApi(pluginId, pluginManager),
        commands: createCommandApi(pluginId, pluginManager),
        ui: createUiApi(pluginId, pluginManager),
        routes: createRouteApi(pluginId, pluginManager),
        events: createEventApi(pluginId, pluginManager),
        features: createFeatureFlagApi(pluginId, pluginManager),
        config: createConfigApi(pluginId, pluginManager),
        logger: createLogger(pluginId),
        storage: createPluginStorage(pluginId),
    };
}

// ============================================================================
// Individual API Factories
// ============================================================================

function createStrategyApi(pluginId: string, manager: PluginManagerInterface): StrategyRegistryApi {
    return {
        register: (strategy) => {
            const strategyRegistry = manager.getStrategyRegistry();
            if (!strategyRegistry) {
                manager.warn('Strategy registry not initialized');
                return;
            }
            const prefixed = { ...strategy, name: `${pluginId}:${strategy.name}` };
            strategyRegistry.registry.register(prefixed);
            manager.info(`Strategy registered: ${prefixed.name}`);
        },
        unregister: (strategyId) => {
            const strategyRegistry = manager.getStrategyRegistry();
            if (!strategyRegistry) return;
            strategyRegistry.registry.unregister(`${pluginId}:${strategyId}`);
        },
        get: (seamId, strategyId) => {
            const strategyRegistry = manager.getStrategyRegistry();
            if (!strategyRegistry) return undefined;
            return strategyRegistry.registry.get(`${pluginId}:${strategyId}`);
        },
        getAllForSeam: (seamId) => {
            const strategyRegistry = manager.getStrategyRegistry();
            if (!strategyRegistry) return [];
            return strategyRegistry.registry.getAll().filter(s => s.seam.id === seamId);
        },
    };
}

function createProfileApi(pluginId: string, manager: PluginManagerInterface): ProfileRegistryApi {
    return {
        registerProfile: (profile) => {
            const profileRegistry = manager.getProfileRegistry();
            if (!profileRegistry) {
                manager.warn('Profile registry not initialized');
                return;
            }
            profileRegistry.profiles.set(profile.id, profile);
        },
        unregisterProfile: (profileId) => {
            const profileRegistry = manager.getProfileRegistry();
            if (!profileRegistry) return;
            profileRegistry.profiles.delete(profileId);
        },
        registerPolicy: (policy) => {
            const profileRegistry = manager.getProfileRegistry();
            if (!profileRegistry) return;
            profileRegistry.policies.set(policy.id, policy);
        },
        unregisterPolicy: (policyId) => {
            const profileRegistry = manager.getProfileRegistry();
            if (!profileRegistry) return;
            profileRegistry.policies.delete(policyId);
        },
        registerExperiment: (experiment) => {
            const profileRegistry = manager.getProfileRegistry();
            if (!profileRegistry) return;
            profileRegistry.experiments.set(experiment.id, experiment);
        },
        unregisterExperiment: (experimentId) => {
            const profileRegistry = manager.getProfileRegistry();
            if (!profileRegistry) return;
            profileRegistry.experiments.delete(experimentId);
        },
    };
}

function createMetaphorApi(pluginId: string, manager: PluginManagerInterface): MetaphorRegistryApi {
    return {
        registerMetaphor: (metaphor) => {
            const metaphorRegistry = manager.getMetaphorRegistry();
            if (!metaphorRegistry) {
                manager.warn('Metaphor registry not initialized');
                return;
            }
            metaphorRegistry.registerMetaphor(metaphor);
        },
        registerUnifiedMetaphor: (metaphor) => {
            const metaphorRegistry = manager.getMetaphorRegistry();
            if (!metaphorRegistry) {
                manager.warn('Metaphor registry not initialized');
                return;
            }
            metaphorRegistry.registerMetaphor(metaphor as any);
        },
        unregisterMetaphor: (metaphorId) => {
            const metaphorRegistry = manager.getMetaphorRegistry();
            if (!metaphorRegistry) return;
            metaphorRegistry.unregisterMetaphor(metaphorId);
        },
        getMetaphor: (metaphorId) => {
            const metaphorRegistry = manager.getMetaphorRegistry();
            if (!metaphorRegistry) return undefined;
            return metaphorRegistry.getMetaphor(metaphorId);
        },
    };
}

function createCommandApi(pluginId: string, manager: PluginManagerInterface): CommandRegistryApi {
    return {
        register: (command) => {
            manager.info(`Command registered by plugin: ${pluginId}:${command.name}`);
        },
        unregister: (commandId) => {
            manager.info(`Command unregistered by plugin: ${pluginId}:${commandId}`);
        },
    };
}

function createUiApi(pluginId: string, manager: PluginManagerInterface): UiExtensionApi {
    return {
        registerComponent: (name, component, seamId, priority) => {
            manager.registerUiComponent(name, component, seamId, priority, pluginId);
        },
        unregisterComponent: (name) => {
            manager.unregisterUiComponent(name, pluginId);
        },
        getComponent: (name) => {
            return manager.getUiComponent(name, pluginId);
        },
    };
}

function createRouteApi(pluginId: string, manager: PluginManagerInterface): RouteRegistryApi {
    return {
        registerRoute: (path, component, meta) => {
            manager.registerRoute(path, component, meta, pluginId);
        },
        unregisterRoute: (path) => {
            manager.unregisterRoute(path);
        },
    };
}

function createEventApi(pluginId: string, manager: PluginManagerInterface): EventApi {
    return {
        on: (event, handler, priority = 0) => {
            return manager.on(event, handler, priority);
        },
        emit: (event, data) => {
            return manager.emit(event, data);
        },
        once: (event, handler) => {
            return manager.once(event, handler);
        },
    };
}

function createFeatureFlagApi(pluginId: string, manager: PluginManagerInterface): FeatureFlagApi {
    const prefix = `${pluginId}:`;
    return {
        registerFlag: (flag) => {
            manager.registerFeatureFlag({ ...flag, key: prefix + flag.key });
        },
        isEnabled: (key) => {
            return manager.isFeatureEnabled(prefix + key);
        },
        setEnabled: (key, enabled) => {
            manager.setFeatureEnabled(prefix + key, enabled);
        },
        getAllFlags: () => {
            const result = new Map();
            for (const [key, value] of manager.getAllFeatureFlags()) {
                if (key.startsWith(prefix)) {
                    result.set(key.slice(prefix.length), value);
                }
            }
            return result;
        },
        onFlagChange: (key, handler) => {
            return manager.onFeatureFlagChange(prefix + key, handler);
        },
    };
}

function createConfigApi(pluginId: string, manager: PluginManagerInterface): ConfigApi {
    const prefix = `${pluginId}:`;
    return {
        get: (key) => manager.getConfig(prefix + key),
        set: (key, value) => manager.setConfig(prefix + key, value),
        getAll: () => {
            const result: Record<string, any> = {};
            for (const [key, value] of Object.entries(manager.getAllConfig())) {
                if (key.startsWith(prefix)) {
                    result[key.slice(prefix.length)] = value;
                }
            }
            return result;
        },
        reset: () => {
            for (const key of manager.getAllConfigKeys()) {
                if (key.startsWith(prefix)) {
                    manager.deleteConfig(key);
                }
            }
        },
        onChange: (key, handler) => {
            return manager.onConfigChange(prefix + key, handler);
        },
    };
}

function createLogger(pluginId: string): PluginLogger {
    const logger = Logger.create(pluginId);
    return {
        debug: (msg, ...args) => logger.debug(msg, ...args),
        info: (msg, ...args) => logger.info(msg, ...args),
        warn: (msg, ...args) => logger.warn(msg, ...args),
        error: (msg, ...args) => logger.error(msg, ...args),
    };
}