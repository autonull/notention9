/**
 * UISG Compare Command
 * Diff two evidence bundles (run dirs or bundle.json files)
 */

import { ROOT } from '../paths.js';
import { compareBundles } from '../compare.js';
import type { EvidenceBundle } from '../../evidence.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

export async function runCompare(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const [pathA, pathB] = positionals;
    if (!pathA || !pathB) { console.error('compare requires two bundle paths'); return 1; }
    const load = (path: string): EvidenceBundle => {
        const file = resolve(ROOT, path);
        return JSON.parse(readFileSync(file.endsWith('.json') ? file : join(file, 'bundle.json'), 'utf8'));
    };
    const comparison = compareBundles(load(pathA), load(pathB));
    for (const side of [comparison.a, comparison.b])
        console.log(`${side.journeyId} (${side.runId}): ${side.status}, ${side.steps} steps, ${side.durationMs}ms, failed: ${side.failedAssertions.join(', ') || 'none'}`);
    console.log(`delta(b-a): ${comparison.durationDeltaMs}ms${comparison.kindMismatch ? ' — step kinds differ, not directly comparable' : ''}`);
    for (const { index, kindA, kindB, deltaMs } of comparison.stepDeltas)
        console.log(`  ${index}: ${kindA ?? '-'} -> ${kindB ?? '-'} ${deltaMs >= 0 ? '+' : ''}${deltaMs}ms`);
    return 0;
}

import { join } from 'node:path';