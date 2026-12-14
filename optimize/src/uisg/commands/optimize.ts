/**
 * UISG Optimize Command
 * Run full pipeline: scan, generate, types, check (types derive from
 * generated components, so they emit after generation)
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { writeSeamProps } from '../seamProps.js';
import { writeComponentMap } from '../componentMap.js';
import { writeSelectionData } from '../selectionData.js';
import { scanAll } from '../scan.js';
import { generateSurface, checkAllParity } from '../codegen.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

export async function runOptimize(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const dryRun = flags.has('dry-run');
    const changed = flags.has('changed');
    const jsonOut = flags.has('json');
    const contextId = flags.get('context');
    
    let contextProfile = null;
    if (contextId) {
        const { getProfile } = await import('../contexts.js');
        contextProfile = getProfile(contextId);
        if (!contextProfile) {
            console.error(`Context profile "${contextId}" not found`);
            return 1;
        }
        console.log(`Using context profile: ${contextProfile.name} (${contextProfile.id})`);
    }
    
    console.log('=== UISG Optimize Pipeline ===');
    const startTime = Date.now();
    
    const results: PipelineResults = {
        timestamp: new Date().toISOString(),
        stages: {},
        totalDurationMs: 0,
        context: contextProfile?.id ?? 'default',
    };
    
    // Stage 1: Scan
    console.log('\n[1/4] Scanning codebase...');
    const scanStart = Date.now();
    try {
        const scanResult = scanAll();
        if (!dryRun) {
            writeFileSync(resolve(ROOT, 'doc/uisg/scan.json'), JSON.stringify(scanResult, null, 2));
        }
        results.stages.scan = { 
            status: 'ok', 
            durationMs: Date.now() - scanStart,
            surfaces: scanResult.surfaces.length,
            strategies: scanResult.strategies.length,
        };
        console.log(`  ✓ ${scanResult.surfaces.length} surfaces, ${scanResult.strategies.length} strategies`);
    } catch (e) {
        results.stages.scan = { status: 'error', error: String(e), durationMs: Date.now() - scanStart };
        console.error('  ✗ Scan failed:', e);
        return 1;
    }
    
    // Stage 2: Generate
    console.log('\n[2/4] Generating surfaces...');
    const genStart = Date.now();
    try {
        const graph = loadGraph(flags);
        const surfaces = graph.nodes.filter(n => n.type === 'surface' && !n.seam) as any[];
        
        let targets = surfaces.filter(s => s.status === 'implemented' || s.status === 'partial' || s.status === 'planned');
        
        if (changed) {
            // Only generate surfaces where source has changed since last generation
            const parityResults = checkAllParity(graph);
            const changedSurfaceIds = parityResults
                .filter(r => !r.deterministic)
                .map(r => r.surfaceId);
            targets = targets.filter(s => changedSurfaceIds.includes(s.id));
            console.log(`  Changed surfaces: ${changedSurfaceIds.join(', ') || 'none'}`);
        }
        
        // Apply context profile filtering
        if (contextProfile) {
            console.log(`  Context: ${contextProfile.viewport} / ${contextProfile.theme} / ${contextProfile.modality} / profile=${contextProfile.profile}`);
            console.log(`  A11y constraints: ${contextProfile.a11yConstraints.join(', ') || 'none'}`);
        }
        
        let generated = 0;
        if (!dryRun) {
            for (const surface of targets) {
                try {
                    generateSurface(surface, graph, { target: 'react' });
                    generated++;
                } catch (e) {
                    console.error(`  ✗ ${surface.id}: ${e}`);
                }
            }
        } else {
            generated = targets.length;
            console.log(`  Would generate ${targets.length} surface(s)`);
        }
        
        results.stages.generate = { 
            status: 'ok', 
            durationMs: Date.now() - genStart,
            generated,
            totalTargets: targets.length,
        };
        console.log(`  ✓ ${generated} surface(s) generated`);
    } catch (e) {
        results.stages.generate = { status: 'error', error: String(e), durationMs: Date.now() - genStart };
        console.error('  ✗ Generation failed:', e);
        return 1;
    }
    
    // Stage 3: Types
    console.log('\n[3/4] Generating types (seamProps + componentMap + selectionData)...');
    const typesStart = Date.now();
    try {
        writeSeamProps();
        writeComponentMap();
        writeSelectionData();
        results.stages.types = { status: 'ok', durationMs: Date.now() - typesStart };
        console.log('  ✓ seamProps.ts');
        console.log('  ✓ componentMap.ts');
        console.log('  ✓ selectionData.ts');
    } catch (e) {
        results.stages.types = { status: 'error', error: String(e), durationMs: Date.now() - typesStart };
        console.error('  ✗ Types generation failed:', e);
        return 1;
    }
    
    // Stage 4: Check
    console.log('\n[4/4] Running verification checks...');
    const checkStart = Date.now();
    try {
        const { spawnSync } = await import('node:child_process');
        const checkResult = spawnSync('pnpm', ['uisg:check'], { cwd: ROOT, stdio: 'inherit', encoding: 'utf8' });
        if (checkResult.status !== 0) {
            throw new Error(`uisg:check failed with exit code ${checkResult.status}`);
        }
        results.stages.check = { status: 'ok', durationMs: Date.now() - checkStart };
        console.log('  ✓ uisg:check passed');
    } catch (e) {
        results.stages.check = { status: 'error', error: String(e), durationMs: Date.now() - checkStart };
        console.error('  ✗ Check failed:', e);
        return 1;
    }
    
    const totalDuration = Date.now() - startTime;
    results.totalDurationMs = totalDuration;
    
    if (!dryRun) {
        writeFileSync(resolve(ROOT, 'doc/uisg/optimize-summary.json'), JSON.stringify(results, null, 2));
        console.log('\n📄 Summary written to doc/uisg/optimize-summary.json');
    }
    
    if (jsonOut) {
        console.log('\n' + JSON.stringify(results, null, 2));
    }
    
    console.log(`\n✅ Pipeline completed in ${totalDuration}ms`);
    return 0;
}

interface StageResult {
    status: 'ok' | 'error';
    durationMs: number;
    error?: string | undefined;
    surfaces?: number | undefined;
    strategies?: number | undefined;
    generated?: number | undefined;
    totalTargets?: number | undefined;
}

interface PipelineResults {
    timestamp: string;
    stages: Record<string, StageResult>;
    totalDurationMs: number;
    context?: string | undefined;
}