import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import type { UisgGraph, UisgNode } from './types.js';
import { ROOT } from './paths.js';
import { EFFECT_ACTIONS } from '@notention/core';


/**
 * Graph metrics with a real collector (see metrics.ts collectGraphMetrics).
 * An `implemented` metric node must appear here; planned/candidate nodes
 * are targets that may not have a collector yet.
 */
export const METRIC_COLLECTORS: Record<string, { unit: string; source: string }> = {
    'bundle-size': { unit: 'KB', source: 'matrix cell metrics.bundleSizeKb' },
    'load-time': { unit: 'ms', source: 'matrix cell durationMs' },
    'settings-task-time': { unit: 's', source: 'matrix settings-journey metrics.taskTimeMs' },
    'a11y-critical-violations': { unit: 'count', source: 'axe-audit.jsonl (axe-audit.spec.ts)' },
    'a11y-serious-violations': { unit: 'count', source: 'axe-audit.jsonl (axe-audit.spec.ts)' },
    // Help analytics (exported from browser during matrix runs)
    'topic-completion-rate': { unit: 'ratio', source: 'help-analytics.jsonl (progressStore analytics)' },
    'return-rate': { unit: 'ratio', source: 'help-analytics.jsonl (progressStore analytics)' },
    'search-success-rate': { unit: 'ratio', source: 'help-analytics.jsonl (progressStore analytics)' },
    'video-completion-rate': { unit: 'ratio', source: 'help-analytics.jsonl (progressStore analytics)' },
    'interactive-demo-completion': { unit: 'ratio', source: 'help-analytics.jsonl (progressStore analytics)' },
    'contextual-trigger-relevance': { unit: 'ratio', source: 'help-analytics.jsonl (progressStore analytics)' },
    'feedback-positive-rate': { unit: 'ratio', source: 'help-analytics.jsonl (progressStore analytics)' },
    // Settings export/import (exported from browser during matrix runs)
    'settings-export-import-success': { unit: 'ratio', source: 'settings-metrics.jsonl (useMetrics queue)' },
};

export interface ComponentRegistry {
    components: Map<string, { file: string; exports: string[] }>;
    duplicates: string[];
    predicates: Map<string, { registryId: string; expression: string; file: string }>;
    effects: Map<string, { registryId: string; reversibility: string; risk: string; confirmationRequired: boolean; file: string }>;
    actions: Map<string, { file: string; type: 'click' | 'fill' | 'press' | 'select' }>;
}

export function buildComponentRegistry(): ComponentRegistry {
    const registry: ComponentRegistry = {
        components: new Map(),
        duplicates: [],
        predicates: new Map(),
        effects: new Map(),
        actions: new Map(),
    };

    // Scan UI components
    scanComponents(resolve(ROOT, 'ui/src'), registry);

    // Scan UISG graph for predicates and effects (not components - those come from source only)
    const graph = loadGraph();
    for (const node of graph.nodes) {
        if (node.type === 'predicate') {
            registry.predicates.set(node.registryId, {
                registryId: node.registryId,
                expression: node.expression,
                file: node.source?.[0] ?? '',
            });
        }
        if (node.type === 'effect') {
            registry.effects.set(node.registryId, {
                registryId: node.registryId,
                reversibility: node.reversibility,
                risk: node.risk,
                confirmationRequired: node.confirmationRequired,
                file: node.source?.[0] ?? '',
            });
        }
    }

    return registry;
}

function scanComponents(dir: string, registry: ComponentRegistry): void {
    if (!statSync(dir).isDirectory()) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            scanComponents(path, registry);
        } else if (/\.tsx?$/.test(entry.name)) {
            const source = readFileSync(path, 'utf8');
            // Extract component exports
            const exportMatches = source.matchAll(/export\s+(?:const|function|class)\s+(\w+)/g);
            for (const match of exportMatches) {
                const name = match[1]!;
                if (name[0]! === name[0]!.toUpperCase()) {
                    if (registry.components.has(name)) registry.duplicates.push(name);
                    else registry.components.set(name, { file: path, exports: [name] });
                }
            }
        }
    }
}

function loadGraph(): UisgGraph {
    const file = resolve(ROOT, 'doc/uisg/graph.json');
    const content = readFileSync(file, 'utf8');
    return JSON.parse(content) as UisgGraph;
}

export function validateAgainstRegistry(
    graph: UisgGraph,
    registry: ComponentRegistry
): { ok: boolean; errors: string[] } {
    const errors: string[] = [];
    const surfaceIds = new Set<string>();
    const components = new Map<string, string>();

    for (const node of graph.nodes) {
        if (node.type === 'surface') {
            if (surfaceIds.has(node.id)) errors.push(`Duplicate surface id ${node.id}`);
            surfaceIds.add(node.id);
            if (node.component) {
                const first = components.get(node.component);
                if (first) errors.push(`Duplicate component ${node.component} on ${first} and ${node.id}`);
                else components.set(node.component, node.id);
            }
            if (node.component && node.status !== 'removed' && node.status !== 'rejected' && !registry.components.has(node.component)) {
                errors.push(`Surface ${node.id} references unknown component ${node.component}`);
            }
        }
        if (node.type === 'step' && node.guard) {
            if (!registry.predicates.has(node.guard)) {
                errors.push(`Step ${node.id} references unknown predicate ${node.guard}`);
            }
        }
        if (node.type === 'capability' && node.effect) {
            if (!registry.effects.has(node.effect)) {
                errors.push(`Capability ${node.id} references unknown effect ${node.effect}`);
            }
        }
        if (node.type === 'effect' && !(node.registryId in EFFECT_ACTIONS)) {
            errors.push(`Effect ${node.id} has no runtime definition for ${node.registryId}`);
        }
        if (node.type === 'metric' && node.status === 'implemented' && !(node.registryId in METRIC_COLLECTORS)) {
            errors.push(`Metric ${node.id} is implemented but has no collector for ${node.registryId}`);
        }
    }

    return { ok: errors.length === 0, errors };
}

export function getRegistry(): ComponentRegistry {
    return buildComponentRegistry();
}