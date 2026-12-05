/**
 * UISG Sync Command
 * Compare graph with code; propose repairs (dry-run by default)
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph, saveGraph } from '../cliUtils.js';
import { syncGraphWithCode, syncReadmeCounts } from '../sync.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';

export async function runSync(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const graph = loadGraph(flags);
    const apply = flags.has('apply');
    const result = syncGraphWithCode(graph, apply);
    console.log(`Graph vs Code Sync Report`);
    console.log(`========================`);
    console.log(`Surfaces:  graph=${result.stats.graphSurfaces} scan=${result.stats.scanSurfaces}`);
    console.log(`Navigation: graph=${result.stats.graphNavigation} scan=${result.stats.scanNavigation}`);
    console.log(`Seams:     graph=${result.stats.graphSeams} scan=${result.stats.scanSeams}`);
    console.log(`Journeys:  graph=${result.stats.graphJourneys} scan=${result.stats.scanJourneys}`);
    console.log(`Strategies: graph=${result.stats.graphStrategies} scan=${result.stats.scanStrategies}`);
    console.log();
    console.log(`Proposals: ${result.proposals.length}`);
    for (const p of result.proposals) {
        console.log(`  [${p.severity.toUpperCase()}] ${p.type}: ${p.description}`);
        console.log(`    Fix: ${p.suggestedChange}`);
    }
    if (apply) {
        saveGraph(graph);
        syncReadmeCounts(graph);
        console.log(`Applied proposals; graph and README counts saved`);
    }
    return result.proposals.some(p => p.severity === 'error') ? 1 : 0;
}