import type React from 'react';
import { Logger } from '../logging.js';

export interface UiComponentEntry {
    name: string;
    component: React.ComponentType<any>;
    seamId?: string;
    priority: number;
    pluginId: string;
}

export interface UiComponentRegistration {
    name: string;
    component: React.ComponentType<any>;
    seamId?: string;
    priority?: number;
}

/**
 * UI Component registry - handles component registration, seam injection, and priority-based lookup.
 */
export class UiComponentRegistry {
    private uiComponents = new Map<string, UiComponentEntry>();
    private readonly logger = Logger.create('UiComponentRegistry');

    /** Register a UI component */
    register(name: string, component: React.ComponentType<any>, seamId?: string, priority: number = 0, pluginId: string = 'core'): void {
        let key: string;
        if (seamId) {
            let counter = 0;
            do {
                key = `${pluginId}:${name}:${seamId}:${counter++}`;
            } while (this.uiComponents.has(key));
        } else {
            key = `${pluginId}:${name}`;
            if (this.uiComponents.has(key)) {
                this.logger.warn(`UI component ${key} already registered`);
                return;
            }
        }

        this.uiComponents.set(key, { name, component, ...(seamId !== undefined ? { seamId } : {}), priority, pluginId });
        this.logger.info(`UI component registered: ${key}`);
    }

    /** Unregister a UI component */
    unregister(name: string, pluginId: string = 'core', seamId?: string): void {
        if (seamId) {
            const prefix = `${pluginId}:${name}:${seamId}:`;
            for (const key of this.uiComponents.keys()) {
                if (key.startsWith(prefix)) {
                    this.uiComponents.delete(key);
                }
            }
        } else {
            this.uiComponents.delete(`${pluginId}:${name}`);
        }
    }

    /** Get a UI component by name (highest priority if multiple) */
    get(name: string, pluginId?: string): React.ComponentType<any> | undefined {
        if (pluginId) {
            return this.uiComponents.get(`${pluginId}:${name}`)?.component;
        }

        let best: UiComponentEntry | undefined;
        for (const entry of this.uiComponents.values()) {
            if (entry.name === name) {
                if (!best || entry.priority > best.priority) {
                    best = entry;
                }
            }
        }
        return best?.component;
    }

    /** Get all UI components registered for a seam */
    getForSeam(seamId: string): UiComponentEntry[] {
        return Array.from(this.uiComponents.values())
            .filter(e => e.seamId === seamId)
            .sort((a, b) => b.priority - a.priority);
    }

    /** Get all registered UI components */
    getAll(): UiComponentEntry[] {
        return Array.from(this.uiComponents.values());
    }

    /** Check if a component is registered */
    has(name: string, pluginId?: string): boolean {
        if (pluginId) {
            return this.uiComponents.has(`${pluginId}:${name}`);
        }
        for (const entry of this.uiComponents.values()) {
            if (entry.name === name) return true;
        }
        return false;
    }

    /** Clear all components */
    clear(): void {
        this.uiComponents.clear();
    }
}