import type {NoteMode, NoteTab, NotesSection, SettingsTab, View} from '@notention/core';
import { observeUrlRouter, type UrlRouterEventAttributes, EventSeverity, createObservabilityWrapper, type ObservabilityWrapper } from '@notention/core';

export interface Route {
    view: View;
    noteId: string | null;
    mode: NoteMode;
    section: NotesSection;
    tab: NoteTab;
    settingsTab: SettingsTab;
    explore: boolean;
    search: boolean;
    chat: boolean;
    uisgMode?: string | undefined;
    /** UISG surface-variant params (`variant`, `variant.<surfaceId>`) preserved through canonicalization. */
    variants?: Record<string, string> | undefined;
}

export const DEFAULT_ROUTE: Route = {
    view: 'notes',
    noteId: null,
    mode: 'list',
    section: 'all',
    tab: 'next',
    settingsTab: 'general',
    explore: false,
    search: false,
    chat: false,
    uisgMode: undefined,
};

const NOTE_MODES: NoteMode[] = ['list', 'canvas', 'board', 'map', 'timeline'];
const NOTES_SECTIONS: NotesSection[] = ['all', 'tasks', 'tags', 'trash'];
const NOTE_TABS: NoteTab[] = ['next', 'matches', 'replies', 'chat'];
const SETTINGS_TABS: SettingsTab[] = [
    'general', 'appearance', 'language', 'shortcuts', 'accessibility',
    'network', 'nostr', 'sync', 'relayDiscovery',
    'ai', 'automation', 'matchDigest',
    'data', 'metrics', 'revisions',
    'labels', 'ontology', 'skills',
];

const LEGACY_REDIRECTS: Record<string, Partial<Route>> = {
    inbox: {view: 'notes'},
    capture: {view: 'notes'},
    dashboard: {view: 'notes'},
    actions: {view: 'notes', mode: 'board'},
    map: {view: 'notes', mode: 'map'},
    timeline: {view: 'notes', mode: 'timeline'},
    trash: {view: 'notes', section: 'trash'},
    network: {view: 'notes', explore: true},
    connections: {view: 'notes', explore: true},
    chat: {view: 'notes', tab: 'chat', chat: true},
    labels: {view: 'settings', settingsTab: 'labels'},
    ontology: {view: 'settings', settingsTab: 'ontology'},
    skills: {view: 'settings', settingsTab: 'skills'},
    simulator: {view: 'settings', settingsTab: 'skills'},
};

const includes = <T extends string>(values: readonly T[], value: string | null | undefined): value is T =>
    !!value && values.includes(value as T);

export class UrlRouter {
    private listeners: Set<(route: Route) => void> = new Set();
    private currentRoute: Route = {...DEFAULT_ROUTE};
    private isInitialized = false;
    private handleUrlChangeBound: () => void;
    private readonly observe: ObservabilityWrapper<UrlRouterEventAttributes>;

    constructor() {
        this.handleUrlChangeBound = this.handleUrlChange.bind(this);
        
        this.observe = createObservabilityWrapper<UrlRouterEventAttributes>({
            observeFn: observeUrlRouter,
            staticAttrs: {},
            errorKey: 'urlrouter.error',
            durationKey: 'urlrouter.duration.ms',
            operationKey: 'urlrouter.operation',
        });
    }

    private routeAttrs(route: Route): Partial<UrlRouterEventAttributes> {
        return {
            'urlrouter.route.view': route.view,
            ...(route.noteId !== null ? {'urlrouter.route.noteId': route.noteId} : {}),
            'urlrouter.route.mode': route.mode,
            'urlrouter.route.section': route.section,
            'urlrouter.route.tab': route.tab,
        };
    }

    parse(hash: string): Route {
        return this.observe.wrap('parse', {}, () => {
            const raw = hash.replace(/^#/, '').replace(/^\/+/, '');
            if (!raw) return {...DEFAULT_ROUTE};

            const parts = raw.split('?');
            const pathPart = parts[0] ?? '';
            const queryPart = parts[1] ?? '';
            const segments = pathPart.split('/').filter(Boolean);
            const first = segments[0]?.toLowerCase();
            const params = new URLSearchParams(queryPart);

            let route: Route;

            if (first === 'notes') {
                route = {
                    ...DEFAULT_ROUTE,
                    view: 'notes',
                    noteId: segments[1] ?? null,
                    mode: includes(NOTE_MODES, params.get('mode')) ? params.get('mode') as NoteMode : 'list',
                    section: includes(NOTES_SECTIONS, params.get('filter')) ? params.get('filter') as NotesSection : 'all',
                    tab: includes(NOTE_TABS, params.get('tab')) ? params.get('tab') as NoteTab : 'next',
                    explore: params.get('explore') === '1',
                    search: params.get('search') === '1',
                    chat: params.get('chat') === '1',
                };
            } else if (first === 'settings') {
                const tab = segments[1] ?? params.get('tab');
                route = {
                    ...DEFAULT_ROUTE,
                    view: 'settings',
                    settingsTab: includes(SETTINGS_TABS, tab) ? tab as SettingsTab : 'general',
                };
            } else if (first === 'uisg-dev') {
                route = {
                    ...DEFAULT_ROUTE,
                    view: 'uisg-dev',
                    uisgMode: params.get('mode') ?? 'graph',
                };
            } else if (first === 'help') {
                route = {
                    ...DEFAULT_ROUTE,
                    view: 'help',
                };
            } else {
                const legacy = first ? LEGACY_REDIRECTS[first] : undefined;
                if (legacy) {
                    route = {...DEFAULT_ROUTE, ...legacy};
                    if (segments[1]) route.noteId = segments[1];
                } else {
                    route = {...DEFAULT_ROUTE};
                }
            }

            const variants = Object.fromEntries(
                [...params.entries()].filter(([k]) => k === 'variant' || k.startsWith('variant.')),
            );
            if (Object.keys(variants).length) route.variants = variants;
            return route;
        }, (route) => this.routeAttrs(route));
    }

    serialize(route: Route): string {
        return this.observe.wrap('serialize', this.routeAttrs(route), () => {
            let result: string;

            if (route.view === 'settings') {
                result = route.settingsTab === 'general' ? '#/settings' : `#/settings/${route.settingsTab}`;
            } else if (route.view === 'uisg-dev') {
                const params = new URLSearchParams();
                if (route.uisgMode && route.uisgMode !== 'graph') params.set('mode', route.uisgMode);
                const query = params.toString();
                result = `#/uisg-dev${query ? `?${query}` : ''}`;
            } else if (route.view === 'help') {
                result = '#/help';
            } else if (route.noteId) {
                const params = new URLSearchParams();
                if (route.tab !== 'next') params.set('tab', route.tab);
                if (route.chat) params.set('chat', '1');
                const query = params.toString();
                result = `#/notes/${route.noteId}${query ? `?${query}` : ''}`;
            } else {
                const params = new URLSearchParams();
                if (route.mode !== 'list') params.set('mode', route.mode);
                if (route.section !== 'all') params.set('filter', route.section);
                if (route.explore) params.set('explore', '1');
                if (route.search) params.set('search', '1');
                if (route.chat) params.set('chat', '1');
                const query = params.toString();
                result = `#/notes${query ? `?${query}` : ''}`;
            }

            if (route.variants && Object.keys(route.variants).length) {
                const separator = result.includes('?') ? '&' : '?';
                const extra = Object.entries(route.variants)
                    .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
                    .join('&');
                result = `${result}${separator}${extra}`;
            }
            return result;
        });
    }

    private handleUrlChange(): void {
        this.observe.wrap('navigate', {}, () => {
            const route = this.parse(window.location.hash);
            this.currentRoute = route;
            const canonical = this.serialize(route);
            if (window.location.hash !== canonical) {
                window.location.hash = canonical;
            }
            this.listeners.forEach(fn => fn(route));
        });
    }

    init(): Route {
        return this.observe.wrap('init', {}, () => {
            if (!this.isInitialized) {
                this.isInitialized = true;
                window.addEventListener('popstate', this.handleUrlChangeBound);
                window.addEventListener('hashchange', this.handleUrlChangeBound);
                this.handleUrlChange();
            }
            return this.currentRoute;
        }, (route) => ({ 'urlrouter.route.view': route.view }));
    }

    sync(route: Route): void {
        this.observe.wrap('sync', this.routeAttrs(route), () => {
            const canonical = this.serialize(route);
            if (window.location.hash !== canonical) {
                window.history.pushState(null, '', canonical);
            }
        });
    }

    subscribe(fn: (route: Route) => void): () => void {
        return this.observe.wrap('subscribe', {}, () => {
            this.listeners.add(fn);
            return () => this.listeners.delete(fn);
        });
    }

    getCurrentRoute(): Route {
        return this.observe.wrap('getCurrentRoute', {}, () => ({...this.currentRoute}), (route) => ({ 'urlrouter.route.view': route.view }));
    }

    destroy(): void {
        this.observe.wrap('destroy', {}, () => {
            window.removeEventListener('popstate', this.handleUrlChangeBound);
            window.removeEventListener('hashchange', this.handleUrlChangeBound);
            this.listeners.clear();
            this.isInitialized = false;
        });
    }

    static isLegacyHash(hash: string): boolean {
        const raw = hash.replace(/^#/, '').replace(/^\/+/, '');
        const first = raw.split(/[/?]/)[0]?.toLowerCase();
        return !!first && first in LEGACY_REDIRECTS;
    }
}

import { getSingleton, resetSingleton } from '@notention/core';

let singletonInstance: UrlRouter | null = null;

export function getUrlRouter(): UrlRouter {
    return getSingleton(UrlRouter, () => new UrlRouter());
}

export function resetUrlRouterForTesting(): void {
    const router = getSingleton(UrlRouter, () => null as any);
    if (router) {
        router.destroy();
        resetSingleton(UrlRouter);
    }
}