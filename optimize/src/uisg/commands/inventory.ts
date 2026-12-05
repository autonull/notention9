/**
 * UISG Inventory Command
 * Graph stats, journey links, seam coverage, variants
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { buildComponentRegistry } from '../registry.js';
import type { Flags } from './sharedTypes.js';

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
    
    const journeys = graph.nodes.filter(n => n.type === 'flow' && 'journey' in n && n.journey).length;
    const surfaces = graph.nodes.filter(n => n.type === 'surface').length;
    const predicates = graph.nodes.filter(n => n.type === 'predicate').length;
    const effects = graph.nodes.filter(n => n.type === 'effect').length;
    const capabilities = graph.nodes.filter(n => n.type === 'capability').length;
    const intents = graph.nodes.filter(n => n.type === 'intent').length;
    const steps = graph.nodes.filter(n => n.type === 'step').length;
    const flows = graph.nodes.filter(n => n.type === 'flow').length;
    
    // Seam coverage - check capability -> seam edges
    const seamCoverage = new Map<string, number>();
    for (const edge of graph.edges) {
        if (edge.type === 'uses' || edge.type === 'renders') {
            const fromNode = graph.nodes.find(n => n.id === edge.from);
            const toNode = graph.nodes.find(n => n.id === edge.to);
            if (fromNode && toNode && (toNode.type === 'capability' || toNode.type === 'effect' || toNode.type === 'predicate')) {
                seamCoverage.set(toNode.id, (seamCoverage.get(toNode.id) ?? 0) + 1);
            }
        }
    }
    
    const uncoveredCapabilities = graph.nodes
        .filter(n => n.type === 'capability')
        .filter(n => !seamCoverage.has(n.id))
        .map(n => n.id);
    
    const stats = {
        nodes: graph.nodes.length,
        edges: graph.edges.length,
        nodesByType: Object.fromEntries(nodesByType),
        edgesByType: Object.fromEntries(edgesByType),
        journeys,
        surfaces,
        capabilities,
        intents,
        predicates,
        effects,
        steps,
        flows,
        seamCoverage: {
            total: seamCoverage.size,
            uncovered: uncoveredCapabilities.length,
            uncoveredList: uncoveredCapabilities,
        },
        registry: {
            components: registry.components.size,
            predicates: registry.predicates.size,
            effects: registry.effects.size,
            actions: registry.actions.size,
        },
    };
    
    if (json) {
        console.log(JSON.stringify(stats, null, 2));
    } else {
        console.log(`\n📊 UISG Inventory`);
        console.log(`   Nodes: ${stats.nodes} (${Object.entries(stats.nodesByType).map(([k, v]) => `${k}:${v}`).join(', ')})`);
        console.log(`   Edges: ${stats.edges} (${Object.entries(stats.edgesByType).map(([k, v]) => `${k}:${v}`).join(', ')})`);
        console.log(`   Journeys: ${journeys} | Surfaces: ${surfaces} | Flows: ${flows} | Capabilities: ${capabilities} | Intents: ${intents} | Predicates: ${predicates} | Effects: ${effects} | Steps: ${steps}`);
        console.log(`   Capability Coverage: ${stats.seamCoverage.total}/${capabilities} covered (${uncoveredCapabilities.length} uncovered)`);
        if (uncoveredCapabilities.length > 0) {
            console.log(`   Uncovered: ${uncoveredCapabilities.join(', ')}`);
        }
        console.log(`   Registry: ${registry.components.size} components, ${registry.predicates.size} predicates, ${registry.effects.size} effects, ${registry.actions.size} actions`);
    }
    
    return 0;
}