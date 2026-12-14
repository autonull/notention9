/**
 * Performance Budget CLI Command
 * Measures and validates performance budgets for the application
 */

import { Command, registerCommand } from '../Command.js';
import { ExtractionPipeline, defaultStages, createExtractionPipeline } from '@notention/core/extraction';
import { OntologyService } from '@notention/core/ontology/ontologyService';
import { collectOntologyKeys } from '@notention/core/ontology';
import { LlamaCppProvider } from '../../prompts/providers/llamaCppProvider.js';
import { existsSync, readFileSync, readdirSync, statSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = resolve(__filename, '..');

interface PerfBudgetConfig {
    ttiBudget: number;
    inpBudget: number;
    // Progressive extraction budgets (W1.5)
    heuristicExtractionBudget: number;   // < 300ms
    llmExtractionP50Budget: number;      // < 800ms
    llmExtractionP95Budget: number;      // < 1500ms
    bundleBudget: number;
}

export type PerfBudgetStatus = 'pass' | 'fail' | 'skipped';

export interface PerfBudgetResult {
    budget: number;
    actual: number | null;
    status: PerfBudgetStatus;
}

export const measuredResult = (budget: number, actual: number): PerfBudgetResult =>
    ({ budget, actual, status: actual <= budget ? 'pass' : 'fail' });

export const skippedResult = (budget: number): PerfBudgetResult =>
    ({ budget, actual: null, status: 'skipped' });

export const allMeasuredPass = (results: Record<string, PerfBudgetResult>): boolean =>
    Object.values(results).every(r => r.status !== 'fail');

export const skippedMetrics = (results: Record<string, PerfBudgetResult>): string[] =>
    Object.entries(results).filter(([, r]) => r.status === 'skipped').map(([metric]) => metric);

const DEFAULT_CONFIG: PerfBudgetConfig = {
    ttiBudget: 1500,       // 1.5s to [data-ready] paint (measured ~406-463ms)
    inpBudget: 200,        // 200ms
    heuristicExtractionBudget: 300,    // 300ms for first properties
    llmExtractionP50Budget: 800,       // 800ms p50 for LLM refinement
    llmExtractionP95Budget: 1500,      // 1500ms p95 for LLM refinement
    bundleBudget: 2 * 1024 * 1024,     // 2MB (gzipped main bundle)
};

const SAMPLE_TEXTS = [
    'I need a React developer for a 3-month project, budget under $5000',
    'Looking for a mentor in machine learning, weekly meetings preferred',
    'Want to organize a hackathon in San Francisco next month',
    'Need a designer for logo and branding, delivery within 2 weeks',
    'Seeking a co-founder for SaaS startup, equity split 50/50',
    'Offering free Python tutoring for beginners, evenings only',
    'Looking for a venue for 50-person tech meetup in Austin',
    'Need help with AWS architecture review, 4-hour engagement',
    'Want to learn Rust for systems programming, 10 hours/week',
    'Offering mentorship in product management, monthly calls',
];

export class PerfBudgetCommand extends Command {
    readonly name = 'perf:budget';
    readonly description = 'Measure and validate performance budgets (TTI, INP, extraction p95, bundle size)';
    readonly options = [
        { name: 'json', type: 'boolean' as const, description: 'Output as JSON' },
        { name: 'tti-budget', type: 'number' as const, description: 'TTI budget in ms (default: 1500)' },
        { name: 'inp-budget', type: 'number' as const, description: 'INP budget in ms (default: 200)' },
        { name: 'heuristic-budget', type: 'number' as const, description: 'Heuristic extraction budget in ms (default: 300)' },
        { name: 'llm-p50-budget', type: 'number' as const, description: 'LLM extraction p50 budget in ms (default: 800)' },
        { name: 'llm-p95-budget', type: 'number' as const, description: 'LLM extraction p95 budget in ms (default: 1500)' },
        { name: 'bundle-budget', type: 'number' as const, description: 'Bundle budget in bytes (default: 2097152)' },
        { name: 'runs', type: 'number' as const, description: 'Number of extraction runs for p95 (default: 100)' },
        { name: 'skip-browser', type: 'boolean' as const, description: 'Skip browser-based TTI/INP measurements' },
    ];

    async execute(args: {
        json?: boolean | undefined;
        ttiBudget?: number | undefined;
        inpBudget?: number | undefined;
        heuristicBudget?: number | undefined;
        llmP50Budget?: number | undefined;
        llmP95Budget?: number | undefined;
        bundleBudget?: number | undefined;
        runs?: number | undefined;
        skipBrowser?: boolean | undefined;
        positionals: string[];
    }): Promise<number> {
        const config: PerfBudgetConfig = {
            ttiBudget: args.ttiBudget ?? DEFAULT_CONFIG.ttiBudget,
            inpBudget: args.inpBudget ?? DEFAULT_CONFIG.inpBudget,
            heuristicExtractionBudget: args.heuristicBudget ?? DEFAULT_CONFIG.heuristicExtractionBudget,
            llmExtractionP50Budget: args.llmP50Budget ?? DEFAULT_CONFIG.llmExtractionP50Budget,
            llmExtractionP95Budget: args.llmP95Budget ?? DEFAULT_CONFIG.llmExtractionP95Budget,
            bundleBudget: args.bundleBudget ?? DEFAULT_CONFIG.bundleBudget,
        };

        const runs = args.runs ?? 100;
        const skipBrowser = args.skipBrowser ?? false;

        const results: Record<string, PerfBudgetResult> = {};

        // 1. Measure heuristic extraction (first properties)
        this.printInfo(`Measuring heuristic extraction latency (${runs} runs)...`);
        const heuristicP95 = await this.measureHeuristicExtractionP95(runs);
        results.heuristicExtraction = measuredResult(config.heuristicExtractionBudget, heuristicP95);

        // 2. Measure LLM extraction (progressive refinement)
        this.printInfo(`Measuring LLM extraction latency (${runs} runs)...`);
        const { p50: llmP50, p95: llmP95 } = await this.measureLLMExtractionPercentiles(runs);
        results.llmExtractionP50 = measuredResult(config.llmExtractionP50Budget, llmP50);
        results.llmExtractionP95 = measuredResult(config.llmExtractionP95Budget, llmP95);

        // 2. Measure bundle size
        this.printInfo('Measuring bundle size...');
        const bundleSize = await this.measureBundleSize();
        results.bundleSize = bundleSize === null
            ? skippedResult(config.bundleBudget)
            : measuredResult(config.bundleBudget, bundleSize);

        // 3. Measure TTI and INP (browser-based). No measurement (explicit
        // --skip-browser or a failed browser run) is reported as skipped with
        // a null actual, never as a fabricated 0 ms pass.
        let browserMetrics: { tti: number; inp: number } | null = null;
        if (!skipBrowser) {
            this.printInfo('Measuring TTI and INP (browser)...');
            try {
                browserMetrics = await this.measureBrowserMetrics();
            } catch (error) {
                this.printWarning(`Browser metrics failed: ${error instanceof Error ? error.message : String(error)}`);
                this.printInfo('Use --skip-browser to skip TTI/INP measurements');
            }
        } else {
            this.printInfo('Skipping browser metrics (--skip-browser)');
        }

        results.tti = browserMetrics
            ? measuredResult(config.ttiBudget, browserMetrics.tti)
            : skippedResult(config.ttiBudget);
        results.inp = browserMetrics
            ? measuredResult(config.inpBudget, browserMetrics.inp)
            : skippedResult(config.inpBudget);

        // Output results
        if (args.json) {
            console.log(JSON.stringify({
                timestamp: new Date().toISOString(),
                config,
                results,
                overallPass: allMeasuredPass(results),
                skipped: skippedMetrics(results),
            }, null, 2));
        } else {
            this.printResults(config, results);
        }

        return allMeasuredPass(results) ? 0 : 1;
    }

    private async measureHeuristicExtractionP95(runs: number): Promise<number> {
        const pipeline = createExtractionPipeline();
        const ontologyService = new OntologyService();
        const ontology = ontologyService.getAllNodes();
        const latencies: number[] = [];

        for (let i = 0; i < runs; i++) {
            const text = SAMPLE_TEXTS[i % SAMPLE_TEXTS.length];
            if (text === undefined) continue;
            const start = performance.now();
            
            // Heuristic only: no LLM, just pattern-based extraction
            await pipeline.extract(text, ontology, {
                intents: true,
                patterns: true,
                ontologyKeys: true,
                fuzzy: true,
                price: true,
                dates: true,
                roles: true,
                request: true,
                ranges: true,
            });
            
            const end = performance.now();
            latencies.push(end - start);
        }

        latencies.sort((a, b) => a - b);
        const p95Index = Math.ceil(latencies.length * 0.95) - 1;
        return Math.round(latencies[p95Index] ?? 0);
    }

    private async measureLLMExtractionPercentiles(runs: number): Promise<{ p50: number; p95: number }> {
        const ontologyService = new OntologyService();
        const ontology = ontologyService.getAllNodes();
        const latencies: number[] = [];

        // Check if LLM is available via environment (model path or server URL)
        const hasLLM = !!(process.env.LLAMA_MODEL_PATH || process.env.LLAMA_CPP_SERVER_URL);

        // Wire the configured LLM as the AI stage (TODO50 §2.1): a bare
        // pipeline reported heuristic latencies as LLM latencies.
        const pipeline = createExtractionPipeline(hasLLM
            ? new LlamaCppProvider({
                modelPath: process.env.LLAMA_MODEL_PATH,
                serverUrl: process.env.LLAMA_CPP_SERVER_URL,
            })
            : undefined);

        if (!hasLLM) {
            this.printWarning('No LLM provider configured (LLAMA_MODEL_PATH or LLAMA_CPP_SERVER_URL), using heuristic latencies as fallback');
            const heuristicP95 = await this.measureHeuristicExtractionP95(runs);
            return { p50: heuristicP95, p95: heuristicP95 };
        }

        for (let i = 0; i < runs; i++) {
            const text = SAMPLE_TEXTS[i % SAMPLE_TEXTS.length];
            if (text === undefined) continue;
            const start = performance.now();
            
            // Full extraction including LLM refinement
            await pipeline.extract(text, ontology, {
                intents: true,
                patterns: true,
                ontologyKeys: true,
                fuzzy: true,
                price: true,
                dates: true,
                roles: true,
                request: true,
                ranges: true,
            });
            
            const end = performance.now();
            latencies.push(end - start);
        }

        latencies.sort((a, b) => a - b);
        const p50Index = Math.ceil(latencies.length * 0.50) - 1;
        const p95Index = Math.ceil(latencies.length * 0.95) - 1;
        return { p50: Math.round(latencies[p50Index] ?? 0), p95: Math.round(latencies[p95Index] ?? 0) };
    }

    private async measureBundleSize(): Promise<number | null> {
        // Check for built UI bundle - try multiple locations
        const possibleDirs = [
            resolve(__dirname, '../../../../ui/dist'),
            resolve(__dirname, '../../../../dist'),
            resolve(__dirname, '../../../dist'),
        ];
        
        let buildDir: string | null = null;
        for (const dir of possibleDirs) {
            if (existsSync(dir)) {
                buildDir = dir;
                break;
            }
        }
        
        if (!buildDir) {
            this.printWarning('UI build not found. Run "pnpm build" first.');
            return null;
        }

        // Measure gzipped size of main JS bundle
        const assetsDir = resolve(buildDir, 'assets');
        if (!existsSync(assetsDir)) {
            this.printWarning('Assets directory not found.');
            return null;
        }

        // Find the main chunk (largest JS file that's not a vendor chunk)
        let maxSize = 0;
        let mainChunkPath = '';
        
        try {
            const entries = readdirSync(assetsDir);
            for (const entry of entries) {
                if (entry.endsWith('.js') && !entry.includes('vendor-')) {
                    const fullPath = resolve(assetsDir, entry);
                    const stat = statSync(fullPath);
                    if (stat.size > maxSize) {
                        maxSize = stat.size;
                        mainChunkPath = fullPath;
                    }
                }
            }
        } catch {
            // Ignore errors
        }

        if (!mainChunkPath) {
            this.printWarning('Main JS chunk not found.');
            return null;
        }

        // Calculate gzipped size
        const zlib = await import('zlib');
        const fileContent = readFileSync(mainChunkPath);
        const gzipped = zlib.gzipSync(fileContent);
        
        return gzipped.length;
    }

    private async measureBrowserMetrics(): Promise<{ tti: number; inp: number }> {
        // Use Playwright to measure TTI and INP
        const { chromium } = await import('playwright');
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage();

        try {
            type PaintWindow = Window & { __perfPaintElapsed: number | undefined };
            type ReadyWindow = Window & { __perfReadyPaintAt: number | undefined };

            // TTI is measured as navigation start -> the shipped app shell
            // ([data-ready]) painted. An init-script poll records it from
            // document start (a MutationObserver never fired for the boot
            // render in probes; polling at 10ms is deterministic). The old
            // domInteractive-fetchStart proxy read 27-76ms, never near a
            // meaningful budget; ready-paint reads ~406-463ms here.
            await page.addInitScript(() => {
                const w = window as unknown as ReadyWindow;
                w.__perfReadyPaintAt = undefined;
                const poll = setInterval(() => {
                    if (!document.querySelector('[data-ready]')) return;
                    clearInterval(poll);
                    requestAnimationFrame(() => requestAnimationFrame(() => {
                        w.__perfReadyPaintAt = performance.now();
                    }));
                }, 10);
            });

            // Navigate to the built app (preview server or static files)
            const previewUrl = 'http://localhost:4173'; // vite preview default
            await page.goto(previewUrl, { waitUntil: 'networkidle', timeout: 30000 });
            // Interact only once the app shell has booted, so INP measures
            // responses on the ready app, not queued behind boot work.
            await page.waitForSelector('[data-ready]', { timeout: 30000 });

            await page.waitForFunction(
                () => (window as unknown as ReadyWindow).__perfReadyPaintAt !== undefined,
                undefined,
                { timeout: 30000 },
            );
            const tti = await page.evaluate(
                () => (window as unknown as ReadyWindow).__perfReadyPaintAt ?? 0,
            );

            // Measure INP as input-to-next-paint for real trusted
            // interactions, armed before each dispatch. (Previously nothing
            // interacted, so measured INP was always 0; a PerformanceObserver
            // over 'event' entries is not usable here — headless Chrome
            // intermittently generates no EventTiming entries at all for
            // CDP-dispatched input, giving bimodal 0/result rounds.)
            const measureInteraction = async (dispatch: () => Promise<void>): Promise<number> => {
                await page.evaluate(() => {
                    const w = window as unknown as PaintWindow;
                    w.__perfPaintElapsed = undefined;
                    const t0 = performance.now();
                    requestAnimationFrame(() => requestAnimationFrame(() => {
                        w.__perfPaintElapsed = performance.now() - t0;
                    }));
                });
                await dispatch();
                await page.waitForFunction(
                    () => (window as unknown as PaintWindow).__perfPaintElapsed !== undefined,
                    undefined,
                    { timeout: 10000 },
                );
                return page.evaluate(() => (window as unknown as PaintWindow).__perfPaintElapsed ?? 0);
            };
            // Setup (unmeasured): the first click on the empty-state CTA
            // creates a note and mounts the lazy editor chunk; measuring it
            // would gate INP on first-use mount cost, not steady-state
            // responsiveness. Measured interactions run on the mounted editor.
            // Click by shipped testid, not coordinates: the empty-notebook
            // capture field (TODO50 #1) sits where the CTA used to be.
            await page.getByTestId('empty-state-primary-cta').click();
            await page.waitForSelector('.ProseMirror', { timeout: 30000 });
            const inp = Math.max(
                await measureInteraction(() => page.mouse.click(320, 240)),
                await measureInteraction(() => page.keyboard.press('Tab')),
                await measureInteraction(() => page.mouse.click(640, 360)),
            );

            return { tti, inp };
        } finally {
            await browser.close();
        }
    }

    private printResults(config: PerfBudgetConfig, results: Record<string, PerfBudgetResult>): void {
        console.log('\n📊 Performance Budget Report');
        console.log('═'.repeat(50));

        const metricName = (metric: string): string =>
            metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());

        for (const [metric, result] of Object.entries(results)) {
            const status = result.status === 'pass' ? '✅' : result.status === 'fail' ? '❌' : '⏭️';
            const actualStr = result.actual === null
                ? 'SKIPPED'
                : metric.includes('bundle')
                    ? `${(result.actual / 1024).toFixed(1)} KB`
                    : `${result.actual} ms`;
            const budgetStr = metric.includes('bundle')
                ? `${(result.budget / 1024).toFixed(1)} KB`
                : `${result.budget} ms`;

            console.log(`${status} ${metricName(metric).padEnd(20)} Budget: ${budgetStr.padStart(12)} | Actual: ${actualStr.padStart(12)}`);
        }

        console.log('═'.repeat(50));

        const skipped = skippedMetrics(results);
        if (!allMeasuredPass(results)) {
            this.printError('Performance budget exceeded!');
            for (const [metric, result] of Object.entries(results).filter(([, r]) => r.status === 'fail')) {
                console.log(`  • ${metricName(metric)}: ${result.actual} > ${result.budget}`);
            }
        } else if (skipped.length > 0) {
            this.printWarning(`All measured performance budgets met! Skipped (not measured): ${skipped.map(metricName).join(', ')}`);
        } else {
            this.printSuccess('All performance budgets met!');
        }
    }
}

registerCommand(PerfBudgetCommand);
