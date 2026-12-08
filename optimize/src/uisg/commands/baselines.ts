/**
 * UISG Baselines Command
 * Manage per-journey baselines (doc/uisg/baselines/)
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { loadBaselines, updateBaseline } from '../decide.js';
import { loadMatrixResult } from '../report.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

export async function runBaselines(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const [action, journey, variant] = positionals;
    switch (action) {
        case 'list': {
            const baselines = loadBaselines();
            if (!baselines.size) { console.log('No baselines'); return 0; }
            for (const [key, baseline] of baselines) {
                console.log(`${key}: ${baseline.sampleCount} samples, updated ${baseline.updatedAt}`);
            }
            return 0;
        }
        case 'show': {
            if (!journey) { console.error('baselines show requires <journey> [variant]'); return 1; }
            const baselines = loadBaselines();
            const key = variant ? `${journey}/${variant}` : journey;
            const baseline = baselines.get(key);
            if (!baseline) { console.error(`Baseline not found: ${key}`); return 1; }
            console.log(JSON.stringify(baseline, null, 2));
            return 0;
        }
        case 'update': {
            if (!journey) { console.error('baselines update requires <journey> [variant] --matrix <runId>'); return 1; }
            const matrixFile = flags.get('matrix');
            if (!matrixFile) { console.error('baselines update requires --matrix <runId>'); return 1; }
            const extractRunId = (file: string) => {
                const match = file.match(/matrix-([^/]+)\.json$/);
                return match ? match[1]! : file.replace(/^.*matrix-/, '').replace(/\.json$/, '');
            };
            const matrixResult = loadMatrixResult(extractRunId(matrixFile));
            if (!matrixResult) { console.error(`Matrix file not found: ${matrixFile}`); return 1; }
            const cell = matrixResult.cells.find(c => c.journey === journey && c.variant === variant);
            if (!cell) { console.error(`Cell not found: ${journey}/${variant ?? 'default'}`); return 1; }
            const baseline = updateBaseline(journey, variant, cell.metrics, cell.visualPass);
            console.log(`Updated baseline for ${journey}/${variant ?? 'default'}: ${baseline.sampleCount} samples`);
            return 0;
        }
        default:
            console.error(`Unknown baselines action: ${action ?? '(none)'}`);
            return 1;
    }
}