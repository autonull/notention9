import {mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, existsSync} from 'node:fs';
import {join, resolve} from 'node:path';
import type {FullResult, Reporter, TestCase, TestResult} from '@playwright/test/reporter';
import {getEvidenceDirSync} from '@notention/core/constants/paths';

/**
 * Evidence bundle writer for hand-built journey runs.
 *
 * Skeleton (`optimize`) journeys write their own bundle via
 * `journeyTest.ts` (`writeBundle`). Hand-built `journeys`/`mobile`
 * projects previously wrote nothing, so matrix cells recorded no
 * metrics. When the runner supplies NOTENTION_OPTIMIZE_RUN_ID, this
 * reporter writes `<evidenceDir>/<runId>/bundle.json` in the
 * EvidenceBundle shape the UISG metric collectors read:
 * per-test assertions (title + ok) and summed durations. Bundle size
 * is measured from `ui/dist` assets when a build exists; otherwise the
 * field is omitted (collectors treat it as 0 and the bundle-delta gate
 * stays inert — see TODO46 §4).
 */
export default class BundleReporter implements Reporter {
    private runId: string | undefined = process.env.NOTENTION_OPTIMIZE_RUN_ID;
    // Retries fire onTestEnd per attempt; last attempt per title wins so a
    // flaky-then-passed test does not record a permanent assertion failure.
    private assertionsByTitle = new Map<string, boolean>();
    private durationMs = 0;
    private firstTitle: string | undefined;

    onTestEnd(test: TestCase, result: TestResult): void {
        const title = [...test.titlePath()].slice(2).join(' › ') || test.title;
        this.firstTitle ??= title;
        this.assertionsByTitle.set(title, result.status === 'passed' || result.status === 'skipped');
        this.durationMs += result.duration;
    }

    onEnd(result: FullResult): void {
        if (!this.runId) return;
        const runDir = join(getEvidenceDirSync(), this.runId);
        if (existsSync(join(runDir, 'bundle.json'))) return; // fixture already wrote one

        const bundleSize = measureDistBundle();
        const capture = readCapture(runDir);
        mkdirSync(runDir, {recursive: true});
        writeFileSync(join(runDir, 'bundle.json'), JSON.stringify({
            runId: this.runId,
            journeyId: this.firstTitle ?? 'hand-built',
            startedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
            status: result.status === 'passed' ? 'passed' : 'failed',
            steps: [],
            snapshots: [],
            console: capture.console,
            network: capture.network,
            promptTraces: [],
            actionTraces: [],
            assertions: [...this.assertionsByTitle].map(([id, ok]) => ({id, ok})),
            durationMs: this.durationMs,
            ...(bundleSize ? {bundleSize: bundleSize.bytes, chunks: bundleSize.chunks, bundleSizeSource: 'ui/dist'} : {}),
        }, null, 2) + '\n');
    }
}

interface CaptureEntry { kind?: string; type?: string; text?: string; location?: string; method?: string; url?: string; status?: number }

/** Merge seed()-captured console/network JSONL (TODO46 §3.7) into bundle arrays. */
function readCapture(runDir: string): { console: Array<{type: string; text: string; location?: string | undefined}>; network: Array<{method: string; url: string; status?: number | undefined; blocked?: boolean}> } {
    const file = join(runDir, 'capture.jsonl');
    if (!existsSync(file)) return {console: [], network: []};
    try {
        const entries = readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as CaptureEntry);
        const network: Array<{method: string; url: string; status?: number | undefined; blocked?: boolean}> = [];
        for (const entry of entries) {
            if (entry.kind === 'network' && entry.method && entry.url) network.push({method: entry.method, url: entry.url});
            else if (entry.kind === 'network-status') {
                const found = network.find(n => n.url === entry.url && n.method === entry.method);
                if (found) found.status = entry.status;
            } else if (entry.kind === 'network-failed') {
                const found = network.find(n => n.url === entry.url && n.method === entry.method);
                if (found) found.blocked = true;
            }
        }
        return {
            console: entries.filter(e => e.kind === 'console').map(e => ({type: e.type ?? 'log', text: e.text ?? '', location: e.location})),
            network,
        };
    } catch {
        return {console: [], network: []};
    } finally {
        try { rmSync(file, {force: true}); } catch { /* leftover capture is harmless */ }
    }
}

function measureDistBundle(): {bytes: number; chunks: string[]} | undefined {
    for (const base of [resolve(process.cwd(), 'dist/assets'), resolve(process.cwd(), 'ui/dist/assets')]) {
        try {
            const files = readdirSync(base).filter(f => f.endsWith('.js'));
            if (!files.length) continue;
            return {
                bytes: files.reduce((sum, f) => sum + statSync(join(base, f)).size, 0),
                chunks: files,
            };
        } catch {
            // try next candidate
        }
    }
    return undefined;
}
