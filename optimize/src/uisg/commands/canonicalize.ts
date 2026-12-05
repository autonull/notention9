/**
 * UISG Canonicalize Command
 * Canonicalize graph; verify round-trip
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph, saveGraph } from '../cliUtils.js';
import { canonicalize, graphHash, roundTripTest } from '../canonicalize.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';

export async function runCanonicalize(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const graph = loadGraph(flags);
    const canonical = canonicalize(graph);
    if (!dry) saveGraph(canonical);
    console.log(`Canonicalized: ${graphHash(canonical)}`);
    if (flags.has('check-roundtrip')) {
        const ok = roundTripTest(canonical);
        console.log(ok ? 'Round-trip OK' : 'Round-trip FAILED');
        return ok ? 0 : 1;
    }
    return 0;
}