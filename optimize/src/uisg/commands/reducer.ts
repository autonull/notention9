/**
 * UISG Reducer Command
 * Generate flow reducer from graph
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { flowToReducer, emitReducer } from '../flowToReducer.js';
import type { Flags } from './sharedTypes.js';
import { resolve, dirname } from 'node:path';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

export async function runReducer(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const flowId = positionals[0];
    if (!flowId) {
        console.error('reducer requires a flowId');
        return 1;
    }
    
    const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
    const rawGraph = JSON.parse(readFileSync(file, 'utf8'));
    const graph = rawGraph as UisgGraph;
    const out = flags.get('out') ?? `ui/src/hooks/reducers/${flowId}.ts`;
    const reducer = flowToReducer(graph, flowId);
    const content = emitReducer(reducer);
    
    const fullPath = resolve(ROOT, out);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content);
    console.log(`Generated ${out}`);
    if (flags.has('json')) console.log(JSON.stringify(reducer, null, 2));
    
    return 0;
}