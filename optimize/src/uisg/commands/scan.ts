/**
 * UISG Scan Command
 * Scan codebase for surfaces, navigation, seams, journeys, strategies
 */

import { ROOT } from '../paths.js';
import { scanAll, type ScanResult, type ScannedSurface } from '../scan.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

export async function runScan(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    console.log('🔍 Scanning codebase for surfaces, navigation, seams, journeys, strategies...');
    const result = scanAll();
    
    if (json) {
        console.log(JSON.stringify(result, null, 2));
    } else {
        console.log(`\n📊 Scan Results`);
        console.log(`   Surfaces found: ${result.surfaces.length}`);
        console.log(`   Navigation: ${result.navigation.length}`);
        console.log(`   Seams found: ${result.seams.length}`);
        console.log(`   Journeys found: ${result.journeys.length}`);
        console.log(`   Strategies found: ${result.strategies.length}`);
        console.log(`   Components: ${result.components.length}`);
        console.log(`   Taxonomy: ${result.taxonomy.length}`);
        console.log(`   Golden Cases: ${result.goldenCases.length}`);
        console.log(`   Loop Runs: ${result.loopRuns.length}`);
        
        if (result.surfaces.length > 0) {
            console.log('\n📋 Surfaces:');
            for (const s of result.surfaces) {
                console.log(`   - ${s.id} (${s.component})`);
            }
        }
    }
    
    const outFile = flags.get('out') ? resolve(ROOT, flags.get('out')!) : 'doc/uisg/scan.json';
    if (!dry) {
        writeFileSync(outFile, JSON.stringify(result, null, 2) + '\n');
        console.log(`\n✅ Scan results written: ${outFile}`);
    } else {
        console.log('\n🔍 Dry run - results not saved');
    }
    
    return 0;
}