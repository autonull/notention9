/**
 * UISG Query Command
 * Query graph nodes by type, status, text, seam, journey, source
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { indexGraph, queryGraph } from '../query.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

export async function runQuery(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
    const rawGraph = JSON.parse(readFileSync(file, 'utf8'));
    const graph = rawGraph as UisgGraph;
    const index = indexGraph(graph);
    
    const matches = queryGraph(index, {
        type: flags.get('type') as any,
        status: flags.get('status') as any,
        text: flags.get('text'),
        seam: flags.get('seam'),
        journey: flags.get('journey'),
        source: flags.get('source'),
    });
    
    if (json) {
        console.log(JSON.stringify(matches, null, 2));
    } else {
        for (const { id, type, status, name } of matches) {
            console.log(`${type.padEnd(10)} ${status.padEnd(9)} ${id.padEnd(32)} ${name}`);
        }
        console.log(`${matches.length} match(es)`);
    }
    
    return 0;
}