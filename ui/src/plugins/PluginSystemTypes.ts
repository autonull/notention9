/**
 * UI Plugin System - Type Definitions
 * 
 * All TypeScript types and interfaces for the UI plugin system.
 */

import React from 'react';
import type { PluginDefinition, PluginApi, PluginInstance, FeatureFlagDefinition, UnifiedMetaphor } from '@notention/core';
export type { PluginDefinition, PluginApi, PluginInstance, FeatureFlagDefinition, UnifiedMetaphor } from '@notention/core';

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
    component: React.ComponentType<any>;
    position?: number;
}

/** Settings panel configuration */
export interface SettingsPanelConfig {
    id: string;
    title: string;
    component: React.ComponentType<any>;
    tab?: string;
}

/** UI-specific plugin manifest extensions */
export interface UiPluginManifest {
    /** React components to register */
    components?: Record<string, React.ComponentType<any>>;
    /** Metaphor views to register */
    metaphorViews?: Record<string, React.ComponentType<{ note: any; metaphor?: any }>>;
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
    registerComponent: (name: string, component: React.ComponentType<any>, seamId?: string, priority?: number) => void;
    getComponent: (name: string) => React.ComponentType<any> | undefined;
    getComponentsForSeam: (seamId: string) => React.ComponentType<any>[];
    registerMetaphorView: (metaphorId: string, view: React.ComponentType<{ note: any; metaphor?: any }>) => void;
    getMetaphorView: (metaphorId: string) => React.ComponentType<{ note: any; metaphor?: any }> | undefined;
}