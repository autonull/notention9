/**
 * UISG Inventory Command
 * Graph stats, journey links, seam coverage, variants
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../index.js';
import { buildComponentRegistry } from '../registry.js';
import type { Flags } from './types.js';

export async function runInventory(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const graph = loadGraph(flags);
    const registry = buildComponentRegistry();
    
    const nodesByType = new Map<string, number>();
    for (const node of graph.nodes) {
        nodesByType.set(node.type, (nodesByType.get(node.type) ?? 0) + 1);
    }
    
    const edgesByType = new Map<string, number>();
    for (const edge of graph.edges) {
        edgesByType.set(edge.type, (edgesByType.get(edge.type) ?? 0) + 1);
    }
    
    const journeys = graph.nodes.filter(n => n.type === 'flow' && n.journey).length;
    const surfaces = graph.nodes.filter(n => n.type === 'surface').length;
    const variants = graph.nodes.filter(n => n.type === 'variant').length;
    const seams = graph.nodes.filter(n => n.type === 'seam').length;
    const strategies = graph.nodes.filter(n => n.type === 'strategy').length;
    
    // Seam coverage
    const seamCoverage = new Map<string, number>();
    for (const edge of graph.edges) {
        if (edge.type === 'implements' || edge.type === 'renders') {
            const strategy = graph.nodes.find(n => n.id === edge.from);
            const seam = graph.nodes.find(n => n.id === edge.to);
            if (strategy && seam && seam.type === 'seam') {
                seamCoverage.set(seam.id, (seamCoverage.get(seam.id) ?? 0) + 1);
            }
        }
    }
    
    const uncoveredSeams = graph.nodes
        .filter(n => n.type === 'seam')
        .filter(n => !seamCoverage.has(n.id))
        .map(n => n.id);
    
    const stats = {
        nodes: graph.nodes.length,
        edges: graph.edges.length,
        nodesByType: Object.fromEntries(nodesByType),
        edgesByType: Object.fromEntries(edgesByType),
        journeys,
        surfaces,
        variants,
        seams,
        strategies,
        seamCoverage: {
            total: seamCoverage.size,
            uncovered: uncoveredSeams.length,
            uncoveredList: uncoveredSeams,
        },
        registry: {
            components: registry.components.size,
            seams: registry.seams.size,
            strategies: registry.strategies.size,
        },
    };
    
    if (json) {
        console.log(JSON.stringify(stats, null, 2));
    } else {
        console.log(`\n📊 UISG Inventory`);
        console.log(`   Nodes: ${stats.nodes} (${Object.entries(stats.nodesByType).map(([k, v]) => `${k}:${v}`).join(', ')})`);
        console.log(`   Edges: ${stats.edges} (${Object.entries(stats.edgesByType).map(([k, v]) => `${k}:${v}`).join(', ')})`);
        console.log(`   Journeys: ${journeys} | Surfaces: ${surfaces} | Variants: ${variants} | Seams: ${seams} | Strategies: ${strategies}`);
        console.log(`   Seam Coverage: ${stats.seamCoverage.total}/${seams} covered (${uncoveredSeams.length} uncovered)`);
        if (uncoveredSeams.length > 0) {
            console.log(`   Uncovered: ${uncoveredSeams.join(', ')}`);
        }
        console.log(`   Registry: ${registry.components.size} components, ${registry.seams.size} seams, ${registry.strategies.size} strategies`);
    }
    
    return 0;
}