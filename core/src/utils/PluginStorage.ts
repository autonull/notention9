/**
 * Plugin System - Storage Utilities
 * 
 * LocalStorage-based persistence for plugin configuration and feature flags.
 */

const STORAGE_PREFIX = 'plugin:';

function getStorageKey(pluginId: string, key: string): string {
    return `${STORAGE_PREFIX}${pluginId}:${key}`;
}

function getFeatureKey(key: string): string {
    return `feature:${key}`;
}

/** Get stored configuration for a plugin */
export function getStoredConfig(pluginId: string): Record<string, any> {
    try {
        const stored = localStorage.getItem(getStorageKey(pluginId, 'config'));
        return stored ? JSON.parse(stored) : {};
    } catch {
        return {};
    }
}

/** Set stored configuration for a plugin */
export function setStoredConfig(pluginId: string, config: Record<string, any>): void {
    try {
        localStorage.setItem(getStorageKey(pluginId, 'config'), JSON.stringify(config));
    } catch (error) {
        console.warn(`[PluginManager] Failed to persist config for ${pluginId}:`, error);
    }
}

/** Get stored feature flag value */
export function getStoredFeatureFlag(key: string): boolean | undefined {
    try {
        const stored = localStorage.getItem(getFeatureKey(key));
        return stored ? JSON.parse(stored) : undefined;
    } catch {
        return undefined;
    }
}

/** Set stored feature flag value */
export function setStoredFeatureFlag(key: string, enabled: boolean): void {
    try {
        localStorage.setItem(getFeatureKey(key), JSON.stringify(enabled));
    } catch (error) {
        console.warn(`[PluginManager] Failed to persist feature flag ${key}:`, error);
    }
}

/** Create plugin-scoped storage interface */
export function createPluginStorage(pluginId: string): PluginStorage {
    const prefix = `plugin:${pluginId}:storage:`;
    return {
        get: <T>(key: string): T | undefined => {
            try {
                const stored = localStorage.getItem(prefix + key);
                return stored ? JSON.parse(stored) : undefined;
            } catch {
                return undefined;
            }
        },
        set: <T>(key: string, value: T): void => {
            try {
                localStorage.setItem(prefix + key, JSON.stringify(value));
            } catch (error) {
                console.warn(`[PluginStorage] Set failed for ${pluginId}:${key}`, error);
            }
        },
        delete: (key: string): void => {
            localStorage.removeItem(prefix + key);
        },
        clear: (): void => {
            const keysToDelete: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key?.startsWith(prefix)) keysToDelete.push(key);
            }
            for (const key of keysToDelete) localStorage.removeItem(key);
        },
        keys: (): string[] => {
            const result: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key?.startsWith(prefix)) {
                    result.push(key.slice(prefix.length));
                }
            }
            return result;
        },
    };
}

// Import PluginStorage type
import type { PluginStorage } from './PluginTypes.js';