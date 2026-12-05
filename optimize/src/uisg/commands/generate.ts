/**
 * UISG Generate Command
 * Generate surface component + test + props schema
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph, type UisgSurface } from '../cliUtils.js';
import { generateSurface, generateAllSurfaces, checkParity, checkAllParity, staleGeneratedSurfaces } from '../codegen.js';
import type { Flags } from './sharedTypes.js';
import type { TemplateTarget } from '../templates/render.js';
import { resolve } from 'node:path';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

export async function runGenerate(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    if (flags.has('check')) {
        const graph = loadGraph(flags);
        const stale = staleGeneratedSurfaces(graph);
        console.log(stale.length ? `${stale.length} stale generated artifact(s)` : 'Generated artifacts current');
        return stale.length ? 1 : 0;
    }
    if (flags.has('parity')) {
        const graph = loadGraph(flags);
        const surfaceId = flags.get('surface');
        const all = flags.has('all');
        const results = surfaceId 
            ? (() => {
                const surface = graph.nodes.find(n => n.id === surfaceId && n.type === 'surface');
                if (!surface) return [];
                return [checkParity(surface as UisgSurface, graph)];
              })()
            : all
                ? checkAllParity(graph)
                : checkAllParity(graph);
        
        let failed = false;
        for (const r of results) {
            console.log(`\n=== Parity Check: ${r.surfaceId} ===`);
            console.log(`  Deterministic: ${r.deterministic ? 'YES' : 'NO'}`);
            console.log(`  Has Original: ${r.hasOriginal ? 'YES' : 'NO'}`);
            if (r.hasOriginal) {
                console.log(`  Original Matches: ${r.originalMatches ? 'YES' : 'NO'}`);
            }
            if (r.differences.length > 0) {
                console.log(`  Differences:`);
                for (const d of r.differences) {
                    console.log(`    - ${d}`);
                }
            }
            if (!r.deterministic) failed = true;
        }
        console.log(`\n${failed ? 'PARITY CHECK FAILED' : 'PARITY CHECK PASSED'}`);
        return failed ? 1 : 0;
    }
    
    const graph = loadGraph(flags);
    const surfaceId = flags.get('surface');
    const all = flags.has('all');
    const dryRun = flags.has('dry-run');
    const changed = flags.has('changed');
    const target = flags.get('target') as TemplateTarget | undefined;
    const variant = flags.get('variant');
    
    if (!target) {
        console.error('generate --surface/--all requires --target=react|html|json');
        return 1;
    }
    
    if (surfaceId) {
        const foundSurface = graph.nodes.find(n => n.id === surfaceId && n.type === 'surface');
        if (!foundSurface) {
            console.error(`Surface ${surfaceId} not found`);
            return 1;
        }
        const surface = foundSurface as UisgSurface;
        if (surface.seam) {
            console.error(`Surface ${surfaceId} has seam="${surface.seam}" - skipping (strategy-backed)`);
            return 1;
        }
        if (variant && !surface.variants?.[variant]) {
            console.error(`Surface ${surfaceId} does not have variant "${variant}"`);
            return 1;
        }
        const options = { target, dryRun, variant };
        if (dryRun) {
            const result = generateSurface(surface, graph, options);
            console.log(`DRY RUN - Would generate:`);
            console.log(`  Component: ${result.path}`);
            console.log(`  Test: ${result.testPath}`);
            console.log(`  PropsSchema: ${result.propsSchemaPath}`);
            if (variant) console.log(`  Variant: ${variant}`);
            console.log(`\n--- Component preview (first 100 lines) ---`);
            console.log(result.content.split('\n').slice(0, 100).join('\n'));
            return 0;
        }
        const result = generateSurface(surface, graph, options);
        console.log(`Generated ${result.path}${variant ? ` (variant: ${variant})` : ''}`);
        console.log(`Generated ${result.testPath}`);
        console.log(`Generated ${result.propsSchemaPath}`);
        return 0;
    }
    
    if (all) {
        let targets = graph.nodes.filter(n => n.type === 'surface' && !n.seam && 
            (n.status === 'implemented' || n.status === 'partial' || n.status === 'planned')) as any[];
        
        if (changed) {
            const parityResults = checkAllParity(graph, undefined, variant);
            const changedSurfaceIds = parityResults
                .filter(r => !r.deterministic)
                .map(r => r.surfaceId);
            targets = targets.filter(s => changedSurfaceIds.includes(s.id));
            console.log(`Changed surfaces: ${changedSurfaceIds.join(', ') || 'none'}`);
        }
        
        const results = [];
        for (const surface of targets) {
            if (variant && !surface.variants?.[variant]) continue;
            try {
                const result = dryRun
                    ? generateSurface(surface, graph, { target, dryRun: true, variant })
                    : generateSurface(surface, graph, { target, variant });
                results.push(result);
            } catch (e) {
                console.error(`Failed to generate ${surface.id}: ${e}`);
            }
        }
        console.log(`Generated ${results.length} surface(s)${variant ? ` (variant: ${variant})` : ''}`);
        for (const r of results) {
            console.log(`  ${r.path}`);
            console.log(`  ${r.testPath}`);
            console.log(`  ${r.propsSchemaPath}`);
        }
        return 0;
    }
    
    const surfaces = generateAllSurfaces(graph, target);
    console.log(`Generated ${surfaces.length} surface(s)`);
    for (const r of surfaces) {
        console.log(`  ${r.path}`);
        console.log(`  ${r.testPath}`);
        console.log(`  ${r.propsSchemaPath}`);
    }
    return 0;
}