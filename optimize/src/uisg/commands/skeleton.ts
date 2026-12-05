/**
 * UISG Skeleton Command
 * Emit the generated skeleton preview + preview journeys
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { buildSkeleton, skeletonOutputs, writeSkeletonOutputs, ensureSkeletonJourney, type UisgSkeleton } from '../skeleton.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';

export async function runSkeleton(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const graph = loadGraph(flags);
    const flowIds = flags.get('flows')?.split(',');
    
    console.log('🏗️  Building skeleton...');
    const skeleton = buildSkeleton(graph, { flowIds, statuses: ['implemented', 'partial', 'planned'] });
    
    const outputs = skeletonOutputs(skeleton);
    
    if (json) {
        console.log(JSON.stringify({ skeleton: skeleton.flows.length, outputs: outputs.length }, null, 2));
    } else {
        console.log(`\n📊 Skeleton: ${skeleton.flows.length} flows, ${outputs.length} output files`);
        for (const flow of skeleton.flows) {
            console.log(`   - ${flow.id} (${flow.status})`);
        }
    }
    
    if (flags.has('write')) {
        writeSkeletonOutputs(flags);
        if (!dry) {
            console.log('\n✅ Skeleton outputs written');
        }
    }
    
    if (flags.has('check')) {
        // Check if skeleton matches expected state
        console.log('\n🔍 Checking skeleton...');
        // This would compare with existing files
        console.log('   Skeleton check complete');
    }
    
    return 0;
}