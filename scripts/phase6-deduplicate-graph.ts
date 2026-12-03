#!/usr/bin/env tsx
/**
 * Phase 6: Remove duplicate graph source (variant.* surface nodes + variantOf edges)
 * Run AFTER human sessions complete and syncVariants() has finalized promoted variants.
 * Keeps only surface.variants property as single source of truth.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { UisgGraph, UisgNode, UisgEdge } from '../optimize/src/uisg/types.js';

const GRAPH_PATH = resolve('doc/uisg/graph.json');

function main(): void {
    const graph = JSON.parse(readFileSync(GRAPH_PATH, 'utf8')) as UisgGraph;

    // 1. Identify variant.* surface nodes to remove
    const variantNodes = graph.nodes.filter(
        (n: UisgNode) => n.type === 'surface' && n.id.startsWith('variant.')
    );
    console.log(`Found ${variantNodes.length} variant.* surface nodes to remove:`);
    for (const node of variantNodes) {
        console.log(`  - ${node.id}: ${node.name}`);
    }

    // 2. Identify variantOf edges to remove
    const variantOfEdges = graph.edges.filter(
        (e: UisgEdge) => e.type === 'variantOf'
    );
    console.log(`\nFound ${variantOfEdges.length} variantOf edges to remove:`);
    for (const edge of variantOfEdges) {
        console.log(`  - ${edge.from} --variantOf--> ${edge.to}`);
    }

    // 3. Identify hyperedges referencing variant.* nodes
    const variantNodeIds = new Set(variantNodes.map((n: UisgNode) => n.id));
    const affectedHyperedges = graph.hyperedges.filter(
        (h: any) => h.nodes.some((id: string) => variantNodeIds.has(id))
    );
    if (affectedHyperedges.length > 0) {
        console.log(`\nFound ${affectedHyperedges.length} hyperedges referencing variant.* nodes:`);
        for (const h of affectedHyperedges) {
            console.log(`  - ${h.id} (${h.type}): ${h.nodes.join(', ')}`);
        }
    }

    // 4. Remove nodes, edges, hyperedges
    const cleanedNodes = graph.nodes.filter(
        (n: UisgNode) => !(n.type === 'surface' && n.id.startsWith('variant.'))
    );
    const cleanedEdges = graph.edges.filter((e: UisgEdge) => e.type !== 'variantOf');
    const cleanedHyperedges = graph.hyperedges.filter(
        (h: any) => !h.nodes.some((id: string) => variantNodeIds.has(id))
    );

    console.log(`\nNode count: ${graph.nodes.length} -> ${cleanedNodes.length}`);
    console.log(`Edge count: ${graph.edges.length} -> ${cleanedEdges.length}`);
    console.log(`Hyperedge count: ${graph.hyperedges.length} -> ${cleanedHyperedges.length}`);

    // 5. Verify surface.variants still contains all data
    const surfaces = cleanedNodes.filter((n: UisgNode) => n.type === 'surface') as any[];
    for (const surface of surfaces) {
        if (surface.variants && Object.keys(surface.variants).length > 0) {
            console.log(`\n${surface.id} has ${Object.keys(surface.variants).length} variants in surface.variants:`);
            for (const [key, variant] of Object.entries(surface.variants)) {
                console.log(`  - ${key}: ${(variant as any).description} [${(variant as any).status}]`);
            }
        }
    }

    // 6. Write back (dry-run first)
    const isDryRun = process.argv.includes('--dry-run');
    if (isDryRun) {
        console.log('\n[DRY RUN] No changes written. Run without --dry-run to apply.');
        return;
    }

    const cleanedGraph: UisgGraph = {
        version: graph.version,
        nodes: cleanedNodes,
        edges: cleanedEdges,
        hyperedges: cleanedHyperedges,
    };

    writeFileSync(GRAPH_PATH, JSON.stringify(cleanedGraph, null, 2) + '\n');
    console.log('\n✅ Graph deduplicated. variant.* nodes and variantOf edges removed.');
    console.log('Run `pnpm uisg check --compile` to verify.');
}

main();