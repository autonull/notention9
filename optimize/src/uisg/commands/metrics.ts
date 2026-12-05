/**
 * UISG Metrics Command
 * Ingest friction, latency, probe, eval, drift -> doc/uisg/metrics.json
 */

import { ROOT } from '../paths.js';
import { collectMetrics } from '../metrics.js';
import type { Flags } from './sharedTypes.js';

export async function runMetrics(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const days = parseInt(flags.get('days') ?? '7', 10);
    const metrics = collectMetrics(days);
    console.log(`Metrics collected (last ${days} days):`);
    console.log(`  friction entries: ${metrics.friction.length}`);
    console.log(`  loop latency runs: ${metrics.loopLatency.length}`);
    console.log(`  probe entries: ${metrics.probe.length}`);
    console.log(`  eval:match entries: ${metrics.evalMatch.length}`);
    console.log(`  ux-evaluate entries: ${metrics.uxEvaluate.length}`);
    console.log(`  drift findings: ${metrics.driftFindings.length}`);
    console.log(`  failing assertions: ${metrics.failingAssertions.length}`);
    console.log(`Written to doc/uisg/metrics.json`);
    return 0;
}