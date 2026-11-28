/**
 * UI Plugin System - Built-in Plugins & Migration
 * 
 * Built-in plugin registry and legacy migration utilities.
 */

import type { UiPluginDefinition } from './PluginSystemTypes.js';
import { getPluginManager } from '@notention/core';

// ============================================================================
// Built-in Plugin Registry
// ============================================================================

/** Built-in plugin definitions for easy discovery */
export const BUILTIN_PLUGINS: UiPluginDefinition[] = [
    // Example plugins are defined in plugins/ directory
];

/** Get all built-in plugin definitions */
export function getBuiltinPlugins(): UiPluginDefinition[] {
    return [...BUILTIN_PLUGINS];
}

/** Register a built-in plugin by ID */
export async function registerBuiltinPlugin(pluginId: string): Promise<void> {
    const plugin = BUILTIN_PLUGINS.find(p => p.id === pluginId);
    if (!plugin) {
        throw new Error(`Built-in plugin not found: ${pluginId}`);
    }
    
    const pluginManager = getPluginManager();
    const { loadPluginDefinition } = await import('./PluginSystemProvider.js');
    await loadPluginDefinition(pluginManager, plugin);
}

// ============================================================================
// Migration from Legacy PluginSystem
// ============================================================================

/** Migrate a legacy BasePlugin to the new system */
export function migrateLegacyPlugin(legacyPlugin: any): UiPluginDefinition {
    // This would convert the old PluginSystem.BasePlugin to new format
    // For now, return a basic definition
    return {
        id: legacyPlugin.manifest.id,
        name: legacyPlugin.manifest.name,
        version: legacyPlugin.manifest.version,
        description: legacyPlugin.manifest.description,
        author: legacyPlugin.manifest.author,
        license: legacyPlugin.manifest.license,
        enabled: legacyPlugin.manifest.enabled,
        ui: {},
        extensions: {},
    };
}