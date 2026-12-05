/**
 * UISG Regressions Command
 * Apply seeded regressions; every expected finding must fire
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { loadRegressionCatalogue, runSeededRegressions } from '../regressions.js';
import { getAllJourneys } from '../../registry.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';

export async function runRegressions(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const graph = loadGraph(flags);
    const catalogue = loadRegressionCatalogue();
    const outcomes = runSeededRegressions(graph, catalogue, new Set(getAllJourneys().map(({ id }) => id)));
    for (const outcome of outcomes) {
        console.log(`  [${outcome.detected ? 'OK' : 'MISS'}] ${outcome.seedId} (${outcome.family}) -> ${outcome.expectedCode}`);
    }
    const missed = outcomes.filter(outcome => !outcome.detected);
    console.log(`Seeded regressions: ${outcomes.length - missed.length}/${outcomes.length} detected`);
    return missed.length ? 1 : 0;
}