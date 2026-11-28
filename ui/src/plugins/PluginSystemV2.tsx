/**
 * UI Plugin System V2 - Main Entry Point
 * 
 * Bridges the core PluginSystem with React/UI layer.
 * Provides React hooks, HMR integration, and UI-specific extensions.
 * 
 * This replaces the legacy PluginSystem.ts with a more powerful system
 * that integrates with core registries (strategies, profiles, metaphors, commands).
 */

// Re-export types
export * from './PluginSystemTypes.js';

// Re-export provider
export { PluginProvider } from './PluginSystemProvider.js';

// Re-export hooks
export * from './PluginSystemHooks.js';

// Re-export builder
export { PluginBuilder, createPlugin } from './PluginBuilder.js';

// Re-export registry
export { BUILTIN_PLUGINS, getBuiltinPlugins, registerBuiltinPlugin, migrateLegacyPlugin } from './PluginRegistry.js';

// Re-export core plugin system
export { 
    getPluginManager, 
    resetPluginManager,
    createPluginDefinition,
    createPluginFactory,
    createPluginApi,
    type PluginDefinition,
    type PluginApi,
    type PluginManifest,
    type PluginExtensions,
    type FeatureFlagDefinition,
    type UiComponentRegistration,
    type RouteRegistration,
    type EventHandlerRegistration,
} from '@notention/core';