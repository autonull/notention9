/**
 * UI Plugin System - Type Definitions
 * 
 * All TypeScript types and interfaces for the UI plugin system.
 */

import React from 'react';
import type { 
    PluginDefinition, 
    PluginApi, 
    PluginInstance, 
    FeatureFlagDefinition, 
    UnifiedMetaphor,
    StrategyRegistrable,
    StrategyProfile,
    ProfilePolicy,
    StrategyExperiment,
    CommandRegistrable,
    UIMetaphor,
    RouteRegistration,
    EventHandlerRegistration,
    UiComponentRegistration,
    Note,
} from '@notention/core';
export type { 
    PluginDefinition, 
    PluginApi, 
    PluginInstance, 
    FeatureFlagDefinition, 
    UnifiedMetaphor,
    StrategyRegistrable,
    StrategyProfile,
    ProfilePolicy,
    StrategyExperiment,
    CommandRegistrable,
    UIMetaphor,
    RouteRegistration,
    EventHandlerRegistration,
    UiComponentRegistration,
} from '@notention/core';

// ============================================================================
// UI Extension Types
// ============================================================================

/** Toolbar button configuration */
export interface ToolbarButtonConfig {
    id: string;
    label: string;
    icon?: React.ReactNode;
    action: () => void;
    tooltip?: string;
    position?: 'left' | 'right' | 'center';
}

/** Sidebar widget configuration */
export interface SidebarWidgetConfig {
    id: string;
    title: string;
    component: React.ComponentType<unknown>;
    position?: number;
}

/** Settings panel configuration */
export interface SettingsPanelConfig {
    id: string;
    title: string;
    component: React.ComponentType<unknown>;
    tab?: string;
}

/** Metaphor view props - matches MetaphorViewPlugin's MetaphorViewProps */
export interface MetaphorViewProps {
    note: Note;
    metaphor?: UnifiedMetaphor;
}

/** UI-specific plugin manifest extensions */
export interface UiPluginManifest {
    /** React components to register */
    components?: Record<string, React.ComponentType<unknown>>;
    /** Metaphor views to register */
    metaphorViews?: Record<string, React.ComponentType<MetaphorViewProps>>;
    /** Toolbar buttons */
    toolbarButtons?: ToolbarButtonConfig[];
    /** Sidebar widgets */
    sidebarWidgets?: SidebarWidgetConfig[];
    /** Settings panels */
    settingsPanels?: SettingsPanelConfig[];
}

/** Complete UI plugin definition - merges core PluginDefinition with UI manifest */
export type UiPluginDefinition = PluginDefinition & {
    ui?: UiPluginManifest;
};

/** Plugin context value */
export interface PluginContextValue {
    pluginManager: import('@notention/core').PluginManager;
    isReady: boolean;
    loadPlugin: (specifier: string) => Promise<void>;
    activatePlugin: (id: string) => void;
    deactivatePlugin: (id: string) => void;
    isPluginActive: (id: string) => boolean;
    getPlugin: (id: string) => PluginInstance | undefined;
    getAllPlugins: () => PluginInstance[];
    isFeatureEnabled: (key: string) => boolean;
    setFeatureEnabled: (key: string, enabled: boolean) => void;
    onFeatureFlagChange: (key: string, handler: (enabled: boolean) => void) => () => void;
    registerComponent: (name: string, component: React.ComponentType<unknown>, seamId?: string, priority?: number) => void;
    getComponent: (name: string) => React.ComponentType<unknown> | undefined;
    getComponentsForSeam: (seamId: string) => React.ComponentType<unknown>[];
    registerMetaphorView: (metaphorId: string, view: React.ComponentType<MetaphorViewProps>) => void;
    getMetaphorView: (metaphorId: string) => React.ComponentType<MetaphorViewProps> | undefined;
}