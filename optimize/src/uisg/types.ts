import type { SeamRole } from '@notention/core/ui/strategy';
import type { Step, Target } from '../journey.js';
import type { ParamDef } from '@notention/core/ui/strategy.js';
import {
    EDGE_TYPES,
    HYPEREDGE_TYPES,
    NODE_TYPES,
    STATUS_VALUES,
    CONFIDENCE_VALUES,
    REVERSIBILITY_VALUES,
    EFFECT_RISK_VALUES,
    STEP_KIND_VALUES,
    VARIANT_STATUS_VALUES,
    SEAM_ROLE_VALUES,
} from './constants.js';

export const UISG_SCHEMA_VERSION = 4 as const;

export type UisgStatus = (typeof STATUS_VALUES)[number];
export type UisgNodeType = (typeof NODE_TYPES)[number];
export type UisgEdgeType = (typeof EDGE_TYPES)[number];
export type UisgHyperedgeType = (typeof HYPEREDGE_TYPES)[number];
export type UisgConfidence = (typeof CONFIDENCE_VALUES)[number];
export type UisgRisk = 'normal' | 'caution' | 'destructive';
export type UisgStepKind = (typeof STEP_KIND_VALUES)[number];
export type UisgAction = Extract<Step, { kind: 'act' }>['action'];
export type UisgReversibility = (typeof REVERSIBILITY_VALUES)[number];
export type UisgEffectRisk = (typeof EFFECT_RISK_VALUES)[number];

export interface UisgBaseNode {
    id: string;
    name: string;
    status: UisgStatus;
    summary?: string | undefined;
    source?: string[] | undefined;
    confidence?: UisgConfidence | undefined;
}

export interface UisgIntent extends UisgBaseNode {
    type: 'intent';
    actor?: string | undefined;
    outcome?: string | undefined;
}

export interface UisgCapability extends UisgBaseNode {
    type: 'capability';
    seam?: SeamRole | undefined;
    strategy?: string | undefined;
    skill?: string | undefined;
    risk?: UisgRisk | undefined;
    effect?: string | undefined;
}

export interface UisgFlow extends UisgBaseNode {
    type: 'flow';
    entry: string;
    outcome: string;
    journey?: string | undefined;
}

export interface UisgStep extends UisgBaseNode {
    type: 'step';
    kind: UisgStepKind;
    target?: Target | undefined;
    action?: UisgAction | undefined;
    value?: string | undefined;
    statePath?: string | undefined;
    stateEquals?: unknown | undefined;
    guard?: string | undefined;
}

export type SurfaceVariantStatus = 'experimental' | 'candidate' | 'promoted' | 'archived';

export interface VariantMetrics {
    bundleKb?: number | undefined;
    f1?: number | undefined;
    taskTimeMs?: number | undefined;
    visualPass?: boolean | undefined;
}

export interface SurfaceVariant {
    template?: string | undefined;
    propsSchema?: Record<string, ParamDef> | undefined;
    strategyOverrides?: Partial<Record<SeamRole, string>> | undefined;
    description: string;
    status: SurfaceVariantStatus;
    promotedAt?: string | undefined;
    metrics?: VariantMetrics | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
}

export interface VariantDimension {
    /** Variant ids belonging to this dimension (disjoint across dimensions). */
    variants: string[];
    /** Declared default for the dimension; absent = first variant. */
    default?: string | undefined;
    /** Per-context defaults overriding `default` (e.g. mobile, desktop, reduced-motion). */
    contextDefaults?: Record<string, string> | undefined;
}

export interface UisgSurface extends UisgBaseNode {
    type: 'surface';
    /** Effect-risk tier for promotion evidence (§3.9); absent = normal/reversible. */
    risk?: 'normal' | 'caution' | 'destructive' | 'consequential' | undefined;
    component?: string | undefined;
    route?: string | undefined;
    configKey?: string | undefined;
    seam?: SeamRole | undefined;
    template?: string | undefined;
    propsSchema?: Record<string, ParamDef> | undefined;
    generatedFrom?: string | undefined;
    generated?: boolean | undefined;
    category?: string | undefined;
    variants?: Record<string, SurfaceVariant> | undefined;
    defaultVariant?: string | undefined;
    /** Dimension-scoped variant groups (TODO46 §3.1 pilot: notesview). Legacy `defaultVariant` mirrors the first dimension's default. */
    variantDimensions?: Record<string, VariantDimension> | undefined;
}

export interface UisgPredicate extends UisgBaseNode {
    type: 'predicate';
    expression: string;
    registryId: string;
}

export interface UisgEffect extends UisgBaseNode {
    type: 'effect';
    reversibility: UisgReversibility;
    risk: UisgEffectRisk;
    confirmationRequired: boolean;
    failureModes: string[];
    registryId: string;
}

export interface UisgMetric extends UisgBaseNode {
    type: 'metric';
    expression?: string | undefined;
    registryId: string;
    unit?: string | undefined;
}

export type UisgNode = UisgIntent | UisgCapability | UisgFlow | UisgStep | UisgSurface | UisgPredicate | UisgEffect | UisgMetric;

export interface UisgEdge {
    from: string;
    type: UisgEdgeType;
    to: string;
    when?: string | undefined;
    notes?: string | undefined;
    weight?: number | undefined;
    confidence?: UisgConfidence | undefined;
}

export interface UisgHyperedge {
    id: string;
    type: UisgHyperedgeType;
    nodes: string[];
    roles?: Record<string, string> | undefined;
    when?: string | undefined;
    notes?: string | undefined;
    weight?: number | undefined;
    confidence?: UisgConfidence | undefined;
}

export interface UisgGraph {
    version: number;
    nodes: UisgNode[];
    edges: UisgEdge[];
    hyperedges: UisgHyperedge[];
}
