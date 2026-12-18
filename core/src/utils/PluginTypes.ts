/**
 * Plugin System - Type Definitions
 * 
 * All TypeScript types and interfaces for the plugin system.
 */

import { type StrategyRegistrable } from '../ui/strategy.js';
import { type UnifiedMetaphor } from '../skills/metaphor/UnifiedMetaphor.js';
import { type UIMetaphor } from '../types/metaphor.js';
import { type StrategyProfile, type ProfilePolicy, type StrategyExperiment } from '../ui/profileTypes.js';
import type { View, NoteMode, NotesSection, NoteTab, SettingsTab } from '../types/ui.js';
import type React from 'react';

// ============================================================================
// Manifest & Extensions
// ============================================================================

/** Plugin manifest with all extension points */
export interface PluginManifest {
    /** Unique plugin identifier */
    id: string;
    /** Human-readable name */
    name: string;
    /** Semantic version */
    version: string;
    /** Description */
    description: string;
    /** Author */
    author: string;
    /** License */
    license: string;
    /** Plugin dependencies (other plugin IDs) */
    dependencies?: string[];
    /** Whether plugin is enabled by default */
    enabled?: boolean;
    /** Feature flags this plugin provides */
    features?: string[];
    /** Minimum core version required */
    minCoreVersion?: string;
}

/** Extension points a plugin can contribute to */
export interface PluginExtensions {
    /** Strategy definitions for seams */
    strategies?: StrategyRegistrable[];
    /** Profile definitions */
    profiles?: StrategyProfile[];
    /** Policy definitions */
    policies?: ProfilePolicy[];
    /** Experiment definitions */
    experiments?: StrategyExperiment[];
    /** CLI commands */
    commands?: CommandRegistrable[];
    /** Unified metaphors with optional UI views */
    metaphors?: UnifiedMetaphor[];
    /** Core metaphors (without UI) */
    coreMetaphors?: UIMetaphor[];
    /** UI component registrations */
    uiComponents?: UiComponentRegistration[];
    /** Custom route handlers */
    routes?: RouteRegistration[];
    /** Event handlers */
    eventHandlers?: EventHandlerRegistration[];
    /** Feature flags this plugin controls */
    featureFlags?: FeatureFlagDefinition[];
}

/** UI component registration */
export interface UiComponentRegistration {
    /** Component name/key */
    name: string;
    /** React component */
    component: React.ComponentType<any>;
    /** Optional: seam this component satisfies */
    seamId?: string;
    /** Optional: priority for ordering */
    priority?: number;
}

/** Custom route registration */
export interface RouteRegistration {
    /** Route path pattern */
    path: string;
    /** Handler component */
    component: React.ComponentType<any>;
    /** Route metadata */
    meta?: {
        title?: string;
        requiresAuth?: boolean;
        roles?: string[];
    };
}

/** Event handler registration */
export interface EventHandlerRegistration {
    /** Event name */
    event: string;
    /** Handler function */
    handler: (data: any) => void | Promise<void>;
    /** Priority (lower runs first) */
    priority?: number;
}

/** Feature flag definition */
export interface FeatureFlagDefinition {
    /** Flag key */
    key: string;
    /** Human-readable name */
    name: string;
    /** Description */
    description: string;
    /** Default value */
    defaultValue: boolean;
    /** Whether flag requires restart */
    requiresRestart?: boolean;
}

/** Plugin configuration schema */
export interface PluginConfigSchema {
    [key: string]: {
        type: 'boolean' | 'string' | 'number' | 'enum' | 'object' | 'array';
        description?: string;
        required?: boolean;
        default?: any;
        options?: string[]; // for enum
    };
}

/** Complete plugin definition */
export interface PluginDefinition extends PluginManifest {
    /** Extension contributions */
    extensions?: PluginExtensions;
    /** Configuration schema */
    configSchema?: PluginConfigSchema;
    /** Default configuration */
    defaultConfig?: Record<string, any>;
}

/** Plugin instance with lifecycle */
export interface PluginInstance {
    readonly definition: PluginDefinition;
    readonly config: Record<string, any>;
    /** Initialize plugin (async setup) */
    initialize?(api: PluginApi): Promise<void> | void;
    /** Activate plugin (register extensions) */
    activate(api: PluginApi): void;
    /** Deactivate plugin (cleanup) */
    deactivate(): void;
    /** Update configuration */
    updateConfig(config: Record<string, any>): void;
    /** Handle HMR update */
    onHotUpdate?(newDefinition: PluginDefinition): void;
}

// ============================================================================
// Plugin API
// ============================================================================

/** API provided to plugins during activation */
export interface PluginApi {
    // Core registries
    strategies: StrategyRegistryApi;
    profiles: ProfileRegistryApi;
    metaphors: MetaphorRegistryApi;
    commands: CommandRegistryApi;
    
    // UI extensions
    ui: UiExtensionApi;
    
    // Routing
    routes: RouteRegistryApi;
    
    // Events
    events: EventApi;
    
    // Feature flags
    features: FeatureFlagApi;
    
    // Configuration
    config: ConfigApi;
    
    // Utilities
    logger: PluginLogger;
    storage: PluginStorage;
}

/** Strategy registry API for plugins */
export interface StrategyRegistryApi {
    register(strategy: StrategyRegistrable): void;
    unregister(strategyId: string): void;
    get(seamId: string, strategyId: string): StrategyRegistrable | undefined;
    getAllForSeam(seamId: string): StrategyRegistrable[];
}

/** Profile registry API for plugins */
export interface ProfileRegistryApi {
    registerProfile(profile: StrategyProfile): void;
    unregisterProfile(profileId: string): void;
    registerPolicy(policy: ProfilePolicy): void;
    unregisterPolicy(policyId: string): void;
    registerExperiment(experiment: StrategyExperiment): void;
    unregisterExperiment(experimentId: string): void;
}

/** Metaphor registry API for plugins */
export interface MetaphorRegistryApi {
    registerMetaphor(metaphor: UIMetaphor): void;
    registerUnifiedMetaphor(metaphor: UnifiedMetaphor): void;
    unregisterMetaphor(metaphorId: string): void;
    getMetaphor(metaphorId: string): UIMetaphor | undefined;
}

/** Command registry API for plugins */
export interface CommandRegistryApi {
    register(command: CommandRegistrable): void;
    unregister(commandId: string): void;
}

/** UI extension API for plugins */
export interface UiExtensionApi {
    registerComponent(name: string, component: React.ComponentType<any>, seamId?: string, priority?: number): void;
    unregisterComponent(name: string): void;
    getComponent(name: string): React.ComponentType<any> | undefined;
}

/** Route registry API for plugins */
export interface RouteRegistryApi {
    registerRoute(path: string, component: React.ComponentType<any>, meta?: RouteRegistration['meta']): void;
    unregisterRoute(path: string): void;
}

/** Event API for plugins */
export interface EventApi {
    on(event: string, handler: (data: any) => void | Promise<void>, priority?: number): () => void;
    emit(event: string, data?: any): Promise<void>;
    once(event: string, handler: (data: any) => void | Promise<void>): () => void;
}

/** Feature flag API for plugins */
export interface FeatureFlagApi {
    registerFlag(flag: FeatureFlagDefinition): void;
    isEnabled(key: string): boolean;
    setEnabled(key: string, enabled: boolean): void;
    getAllFlags(): Map<string, { definition: FeatureFlagDefinition; enabled: boolean }>;
    onFlagChange(key: string, handler: (enabled: boolean) => void): () => void;
}

/** Configuration API for plugins */
export interface ConfigApi {
    get<K extends string>(key: K): any;
    set<K extends string>(key: K, value: any): void;
    getAll(): Record<string, any>;
    reset(): void;
    onChange(key: string, handler: (value: any) => void): () => void;
}

/** Plugin logger */
export interface PluginLogger {
    debug(message: string, ...args: any[]): void;
    info(message: string, ...args: any[]): void;
    warn(message: string, ...args: any[]): void;
    error(message: string, ...args: any[]): void;
}

/** Plugin storage (persisted per plugin) */
export interface PluginStorage {
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T): void;
    delete(key: string): void;
    clear(): void;
    keys(): string[];
}

// Re-export CommandRegistrable from Registry
import type { CommandRegistrable } from './Registry.js';
export type { CommandRegistrable };

// ============================================================================
// Internal Types (for PluginManager implementation)
// ============================================================================

/** Internal plugin state */
export interface PluginState {
    instance: PluginInstance;
    definition: PluginDefinition;
    config: Record<string, any>;
    active: boolean;
    loadOrder: number;
}

/** Feature flag state */
export interface FeatureFlagState {
    definition: FeatureFlagDefinition;
    enabled: boolean;
    listeners: Set<(enabled: boolean) => void>;
}

/** Event listener with priority */
export interface EventListener {
    handler: (data: any) => void | Promise<void>;
    priority: number;
    pluginId: string;
}

/** Route registration */
export interface RouteEntry {
    path: string;
    component: React.ComponentType<any>;
    meta?: RouteRegistration['meta'];
    pluginId: string;
}

/** UI component registration */
export interface UiComponentEntry {
    name: string;
    component: React.ComponentType<any>;
    seamId?: string;
    priority: number;
    pluginId: string;
}