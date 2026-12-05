import { Logger } from '../logging.js';
import { getStoredFeatureFlag, setStoredFeatureFlag } from '../PluginStorage.js';

interface FeatureFlagState {
    definition: FeatureFlagDefinition;
    enabled: boolean;
    listeners: Set<(enabled: boolean) => void>;
}

export interface FeatureFlagDefinition {
    key: string;
    name: string;
    description: string;
    defaultValue: boolean;
}

/**
 * Feature flag manager - handles flag registration, state, persistence, and change listeners.
 */
export class FeatureFlagManager {
    private featureFlags = new Map<string, FeatureFlagState>();
    private readonly logger = Logger.create('FeatureFlagManager');

    /** Register a feature flag */
    register(flag: FeatureFlagDefinition): void {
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

    /** Check if a feature flag is enabled */
    isEnabled(key: string): boolean {
        return this.featureFlags.get(key)?.enabled ?? false;
    }

    /** Set a feature flag's enabled state */
    setEnabled(key: string, enabled: boolean): void {
        const flag = this.featureFlags.get(key);
        if (!flag) {
            this.logger.warn(`Feature flag ${key} not registered`);
            return;
        }

        if (flag.enabled === enabled) return;

        flag.enabled = enabled;
        setStoredFeatureFlag(key, enabled);

        for (const listener of flag.listeners) {
            try {
                listener(enabled);
            } catch (error) {
                this.logger.error(`Error in feature flag listener for ${key}:`, error as Error);
            }
        }
    }

    /** Get all feature flags with their current state */
    getAll(): Map<string, { definition: FeatureFlagDefinition; enabled: boolean }> {
        const result = new Map();
        for (const [key, state] of this.featureFlags) {
            result.set(key, { definition: state.definition, enabled: state.enabled });
        }
        return result;
    }

    /** Subscribe to feature flag changes */
    onChange(key: string, handler: (enabled: boolean) => void): () => void {
        const flag = this.featureFlags.get(key);
        if (!flag) {
            this.logger.warn(`Feature flag ${key} not registered`);
            return () => {};
        }

        flag.listeners.add(handler);
        return () => flag.listeners.delete(handler);
    }

    /** Get a feature flag's definition */
    getDefinition(key: string): FeatureFlagDefinition | undefined {
        return this.featureFlags.get(key)?.definition;
    }

    /** Check if a feature flag is registered */
    has(key: string): boolean {
        return this.featureFlags.has(key);
    }
}