/**
 * UISG Simulate Command
 * Walk the graph; report guards, effects, and blocked branches
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { simulateFlow } from '../simulate.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

export async function runSimulate(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const flowId = positionals[0];
    if (!flowId) {
        console.error('simulate requires a flowId');
        return 1;
    }
    
    const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
    const rawGraph = JSON.parse(readFileSync(file, 'utf8'));
    const graph = rawGraph as UisgGraph;
    const simulation = simulateFlow(graph, flowId, flags.get('conditions')?.split(',') ?? []);
    
    console.log(`Simulate ${flowId}: ${simulation.status}${simulation.reason ? ` (${simulation.reason})` : ''}`);
    for (const step of simulation.steps) {
        const guards = step.guards.map(({ id, satisfied }) => `${id}:${satisfied ? 'satisfied' : 'blocked'}`).join(' ');
        const effects = step.effects.map(({ id, risk, confirmationRequired }) => `${id}:${risk}${confirmationRequired ? '+confirm' : ''}`).join(' ');
        console.log(`  ${step.kind.padEnd(8)} ${step.id}${guards ? `  guards ${guards}` : ''}${effects ? `  effects ${effects}` : ''}`);
    }
    if (flags.has('json')) console.log(JSON.stringify(simulation, null, 2));
    
    return simulation.status === 'missing' ? 1 : 0;
}