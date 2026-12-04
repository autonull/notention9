/**
 * Unified Plugin System - Main Entry Point
 * 
 * Dynamic plugin loading with HMR support, feature flags, and integration
 * with core registries (strategies, profiles, metaphors, commands, UI extensions).
 * 
 * @example
 * ```typescript
 * const pluginManager = getPluginManager();
 * 
 * // Load plugin from file/module
 * await pluginManager.loadPlugin('./my-plugin');
 * 
 * // Or register programmatically
 * pluginManager.registerPlugin(myPlugin);
 * 
 * // Feature flags
 * if (pluginManager.isFeatureEnabled('advanced-automation')) {
 *     // ...
 * }
 * ```
 */

// Re-export types
export type * from './PluginTypes.js';

// Re-export manager and API
export { PluginManager, getPluginManager, resetPluginManager, createPluginDefinition, createPluginFactory, createPluginApi } from './PluginManager.js';
export { createPluginStorage, getStoredConfig, setStoredConfig, getStoredFeatureFlag, setStoredFeatureFlag } from './PluginStorage.js';

// Re-export base plugin classes
export type { Plugin, AsyncPlugin, BasePlugin } from './BasePlugin.js';

// Runtime export to ensure .js file is generated
export const PLUGIN_SYSTEM_VERSION = '1.0.0';

// ============================================================================
// React Hook for Plugins (UI layer) - defined separately in ui/src/plugins
// ============================================================================

/** React hook to access plugin system in components */
// This would be in a separate UI-specific file
// export function usePluginSystem() { ... }

/** React hook to check feature flag */
// export function useFeatureFlag(key: string): boolean { ... }

/** React hook to get plugin component */
// export function usePluginComponent(name: string): React.ComponentType<any> | undefined { ... }