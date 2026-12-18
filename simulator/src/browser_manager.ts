import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { default as chalk } from 'chalk';
import type { Agent } from './agent.js';
import { DEFAULT_ONTOLOGY } from '@notention/core';
import type { OntologyNode } from '@notention/core';

export interface BrowserManagerOptions {
    resolution: { width: number; height: number };
    uiPort: number;
    relayUrl: string;
    ontology?: OntologyNode[];
}

interface AgentContext {
    agent: Agent;
    context: BrowserContext;
    page: Page;
}

const CONFIGURE_READY_TIMEOUT_MS = 30_000;
const CONFIGURE_EVALUATE_TIMEOUT_MS = 20_000;

// A stalled page.evaluate must fail fast with the agent named, never
// hang the movie run (TODO49 #60).
async function withTimeout<T>(label: string, run: Promise<T>, timeoutMs: number): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
    });
    try {
        return await Promise.race([run, timeout]);
    } finally {
        if (timer) clearTimeout(timer);
    }
}

export class BrowserManager {
    private browser: Browser | null = null;
    private agentContexts: AgentContext[] = [];
    private dedicatedPages: Map<string, Page> = new Map();
    private readonly ontology: OntologyNode[];

    constructor(private readonly options: BrowserManagerOptions) {
        this.ontology = options.ontology ?? DEFAULT_ONTOLOGY;
    }

    async start(): Promise<Browser> {
        this.browser = await chromium.launch({ headless: true });
        return this.browser;
    }

    async configureAgents(agents: Agent[]): Promise<void> {
        if (!this.browser) throw new Error('Browser not started');

        this.log(`Configuring ${agents.length} agent sessions...`);

        for (const agent of agents) {
            // Create isolated context for each agent (separate localStorage/cookies)
            const context = await this.browser.newContext({
                viewport: this.options.resolution,
                bypassCSP: true,
                ignoreHTTPSErrors: true
            });

            const page = await context.newPage();
            const url = `http://localhost:${this.options.uiPort}`;

            try {
                await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
                // Boot must settle before touching localforage: an open
                // issued while the app creates/upgrades its database
                // queues behind the upgrade transaction and never
                // resolves (TODO49 #60 movie-mode hang). Same settle
                // gate and put-verify loop as ui/test/support/seed.ts.
                await page.waitForSelector('[data-ready]', { timeout: CONFIGURE_READY_TIMEOUT_MS });
                await this.putSettingsVerified(page, agent);
                await page.reload({ waitUntil: 'domcontentloaded' });
                await page.waitForSelector('[data-ready]', { timeout: CONFIGURE_READY_TIMEOUT_MS });

                this.agentContexts.push({ agent, context, page });
            } catch (e) {
                const message = e instanceof Error ? e.message : String(e);
                this.error(new Error(`Failed to configure agent ${agent.profile.name}: ${message}`));
                await context.close();
            }
        }
    }

    // First-load writes can overwrite a just-put value when they commit
    // after it; re-put until a read-back matches (seed.ts putVerified).
    private async putSettingsVerified(page: Page, agent: Agent): Promise<void> {
        const settings = {
            aiEnabled: false,
            developerMode: false,
            theme: 'dark',
            nostr: { privkey: agent.secretKey, relays: [this.options.relayUrl] },
            ontology: this.ontology,
        };
        const label = `configure agent ${agent.profile.name}`;
        for (let attempt = 0; attempt < 20; attempt++) {
            await withTimeout(`${label} (settings put)`, page.evaluate(async (value: unknown) => {
                const db = await new Promise<IDBDatabase>((resolve, reject) => {
                    const request = indexedDB.open('localforage');
                    request.onsuccess = () => resolve(request.result);
                    request.onerror = () => reject(request.error);
                    request.onblocked = () => reject(new Error('localforage open blocked'));
                });
                try {
                    const tx = db.transaction('keyvaluepairs', 'readwrite');
                    tx.objectStore('keyvaluepairs').put(value, 'notention-settings-v2');
                    await new Promise<void>((resolve, reject) => {
                        tx.oncomplete = () => resolve();
                        tx.onerror = () => reject(tx.error);
                        tx.onabort = () => reject(tx.error);
                    });
                } finally {
                    db.close();
                }
            }, settings), CONFIGURE_EVALUATE_TIMEOUT_MS);

            const read = await withTimeout(`${label} (settings read-back)`, page.evaluate(async () => {
                const db = await new Promise<IDBDatabase>((resolve, reject) => {
                    const request = indexedDB.open('localforage');
                    request.onsuccess = () => resolve(request.result);
                    request.onerror = () => reject(request.error);
                    request.onblocked = () => reject(new Error('localforage open blocked'));
                });
                try {
                    const tx = db.transaction('keyvaluepairs', 'readonly');
                    const get = tx.objectStore('keyvaluepairs').get('notention-settings-v2');
                    return await new Promise<unknown>((resolve) => {
                        get.onsuccess = () => resolve(get.result ?? null);
                        get.onerror = () => resolve(null);
                    });
                } finally {
                    db.close();
                }
            }), CONFIGURE_EVALUATE_TIMEOUT_MS);

            if (JSON.stringify(read) === JSON.stringify(settings)) return;
            await new Promise(resolve => setTimeout(resolve, 250));
        }
        throw new Error(`${label}: seeded settings did not survive first-load writes`);
    }

    async createPage(owner?: string): Promise<Page> {
        if (!this.browser) throw new Error('Browser not started');
        
        // If owner is specified, return or create a dedicated page for that owner
        if (owner) {
            const existing = this.dedicatedPages.get(owner);
            if (existing) return existing;
            
            const context = await this.browser.newContext({
                viewport: this.options.resolution,
                bypassCSP: true,
                ignoreHTTPSErrors: true
            });
            const page = await context.newPage();
            this.dedicatedPages.set(owner, page);
            return page;
        }
        
        // No owner specified - create a new independent page (not tied to any agent)
        const context = await this.browser.newContext({
            viewport: this.options.resolution,
            bypassCSP: true,
            ignoreHTTPSErrors: true
        });
        return context.newPage();
    }

    getAgentPage(agentName: string): Page | undefined {
        const ctx = this.agentContexts.find(c => c.agent.profile.name === agentName);
        return ctx?.page;
    }

    getAgentContext(agentName: string): BrowserContext | undefined {
        const ctx = this.agentContexts.find(c => c.agent.profile.name === agentName);
        return ctx?.context;
    }

    async navigateToDashboard(page: Page, dashboardPort: number, view: 'dashboard' | 'ontology' = 'dashboard'): Promise<void> {
        const url = `http://localhost:${dashboardPort}${view === 'ontology' ? '/ontology' : ''}`;
        await page.goto(url, { waitUntil: 'networkidle' });
    }

    async cleanup(): Promise<void> {
        for (const { context } of this.agentContexts) {
            await context.close();
        }
        this.agentContexts = [];
        
        for (const page of this.dedicatedPages.values()) {
            await page.context().close();
        }
        this.dedicatedPages.clear();
        
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
    }

    private log(message: string) {
        console.log(chalk.blue(`[BrowserManager] ${message}`));
    }

    private error(err: Error) {
        console.error(chalk.red(`[BrowserManager Error]`), err);
    }
}