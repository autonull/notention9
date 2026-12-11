import type {Page} from '@playwright/test';
import {appendFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {getEvidenceDirSync} from '@notention/core/constants/paths';
import {STORAGE_KEYS} from '../../src/config/storageKeys';
import type {AppSettings, Note, SortOrder, SidebarViewMode} from '../../../core/src/index';
import {clearRelay, sleep} from './relay';

export interface SeedOptions {
    notes?: Note[];
    settings?: AppSettings;
    /** Generate a fresh keypair in-page and inject its privkey into the seeded settings (never committed, never logged; the app derives the pubkey). */
    identity?: boolean;
    sortOrder?: SortOrder;
    sidebarViewMode?: SidebarViewMode;
    hash?: string;
    storage?: Record<string, unknown>;
    /** Variant overrides for surface variant testing (e.g., { notesview: 'sidebar-collapsed' }) */
    variants?: Record<string, string>;
}

const put = async (page: Page, entries: Record<string, unknown>) => {
    await page.evaluate(async (pairs) => {
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const request = indexedDB.open('localforage');
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
        const tx = db.transaction('keyvaluepairs', 'readwrite');
        const store = tx.objectStore('keyvaluepairs');
        Object.entries(pairs).forEach(([key, value]) => store.put(value, key));
        await new Promise<void>((resolve, reject) => {
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
        });
        db.close();
    }, entries);
};

const captureAttached = new WeakSet<Page>();

/**
 * Console/network capture for the evidence bundle (TODO46 §3.7): the
 * reporter process never sees the Page, so listeners append JSONL to the
 * run dir synchronously and bundleReporter merges it in onEnd. This is
 * what makes the decide privacy gate observation-backed instead of a
 * zero-failed-assertions proxy (§4.6).
 */
function attachCapture(page: Page): void {
    const runId = process.env.NOTENTION_OPTIMIZE_RUN_ID;
    if (!runId || captureAttached.has(page)) return;
    captureAttached.add(page);
    const dir = join(getEvidenceDirSync(), runId);
    mkdirSync(dir, {recursive: true});
    const file = join(dir, 'capture.jsonl');
    const write = (entry: Record<string, unknown>) => {
        try { appendFileSync(file, JSON.stringify(entry) + '\n'); } catch { /* capture must never fail a test */ }
    };
    page.on('console', msg => write({kind: 'console', type: msg.type(), text: msg.text(), location: msg.location().url}));
    page.on('request', req => write({kind: 'network', method: req.method(), url: req.url()}));
    page.on('response', res => write({kind: 'network-status', method: res.request().method(), url: res.url(), status: res.status()}));
    page.on('requestfailed', req => write({kind: 'network-failed', method: req.method(), url: req.url()}));
}

export async function seed(page: Page, options: SeedOptions) {
    attachCapture(page);
    // Public feeds must not inherit notes from an earlier test. Showcase scenes
    // publish before seeding, so they clear the relay in their own beforeAll.
    if (process.env.SCREENSHOT_ISOLATION !== '1') {
        await clearRelay();
        await sleep(500); // Safety net: ensure relay reset propagates to all connected clients
    }

    // App uses hash-based routing; callers pass '#view' values.
    const hash = options.hash ? (options.hash.startsWith('#') ? options.hash : `#${options.hash}`) : '';
    const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4199';
    
    // Build variant query params from options.variants and process.env
    const variantParams = new URLSearchParams();
    if (options.variants) {
        for (const [surfaceId, variant] of Object.entries(options.variants)) {
            variantParams.set(`variant.${surfaceId}`, variant);
        }
    }
    // Also read from process.env for matrix runner compatibility
    // Format: NOTENTION_UISG_VARIANT_<SURFACE_ID>=<variant> (dots and hyphens
    // both -> underscores, uppercase; surface ids never contain underscores,
    // so the first underscore is the dot and the rest are hyphens).
    for (const [key, value] of Object.entries(process.env)) {
        if (key.startsWith('NOTENTION_UISG_VARIANT_') && value) {
            const rest = key.replace('NOTENTION_UISG_VARIANT_', '').toLowerCase();
            const surfaceId = rest.replace('_', '.').replace(/_/g, '-');
            variantParams.set(`variant.${surfaceId}`, value);
        }
    }

    const queryString = variantParams.toString();
    const joiner = hash.includes('?') ? '&' : '?';
    const url = hash ? `${baseURL}/${hash}${queryString ? `${joiner}${queryString}` : ''}` : (queryString ? `${baseURL}?${queryString}` : baseURL);
    await page.goto(url);
    await page.waitForSelector('[data-ready]');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));

    let settings = options.settings;
    if (options.identity && settings) {
        const privkey = await page.evaluate(() => {
            const order = BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141');
            const hex = (bytes: Uint8Array) => [...bytes].map(b => b.toString(16).padStart(2, '0')).join('');
            for (;;) {
                const bytes = crypto.getRandomValues(new Uint8Array(32));
                const scalar = BigInt('0x' + hex(bytes));
                if (scalar > 0n && scalar < order) return hex(bytes);
            }
        });
        settings = {...settings, nostr: {...settings.nostr, privkey}};
    }

    const entries: Record<string, unknown> = {};
    if (options.notes) entries[STORAGE_KEYS.notes] = options.notes;
    if (settings) entries[STORAGE_KEYS.settings] = settings;
    if (options.sortOrder) entries[STORAGE_KEYS.sortOrder] = options.sortOrder;
    if (options.sidebarViewMode) entries[STORAGE_KEYS.sidebarViewMode] = options.sidebarViewMode;
    if (options.storage) Object.assign(entries, options.storage);

    await put(page, entries);
    await page.reload();
    await page.waitForSelector('[data-ready]');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
}

export async function clearStorage(page: Page) {
    const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4199';
    await page.goto(baseURL);
    await page.waitForSelector('[data-ready]');
    await page.evaluate(async () => {
        localStorage.clear();
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
            const request = indexedDB.open('localforage');
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
        const tx = db.transaction('keyvaluepairs', 'readwrite');
        tx.objectStore('keyvaluepairs').clear();
        await new Promise<void>((resolve, reject) => {
            tx.oncomplete = () => resolve();
            tx.onerror = () => reject(tx.error);
            tx.onabort = () => reject(tx.error);
        });
        db.close();
    });
    await page.reload();
    await page.waitForSelector('[data-ready]');
    await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 250)));
}
