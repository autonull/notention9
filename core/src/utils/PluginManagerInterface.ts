import type React from 'react';
import type {
    PluginDefinition,
    PluginInstance,
    PluginApi,
    FeatureFlagDefinition,
    RouteEntry,
    UiComponentEntry,
    RouteRegistration,
} from './PluginTypes.js';

/**
 * Interface for the Plugin Manager that creates plugin APIs.
 * Both PluginManager (facade) and PluginRegistry (implementation) implement this.
 */
export interface PluginManagerInterface {
    // Core registries
    getStrategyRegistry(): ReturnType<typeof import('./Registry.js').createInstanceRegistry<any>> | null;
    getProfileRegistry(): any;
    getMetaphorRegistry(): any;

    // Logging
    info(message: string, ...args: any[]): void;
    warn(message: string, ...args: any[]): void;
    error(message: string, error?: Error): void;

    // Feature flags
    isFeatureEnabled(key: string): boolean;
    setFeatureEnabled(key: string, enabled: boolean): void;
    getAllFeatureFlags(): Map<string, { definition: FeatureFlagDefinition; enabled: boolean }>;
    onFeatureFlagChange(key: string, handler: (enabled: boolean) => void): () => void;
    registerFeatureFlag(flag: FeatureFlagDefinition): void;

    // Events
    on(event: string, handler: (data: any) => void | Promise<void>, priority: number): () => void;
    emit(event: string, data?: any): Promise<void>;
    once(event: string, handler: (data: any) => void | Promise<void>): () => void;

    // Routes
    registerRoute(path: string, component: React.ComponentType<any>, meta?: RouteRegistration['meta'], pluginId?: string): void;
    unregisterRoute(path: string): void;
    getRoute(path: string): RouteEntry | undefined;
    getAllRoutes(): RouteEntry[];

    // UI Components
    registerUiComponent(name: string, component: React.ComponentType<any>, seamId?: string, priority?: number, pluginId?: string): void;
    unregisterUiComponent(name: string, pluginId?: string, seamId?: string): void;
    getUiComponent(name: string, pluginId?: string): React.ComponentType<any> | undefined;
    getUiComponentsForSeam(seamId: string): UiComponentEntry[];

    // Configuration
    getConfig(key: string): any;
    setConfig(key: string, value: any): void;
    getAllConfig(): Record<string, any>;
    getAllConfigKeys(): string[];
    deleteConfig(key: string): void;
    resetConfig(): void;
    onConfigChange(key: string, handler: (value: any) => void): () => void;
}