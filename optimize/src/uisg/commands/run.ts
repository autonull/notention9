/**
 * UISG Run Command
 * Compile, emit journey test if missing, run it
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph, uiTestIds } from '../cliUtils.js';
import { compileFlow, emitTest, buildOptimize, journeyTestFile, grepFor, dimensionEnv, createRunId, appendRunRecord, runOptimizeTest } from '../commandHelpers.js';
import { getJourney } from '../../registry.js';
import { flowToJourney } from '../toJourney.js';
import { emitManifest } from '../manifest.js';
import { getEvidenceDirSync } from '@notention/core/constants/paths';
import { join } from 'node:path';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

export async function runRun(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const flowId = positionals[0];
    if (!flowId) { console.error('run requires a flowId'); return 1; }
    
    const graph = loadGraph(flags);
    const flow = graph.nodes.find(node => node.id === flowId);
    const registeredId = !flags.has('skeleton') && flow?.type === 'flow' && flow.journey
        && (!!getJourney(flow.journey) || existsSync(journeyTestFile(flow.journey)))
        ? flow.journey
        : undefined;
    const registered = registeredId ? getJourney(registeredId) : undefined;
    const preview = !registered && (flags.has('skeleton') || flow?.type === 'flow')
        ? ensureSkeletonJourney(flowId, graph)
        : undefined;
    
    if (registeredId) console.log(`Journey test ${registeredId}${registered ? ` (${registered.status})` : ''}`);
    if (registered && flow?.type === 'flow') {
        emitManifest(flowId, flowToJourney(graph, flowId, { seed: registered.seed }));
    }
    const spec = registeredId ? undefined : preview ?? compileFlow(flowId, flags);
    if (spec && !preview) {
        const file = resolve(ROOT, 'ui/test/optimize', `${spec.id}.journey.ts`);
        if (!existsSync(file)) console.log(`Emitted ${emitTest(spec, flags)}`);
    }
    const id = registeredId ?? spec!.id;
    
    if (!flags.has('no-build')) {
        const status = await buildOptimize();
        if (status !== 0) return status;
    }
    
    const runId = createRunId();
    console.log(`Running ${id} — run ${runId}`);
    const { status } = runOptimizeTest({ runId, grep: grepFor(id), env: dimensionEnv(flags) });
    console.log(status === 0 ? `PASSED ${id}` : `FAILED ${id}`);
    
    // Record run
    const bundlePath = join(getEvidenceDirSync(), runId, 'bundle.json');
    appendRunRecord({
        flowId,
        runId,
        bundlePath,
        status: status === 0 ? 'passed' : 'failed',
        timestamp: new Date().toISOString(),
        dimensions: {
            viewport: flags.get('viewport'),
            theme: flags.get('theme'),
            profile: flags.get('profile'),
            context: flags.get('context'),
        },
    });
    
    return status ?? 1;
}

// Re-export ensureSkeletonJourney from skeleton.ts for use here
import { ensureSkeletonJourney } from '../skeleton.js';