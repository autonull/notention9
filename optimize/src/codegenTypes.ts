/**
 * Build-Time Codegen Pipeline - Type Definitions
 * 
 * All TypeScript types and interfaces for the codegen pipeline.
 */

import type { UisgGraph, UisgSurface, UisgNode, UisgEdge } from './uisg/types.js';
import type { StrategyRegistrable, Seam, SeamRole, ParamDef } from '@notention/core/ui/strategy.js';
import type { UnifiedMetaphor } from '@notention/core/skills/metaphor/UnifiedMetaphor.js';
import type { View, NoteMode, NotesSection, NoteTab, SettingsTab } from '@notention/core/types/ui.js';

// ============================================================================
// Pipeline Options
// ============================================================================

export interface CodegenPipelineOptions {
    /** Path to UISG graph */
    graphPath: string;
    /** Output directory for generated files */
    outputDir: string;
    /** Targets to generate */
    targets: CodegenTarget[];
    /** Whether to write files (default: true) */
    write?: boolean | undefined;
    /** Dry run mode (default: false) */
    dryRun?: boolean | undefined;
    /** Verbose output (default: false) */
    verbose?: boolean | undefined;
}

export type CodegenTarget = 
    | 'strategy-decision-trees'
    | 'property-types'
    | 'route-types'
    | 'metaphor-registry'
    | 'reactive-selectors'
    | 'all';

export interface CodegenResult {
    generated: string[];
    skipped: string[];
    errors: string[];
}

// ============================================================================
// Target 1: Strategy Decision Trees
// ============================================================================

export type ConditionOperator = 
    | 'contains' 
    | 'equals' 
    | 'exists' 
    | 'gt' 
    | 'gte' 
    | 'lt' 
    | 'lte' 
    | 'notContains' 
    | 'notEquals' 
    | 'notExists';

export interface DecisionTreeNode {
    type: 'condition' | 'result';
    // Condition node
    condition?: {
        field: string;
        operator: ConditionOperator;
        value?: any | undefined;
    } | undefined;
    // Branches
    trueBranch?: DecisionTreeNode | undefined;
    falseBranch?: DecisionTreeNode | undefined;
    // Result node
    strategyId?: string | undefined;
    reason?: string | undefined;
    priority?: number | undefined;
}

export interface StrategyDecisionTree {
    seamRole: SeamRole;
    root: DecisionTreeNode;
    metadata: {
        generatedAt: string;
        nodeCount: number;
        strategyCount: number;
    };
}

// ============================================================================
// Target 2: Property Validation Types
// ============================================================================

export interface PropertyTypeInfo {
    key: string;
    type: string;
    required: boolean;
    default?: any | undefined;
    enum?: string[] | undefined;
    min?: number | undefined;
    max?: number | undefined;
    description?: string | undefined;
}

// ============================================================================
// Target 3: Route Types
// ============================================================================

export interface RouteInfo {
    path: string;
    params: Record<string, string>;
    query: Record<string, string>;
    component?: string | undefined;
}

// ============================================================================
// Target 4: Metaphor Registry
// ============================================================================

// Uses UnifiedMetaphor from core

// ============================================================================
// Target 5: Reactive Store Selectors
// ============================================================================

// Uses ReactiveStoreState from core