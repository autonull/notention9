/**
 * Build-Time Codegen Pipeline - Strategy Decision Trees
 * 
 * Generates build-time compiled decision trees for fast strategy resolution.
 */

import type { UisgGraph, UisgNode } from './uisg/types.js';
import type { StrategyRegistrable, SeamRole, ParamDef } from '@notention/core/ui/strategy.js';
import type { 
    DecisionTreeNode, 
    StrategyDecisionTree, 
    ConditionOperator 
} from './codegenTypes.js';

// ============================================================================
// Target 1: Strategy Decision Trees
// ============================================================================

function buildDecisionTree(
    seamRole: SeamRole,
    strategies: StrategyRegistrable[],
    graph: UisgGraph
): DecisionTreeNode {
    // Sort strategies by priority (if available) or registration order
    const sortedStrategies = [...strategies].sort((a, b) => {
        const priorityA = (a as any).priority ?? 0;
        const priorityB = (b as any).priority ?? 0;
        return priorityB - priorityA;
    });

    // Build a simple decision tree based on strategy conditions
    let root: DecisionTreeNode = { type: 'result', strategyId: sortedStrategies[0]?.id, reason: 'Default strategy' };
    
    // Build from bottom up
    for (let i = sortedStrategies.length - 1; i >= 0; i--) {
        const strategy = sortedStrategies[i];
        if (!strategy) continue;
        const conditions = extractConditions(strategy, graph);
        
        if (conditions.length > 0) {
            root = buildConditionChain(conditions, strategy.id, root);
        } else if (i === 0) {
            root = { type: 'result', strategyId: strategy.id, reason: 'Default strategy' };
        }
    }

    return root;
}

function extractConditions(
    strategy: StrategyRegistrable, 
    graph: UisgGraph
): Array<{ field: string; operator: ConditionOperator; value: any }> {
    const conditions: Array<{ field: string; operator: ConditionOperator; value: any }> = [];
    
    // Check if strategy has explicit conditions
    const strategyNode = graph.nodes.find(n => n.id === strategy.id || n.id === `strategy.${strategy.id}`);
    if (strategyNode && strategyNode.type === 'capability') {
        // Could extract from node properties
    }
    
    // Check seam for condition requirements
    const seam = strategy.seam;
    if (seam.propsShape) {
        for (const [key, value] of Object.entries(seam.propsShape)) {
            if (value.includes('required')) {
                conditions.push({ field: key, operator: 'exists', value: true });
            }
        }
    }
    
    return conditions;
}

function buildConditionChain(
    conditions: Array<{ field: string; operator: ConditionOperator; value: any }>,
    strategyId: string,
    fallback: DecisionTreeNode
): DecisionTreeNode {
    if (conditions.length === 0) return fallback;
    
    const [first, ...rest] = conditions;
    if (!first) return fallback;
    return {
        type: 'condition',
        condition: first,
        trueBranch: buildConditionChain(rest, strategyId, { type: 'result', strategyId, reason: `Matched: ${first.field} ${first.operator} ${first.value}` }),
        falseBranch: fallback,
    };
}

export function generateStrategyDecisionTrees(graph: UisgGraph): Record<string, StrategyDecisionTree> {
    const trees: Record<string, StrategyDecisionTree> = {};
    
    // Get all strategies from graph
    const strategyNodes = graph.nodes.filter(n => n.type === 'capability');
    
    // Group by seam role
    const byRole: Record<string, typeof strategyNodes> = {};
    for (const node of strategyNodes) {
        const role = (node as any).seam ?? 'unknown';
        if (!byRole[role]) byRole[role] = [];
        byRole[role].push(node);
    }
    
    // Convert to StrategyRegistrable format (simplified)
    for (const [role, nodes] of Object.entries(byRole)) {
        const strategies: StrategyRegistrable[] = nodes.map(n => ({
            id: n.id,
            seam: { 
                id: `seam.${role}`, 
                name: role, 
                description: '', 
                role: role as SeamRole, 
                components: [], 
                propsShape: {} 
            },
            version: '1.0.0',
            params: {},
            name: n.name,
            description: n.summary ?? '',
            render: (props: any) => ({ type: 'div', key: n.id, props: { children: n.name, ...props } }) as any,
            getDefaultProps: () => ({}),
            getDefaultConfig: () => ({}),
            validateConfig: () => ({ valid: true, errors: [] }),
            getName: () => n.name,
        }));
        
        if (strategies.length > 0) {
            const root = buildDecisionTree(role as SeamRole, strategies, graph);
            trees[role] = {
                seamRole: role as SeamRole,
                root,
                metadata: {
                    generatedAt: new Date().toISOString(),
                    nodeCount: countNodes(root),
                    strategyCount: strategies.length,
                },
            };
        }
    }
    
    return trees;
}

function countNodes(node: DecisionTreeNode): number {
    if (node.type === 'result') return 1;
    return 1 + (node.trueBranch ? countNodes(node.trueBranch) : 0) + (node.falseBranch ? countNodes(node.falseBranch) : 0);
}

export function emitStrategyDecisionTrees(trees: Record<string, StrategyDecisionTree>): string {
    const parts: string[] = [
        '// GENERATED by optimize/src/codegenPipeline.ts',
        '// DO NOT EDIT MANUALLY',
        '',
        '/**',
        ' * Strategy Resolution Decision Trees',
        ' * Build-time compiled decision trees for fast strategy resolution',
        ' */',
        '',
        'import type { DecisionTreeNode, StrategyDecisionTree } from "./decisionTreeTypes.js";',
        '',
    ];

    for (const [role, tree] of Object.entries(trees)) {
        parts.push(`export const ${role}DecisionTree: StrategyDecisionTree = {`);
        parts.push(`    seamRole: '${role}',`);
        parts.push(`    root: ${JSON.stringify(tree.root, null, 4).replace(/^/gm, '    ')},`);
        parts.push(`    metadata: ${JSON.stringify(tree.metadata, null, 4).replace(/^/gm, '    ')},`);
        parts.push(`};`);
        parts.push('');
    }

    parts.push('export const ALL_DECISION_TREES: Record<SeamRole, StrategyDecisionTree> = {');
    for (const role of Object.keys(trees)) {
        parts.push(`    ${role}: ${role}DecisionTree,`);
    }
    parts.push('};');
    parts.push('');

    return parts.join('\n');
}