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
    write?: boolean;
    /** Dry run mode (default: false) */
    dryRun?: boolean;
    /** Verbose output (default: false) */
    verbose?: boolean;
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
        value?: any;
    };
    // Branches
    trueBranch?: DecisionTreeNode;
    falseBranch?: DecisionTreeNode;
    // Result node
    strategyId?: string;
    reason?: string;
    priority?: number;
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
    default?: any;
    enum?: string[];
    min?: number;
    max?: number;
    description?: string;
}

// ============================================================================
// Target 3: Route Types
// ============================================================================

export interface RouteInfo {
    path: string;
    params: Record<string, string>;
    query: Record<string, string>;
    component?: string;
}

// ============================================================================
// Target 4: Metaphor Registry
// ============================================================================

// Uses UnifiedMetaphor from core

// ============================================================================
// Target 5: Reactive Store Selectors
// ============================================================================

// Uses ReactiveStoreState from core