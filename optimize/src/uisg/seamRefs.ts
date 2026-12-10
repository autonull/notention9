import type { UisgGraph } from './types.js';

/**
 * Cross-registry reference validation (TODO46 §3.6): seam definitions and
 * strategy configs live in core's generated seam-definitions, surfaces live
 * in the graph. Nothing previously checked that seam `components[]` name
 * real surface components, that strategy `seamId`s name real seams, or that
 * ontology attribute types map to property widgets (unmapped types silently
 * fell back to text-input). All three checks are pure over injected data so
 * they unit-test without the filesystem; `check`/`sync` supply the loaders.
 */

export interface SeamDefLike {
    id: string;
    components: string[];
}

export interface StrategyLike {
    id: string;
    seamId: string;
    componentName: string;
}

export function validateSeamRefs(
    graph: UisgGraph,
    seams: readonly SeamDefLike[],
    strategies: readonly StrategyLike[]
): string[] {
    const surfaceComponents = new Set(
        graph.nodes.flatMap(n => n.type === 'surface' && n.component ? [n.component] : [])
    );
    const strategyComponents = new Set(strategies.map(s => s.componentName));
    const seamById = new Map(seams.map(s => [s.id, s]));
    const issues: string[] = [];

    for (const seam of seams) {
        for (const component of seam.components) {
            if (!surfaceComponents.has(component) && !strategyComponents.has(component))
                issues.push(`seam ${seam.id}: component ${component} is neither a graph surface component nor a strategy component`);
        }
    }
    for (const strategy of strategies) {
        const seam = seamById.get(strategy.seamId);
        if (!seam) {
            issues.push(`strategy ${strategy.id}: seamId ${strategy.seamId} names no seam definition`);
        } else if (!seam.components.includes(strategy.componentName)) {
            issues.push(`strategy ${strategy.id}: component ${strategy.componentName} not listed in seam ${strategy.seamId} components`);
        }
    }
    return issues;
}

export interface OntologyNodeLike {
    attributes?: Record<string, { type: string }> | undefined;
    children?: readonly OntologyNodeLike[] | undefined;
}

/** Distinct attribute types used anywhere in an ontology node tree. */
export function ontologyAttributeTypes(nodes: readonly OntologyNodeLike[]): string[] {
    return [...new Set(nodes.flatMap(node => [
        ...Object.values(node.attributes ?? {}).map(a => a.type),
        ...ontologyAttributeTypes(node.children ?? []),
    ]))].sort();
}

/** Keys of the WIDGET_MAPPING literal in core/src/ontology/widgets.ts source. */
export function mappedWidgetTypes(widgetsSource: string): string[] {
    const block = widgetsSource.match(/WIDGET_MAPPING[^=]*=\s*\{([\s\S]*?)\};/)?.[1] ?? '';
    return [...block.matchAll(/'([a-z-]+)'\s*:/g)].map(m => m[1]!).sort();
}

export function unmappedWidgetTypes(attributeTypes: readonly string[], mapped: readonly string[]): string[] {
    const mappedSet = new Set(mapped);
    return attributeTypes.filter(t => !mappedSet.has(t)).sort();
}
