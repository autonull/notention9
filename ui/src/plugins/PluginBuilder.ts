/**
 * UI Plugin System - Plugin Builder
 * 
 * Fluent builder for plugin definitions.
 */

import React from 'react';
import type { 
    UiPluginDefinition, 
    ToolbarButtonConfig, 
    SidebarWidgetConfig, 
    SettingsPanelConfig, 
    FeatureFlagDefinition,
    StrategyRegistrable,
    StrategyProfile,
    ProfilePolicy,
    StrategyExperiment,
    CommandRegistrable,
    UnifiedMetaphor,
    UIMetaphor,
    RouteRegistration,
    EventHandlerRegistration,
    UiComponentRegistration,
    MetaphorViewProps,
} from './PluginSystemTypes.js';
import type { PluginConfigSchema } from '@notention/core';

// ============================================================================
// Plugin Builder Helper
// ============================================================================

/** Fluent builder for plugin definitions */
export class PluginBuilder {
    private definition: Partial<UiPluginDefinition> = {
        enabled: true,
        features: [],
        extensions: {},
        ui: {},
        defaultConfig: {},
    };
    
    constructor(id: string, name: string, version: string, description: string, author: string, license: string) {
        this.definition.id = id;
        this.definition.name = name;
        this.definition.version = version;
        this.definition.description = description;
        this.definition.author = author;
        this.definition.license = license;
    }
    
    dependencies(...deps: string[]): this {
        this.definition.dependencies = deps;
        return this;
    }
    
    minCoreVersion(version: string): this {
        this.definition.minCoreVersion = version;
        return this;
    }
    
    feature(key: string): this {
        this.definition.features!.push(key);
        return this;
    }
    
    configSchema(schema: UiPluginDefinition['configSchema']): this {
        if (schema !== undefined) this.definition.configSchema = schema;
        return this;
    }
    
    defaultConfig(config: Record<string, unknown>): this {
        this.definition.defaultConfig = config;
        return this;
    }
    
    strategy(strategy: StrategyRegistrable): this {
        this.definition.extensions!.strategies = this.definition.extensions!.strategies ?? [];
        this.definition.extensions!.strategies.push(strategy);
        return this;
    }
    
    strategies(...strategies: StrategyRegistrable[]): this {
        this.definition.extensions!.strategies = this.definition.extensions!.strategies ?? [];
        this.definition.extensions!.strategies.push(...strategies);
        return this;
    }
    
    profile(profile: StrategyProfile): this {
        this.definition.extensions!.profiles = this.definition.extensions!.profiles ?? [];
        this.definition.extensions!.profiles.push(profile);
        return this;
    }
    
    policy(policy: ProfilePolicy): this {
        this.definition.extensions!.policies = this.definition.extensions!.policies ?? [];
        this.definition.extensions!.policies.push(policy);
        return this;
    }
    
    experiment(experiment: StrategyExperiment): this {
        this.definition.extensions!.experiments = this.definition.extensions!.experiments ?? [];
        this.definition.extensions!.experiments.push(experiment);
        return this;
    }
    
    command(command: CommandRegistrable): this {
        this.definition.extensions!.commands = this.definition.extensions!.commands ?? [];
        this.definition.extensions!.commands.push(command);
        return this;
    }
    
    metaphor(metaphor: UnifiedMetaphor): this {
        this.definition.extensions!.metaphors = this.definition.extensions!.metaphors ?? [];
        this.definition.extensions!.metaphors.push(metaphor);
        return this;
    }
    
    coreMetaphor(metaphor: UIMetaphor): this {
        this.definition.extensions!.coreMetaphors = this.definition.extensions!.coreMetaphors ?? [];
        this.definition.extensions!.coreMetaphors.push(metaphor);
        return this;
    }
    
    component(name: string, component: React.ComponentType<unknown>): this {
        this.definition.ui!.components = this.definition.ui!.components ?? {};
        this.definition.ui!.components[name] = component;
        return this;
    }
    
    metaphorView(metaphorId: string, view: React.ComponentType<MetaphorViewProps>): this {
        this.definition.ui!.metaphorViews = this.definition.ui!.metaphorViews ?? {};
        this.definition.ui!.metaphorViews[metaphorId] = view;
        return this;
    }
    
    toolbarButton(button: ToolbarButtonConfig): this {
        this.definition.ui!.toolbarButtons = this.definition.ui!.toolbarButtons ?? [];
        this.definition.ui!.toolbarButtons.push(button);
        return this;
    }
    
    sidebarWidget(widget: SidebarWidgetConfig): this {
        this.definition.ui!.sidebarWidgets = this.definition.ui!.sidebarWidgets ?? [];
        this.definition.ui!.sidebarWidgets.push(widget);
        return this;
    }
    
    settingsPanel(panel: SettingsPanelConfig): this {
        this.definition.ui!.settingsPanels = this.definition.ui!.settingsPanels ?? [];
        this.definition.ui!.settingsPanels.push(panel);
        return this;
    }
    
    eventHandler(event: string, handler: (data: unknown) => void | Promise<void>, priority = 0): this {
        this.definition.extensions!.eventHandlers = this.definition.extensions!.eventHandlers ?? [];
        this.definition.extensions!.eventHandlers.push({ event, handler, priority });
        return this;
    }
    
    featureFlag(flag: FeatureFlagDefinition): this {
        this.definition.extensions!.featureFlags = this.definition.extensions!.featureFlags ?? [];
        this.definition.extensions!.featureFlags.push(flag);
        return this;
    }
    
    route(path: string, component: React.ComponentType<unknown>, meta?: RouteRegistration['meta']): this {
        this.definition.extensions!.routes = this.definition.extensions!.routes ?? [];
        const route: RouteRegistration = meta ? { path, component, meta } : { path, component };
        this.definition.extensions!.routes.push(route);
        return this;
    }
    
    build(): UiPluginDefinition {
        return this.definition as UiPluginDefinition;
    }
}

/** Create a plugin builder */
export function createPlugin(id: string, name: string, version: string, description: string, author: string, license: string): PluginBuilder {
    return new PluginBuilder(id, name, version, description, author, license);
}