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
    /** UI language via the shipped i18n path: set localStorage
     *  `notention-language` before app load (#52, TODO49 decision 3).
     *  This is the sole help-locale source — settings.language is not. */
    language?: string;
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

/**
 * Put + read-back verify loop. The first page load's own effects
 * (settings validate/ontology writes) land async and can overwrite
 * the seeded values when they commit after the put — under load the
 * app then boots with DEFAULT settings (no seeded privkey), which
 * silently routes match Respond down the local-draft path
 * (TODO47 §6 item 7 root cause, #46 probe: landed ⟺ seeded privkey
 * survived). Re-put until a read-back matches; effects fire once
 * per load, so the loop converges before the reload below.
 */
const putVerified = async (page: Page, entries: Record<string, unknown>) => {
    const matches = (read: Record<string, unknown>) =>
        Object.entries(entries).every(([key, value]) => JSON.stringify(read[key]) === JSON.stringify(value));
    for (let attempt = 0; attempt < 20; attempt++) {
        await put(page, entries);
        const read = await page.evaluate(async (keys: string[]) => {
            const db = await new Promise<IDBDatabase>((resolve, reject) => {
                const request = indexedDB.open('localforage');
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
            const tx = db.transaction('keyvaluepairs', 'readonly');
            const store = tx.objectStore('keyvaluepairs');
            const out: Record<string, unknown> = {};
            await Promise.all(keys.map(key => new Promise<void>((resolve) => {
                const get = store.get(key);
                get.onsuccess = () => { out[key] = get.result ?? null; resolve(); };
                get.onerror = () => resolve();
            })));
            db.close();
            return out;
        }, Object.keys(entries));
        if (matches(read)) return;
        await sleep(250);
    }
    throw new Error(`seed putVerified: entries did not survive first-load writes (${Object.keys(entries).join(', ')})`);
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
    if (options.language) {
        // Before first load: helpConfig reads this key at boot.
        await page.addInitScript((lang) => localStorage.setItem('notention-language', lang), options.language);
    }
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

    await putVerified(page, entries);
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
