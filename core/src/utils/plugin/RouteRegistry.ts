import type React from 'react';
import { Logger } from '../logging.js';

export interface RouteEntry {
    path: string;
    component: React.ComponentType<any>;
    meta?: RouteRegistration['meta'];
    pluginId: string;
}

export interface RouteRegistration {
    path: string;
    component: React.ComponentType<any>;
    meta?: Record<string, any>;
}

/**
 * Route registry - handles route registration, lookup, and matching.
 */
export class RouteRegistry {
    private routes = new Map<string, RouteEntry>();
    private readonly logger = Logger.create('RouteRegistry');

    /** Register a route */
    register(path: string, component: React.ComponentType<any>, meta?: RouteRegistration['meta'], pluginId: string = 'core'): void {
        if (this.routes.has(path)) {
            this.logger.warn(`Route ${path} already registered`);
            return;
        }

        this.routes.set(path, { path, component, meta, pluginId });
        this.logger.info(`Route registered: ${path}`);
    }

    /** Unregister a route */
    unregister(path: string): void {
        this.routes.delete(path);
    }

    /** Get a route by path */
    get(path: string): RouteEntry | undefined {
        return this.routes.get(path);
    }

    /** Get all registered routes */
    getAll(): RouteEntry[] {
        return Array.from(this.routes.values());
    }

    /** Check if a route exists */
    has(path: string): boolean {
        return this.routes.has(path);
    }

    /** Clear all routes */
    clear(): void {
        this.routes.clear();
    }
}