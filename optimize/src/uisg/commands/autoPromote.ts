/**
 * UISG Auto-Promote Command
 * Promote PASS variants that carry human evidence
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { indexGraph, edgesFrom } from '../query.js';
import { promoteVariant } from '../variants.js';
import { hasVariant } from '../resolve.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, readdirSync } from 'node:fs';

export async function runAutoPromote(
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
    console.log(`Promoting ${decision.promoted.length} variant(s)...`);
    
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
    
    let promotedCount = 0;
    for (const promo of decision.promoted) {
        const [journeyOrFlow, variant] = promo.split('/');
        if (!journeyOrFlow || !variant) {
            console.warn(`Skipping invalid promotion: ${promo}`);
            continue;
        }
        // Resolve journey/flow to surface (handle skeleton journey IDs);
        // surface-variant decisions already carry the surface id.
        let surface = journeyOrFlow.startsWith('surface.') ? journeyOrFlow : journeyToSurface.get(journeyOrFlow);
        if (!surface && journeyOrFlow.startsWith('uisg.skeleton.flow.')) {
            const flowId = journeyOrFlow.slice('uisg.skeleton.flow.'.length);
            surface = journeyToSurface.get(flowId) ?? journeyToSurface.get(`flow.${flowId}`);
        }
        if (!surface) {
            console.warn(`  ⚠️ No surface found for ${journeyOrFlow}, skipping`);
            continue;
        }
        // Check if surface has this variant
        if (!hasVariant(graph.nodes.find(n => n.id === surface) as any, variant)) {
            console.warn(`  ⚠️ Surface ${surface} does not have variant ${variant}, skipping`);
            continue;
        }
        // Find the decision entry for this surface/variant to get metrics and evidence
        const decisionEntry = decision.decisions.find((d: any) => d.surface === journeyOrFlow && d.variant === variant);
        const metrics = decisionEntry?.metrics;
        // Same risk resolution as decide(): graph `risk`, else the reversible
        // presentation default — promoteVariant alone defaults consequential.
        const surfaceNode = graph.nodes.find(n => n.id === surface) as { risk?: string } | undefined;
        const effectRisk = (surfaceNode?.risk === 'normal' || surfaceNode?.risk === 'caution'
            || surfaceNode?.risk === 'destructive' || surfaceNode?.risk === 'consequential')
            ? surfaceNode.risk as 'normal' | 'caution' | 'destructive' | 'consequential'
            : 'normal';
        try {
            const record = promoteVariant(surface, variant, { metrics, evidence: decisionEntry?.evidence, effectRisk });
            console.log(`  ✅ Promoted ${surface}/${variant} (from ${journeyOrFlow})`);
            promotedCount++;
        } catch (e) {
            console.error(`  ❌ Failed to promote ${surface}/${variant} (from ${journeyOrFlow}): ${e}`);
        }
    }
    console.log(`Auto-promotion complete: ${promotedCount}/${decision.promoted.length} promoted`);
    return promotedCount === decision.promoted.length ? 0 : 1;
}