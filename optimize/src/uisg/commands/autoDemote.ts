/**
 * UISG Auto-Demote Command
 * Demote promoted variants that no longer pass decision criteria (drift detection)
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { indexGraph, edgesFrom } from '../query.js';
import { rollbackVariant, listVariants } from '../variants.js';
import { hasVariant } from '../resolve.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

export async function runAutoDemote(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const decisionRunId = flags.get('decision');
    let decisionFile: string;
    if (decisionRunId) {
        decisionFile = resolve(ROOT, `doc/uisg/decision-${decisionRunId}.json`);
    } else {
        // Find latest decision file
        const files = readdirSync(resolve(ROOT, 'doc/uisg'))
            .filter(f => f.startsWith('decision-') && f.endsWith('.json'))
            .sort()
            .reverse();
        if (files.length === 0) {
            console.error('No decision files found');
            return 1;
        }
        decisionFile = resolve(ROOT, `doc/uisg/${files[0]}`);
    }
    const decision = JSON.parse(readFileSync(decisionFile, 'utf8'));
    console.log(`Using decision: ${decision.runId}`);
    
    // Find promoted variants that are now FAIL or REGRESS
    const toDemote = decision.decisions
        .filter((d: any) => (d.status === 'FAIL' || d.status === 'REGRESS') && d.evidenceStatus !== 'promotable')
        .map((d: any) => ({ journeyOrFlow: d.surface, variant: d.variant, status: d.status, reasons: d.hardGateFailures.concat(d.evidenceReasons) }));
    
    if (toDemote.length === 0) {
        console.log('No promoted variants to demote (no drift detected)');
        return 0;
    }
    
    console.log(`Found ${toDemote.length} promoted variant(s) with drift:`);
    for (const d of toDemote) {
        console.log(`  ${d.journeyOrFlow}/${d.variant}: ${d.status} — ${d.reasons.join(', ')}`);
    }
    
    if (dry) {
        console.log('Dry run — no changes made');
        return 0;
    }
    
    // Load graph to resolve journey/flow -> surface
    const graph = loadGraph(flags);
    const { indexGraph, edgesFrom } = await import('../query.js');
    const index = indexGraph(graph);
    
    // Build map: journey/flow -> surface
    const journeyToSurface = new Map<string, string>();
    for (const node of graph.nodes) {
        if (node.type === 'flow') {
            const contained = new Set(edgesFrom(index, node.id, 'contains').map(({ to }) => to));
            for (const stepId of contained) {
                const rendered = edgesFrom(index, stepId, 'renders').map(({ to }) => to);
                for (const surfaceId of rendered) {
                    const surface = index.byId.get(surfaceId);
                    if (surface?.type === 'surface') {
                        journeyToSurface.set(node.id, surfaceId);
                        if (node.journey) journeyToSurface.set(node.journey, surfaceId);
                    }
                }
            }
        }
    }
    
    let demotedCount = 0;
    for (const d of toDemote) {
        const { journeyOrFlow, variant } = d;
        // Resolve journey/flow to surface (handle skeleton journey IDs)
        let surface = journeyToSurface.get(journeyOrFlow);
        if (!surface && journeyOrFlow.startsWith('uisg.skeleton.flow.')) {
            const flowId = journeyOrFlow.slice('uisg.skeleton.flow.'.length);
            surface = journeyToSurface.get(flowId) ?? journeyToSurface.get(`flow.${flowId}`);
        }
        if (!surface) {
            console.warn(`  ⚠️ No surface found for ${journeyOrFlow}, skipping`);
            continue;
        }
        // Check if surface has this variant and it's currently promoted
        const surfaceNode = graph.nodes.find(n => n.id === surface && n.type === 'surface');
        if (!surfaceNode || !hasVariant(surfaceNode as any, variant)) {
            console.warn(`  ⚠️ Surface ${surface} does not have variant ${variant}, skipping`);
            continue;
        }
        // Check if variant is currently promoted in variants.json
        const variantRecords = listVariants({ surface, status: 'promoted' });
        const isPromoted = variantRecords.some(r => r.id === variant);
        if (!isPromoted) {
            console.log(`  ℹ️ ${surface}/${variant} is not promoted (status: ${variantRecords.find(r => r.id === variant)?.status ?? 'unknown'}), skipping`);
            continue;
        }
        
        try {
            const record = rollbackVariant(surface, variant);
            console.log(`  ✅ Demoted ${surface}/${variant} to candidate (from ${journeyOrFlow}) — ${d.reasons.join(', ')}`);
            demotedCount++;
        } catch (e) {
            console.error(`  ❌ Failed to demote ${surface}/${variant} (from ${journeyOrFlow}): ${e}`);
        }
    }
    
    console.log(`Auto-demotion complete: ${demotedCount}/${toDemote.length} demoted`);
    return demotedCount === toDemote.length ? 0 : 1;
}