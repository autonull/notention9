import {describe, expect, it, vi, beforeEach, afterEach} from 'vitest';

vi.mock('../utils/platform.js', () => ({isBrowser: true}));

import {TopicLoader} from './TopicLoader.js';

const topic = (id: string, title: string, locale: string) => ({
    id, title, category: 'network', description: title, tags: [], estimatedTimeMinutes: 1,
    difficulty: 'beginner', relatedTopics: [], version: 1, locale, steps: [],
});

const EN_INDEX = [topic('connect-network', 'Connect to Network', 'en'), topic('templates', 'Templates', 'en')];
const ES_INDEX = [topic('connect-network', 'Conectar a la red', 'es')];
const FILES: Record<string, unknown> = {
    '/topics/en/index.json': EN_INDEX,
    '/topics/es/index.json': ES_INDEX,
    '/topics/en/connect-network.json': topic('connect-network', 'Connect to Network', 'en'),
    '/topics/es/connect-network.json': topic('connect-network', 'Conectar a la red', 'es'),
    '/topics/en/templates.json': topic('templates', 'Templates', 'en'),
};

const response = (body: unknown, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Not Found',
    json: async () => body,
});

describe('TopicLoader locale fallback', () => {
    beforeEach(() => {
        vi.stubGlobal('fetch', vi.fn(async (url: string) =>
            url in FILES ? response(FILES[url]) : response(null, 404)));
    });
    afterEach(() => vi.unstubAllGlobals());

    it('merges the localized catalogue over the default-locale base', async () => {
        const loader = new TopicLoader({config: {defaultLocale: 'es', supportedLocales: ['en', 'es']}, baseUrl: ''});
        await loader.initialize();
        expect(loader.getTopic('connect-network')?.title).toBe('Conectar a la red');
        expect(loader.getTopic('templates')?.title).toBe('Templates');
        expect(loader.getAllTopics().map(t => t.id)).toEqual(['connect-network', 'templates']);
    });

    it('loads the localized copy when shipped and the default copy otherwise', async () => {
        const loader = new TopicLoader({config: {defaultLocale: 'es', supportedLocales: ['en', 'es']}, baseUrl: ''});
        await loader.initialize();
        expect((await loader.loadTopic('connect-network'))?.title).toBe('Conectar a la red');
        expect((await loader.loadTopic('templates'))?.title).toBe('Templates');
    });

    it('switches catalogues on setLocale and tracks readiness', async () => {
        const loader = new TopicLoader({config: {defaultLocale: 'es', supportedLocales: ['en', 'es']}, baseUrl: ''});
        await loader.initialize();
        loader.setLocale('en');
        await loader.whenReady();
        expect(loader.getTopic('connect-network')?.title).toBe('Connect to Network');
        loader.setLocale('en');
        expect(loader.getLocale()).toBe('en');
    });

    it('keeps the full default catalogue for the default locale', async () => {
        const loader = new TopicLoader({config: {defaultLocale: 'en', supportedLocales: ['en', 'es']}, baseUrl: ''});
        await loader.initialize();
        expect(loader.getTopic('connect-network')?.title).toBe('Connect to Network');
        expect(loader.getTopic('templates')?.title).toBe('Templates');
    });
});
