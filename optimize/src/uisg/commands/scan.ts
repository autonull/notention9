/**
 * UISG Scan Command
 * Scan codebase for surfaces, navigation, seams, journeys, strategies
 */

import { ROOT } from '../paths.js';
import { scanAll } from '../scan.js';
import { loadGraph, saveGraph } from '../index.js';
import type { Flags } from './types.js';

export async function runScan(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const graph = loadGraph(flags);
    
    console.log('🔍 Scanning codebase for surfaces, navigation, seams, journeys, strategies...');
    const result = scanAll(graph);
    
    if (json) {
        console.log(JSON.stringify(result, null, 2));
    } else {
        console.log(`\n📊 Scan Results`);
        console.log(`   Surfaces found: ${result.surfaces.length}`);
        console.log(`   Navigation: ${result.navigation.length}`);
        console.log(`   Seams found: ${result.seams.length}`);
        console.log(`   Journeys found: ${result.journeys.length}`);
        console.log(`   Strategies found: ${result.strategies.length}`);
        
        if (result.surfaces.length > 0) {
            console.log('\n📋 Surfaces:');
            for (const s of result.surfaces) {
                console.log(`   - ${s.id} (${s.type})`);
            }
        }
    }
    
    const outFile = flags.get('out') ? resolve(ROOT, flags.get('out')!) : 'doc/uisg/graph.json';
    if (!dry) {
        saveGraph(result.graph, outFile);
        console.log(`\n✅ Graph updated: ${outFile}`);
    } else {
        console.log('\n🔍 Dry run - graph not saved');
    }
    
    return 0;
}

import { resolve } from 'node:path';