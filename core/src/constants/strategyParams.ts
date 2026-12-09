/**
 * Shared strategy ParamSpecs
 * 
 * This file is the SOURCE FOR GENERATION (read by scripts/generate-definitions.ts).
 * At runtime, imports should use core/src/schemas/generated/seam-definitions.ts instead.
 * 
 * Run `pnpm generate:definitions` to regenerate after strategy changes.
 */

import type { ParamSpec, Seam } from '../ui/strategy.js';
import { SEAM_ROLES, BUILTIN_SEAM_SPECS } from './seams.js';

export interface StrategyParamConfig {
    id: string;
    seam: Seam;
    version: string;
    defaultProps: Record<string, unknown>;
    paramSpec: ParamSpec;
}

function createStrategyParamConfig(
    id: string,
    seamSpec: Seam,
    version: string,
    defaultProps: Record<string, unknown>,
    paramSpec: ParamSpec = {}
): StrategyParamConfig {
    return {
        id,
        seam: seamSpec,
        version,
        defaultProps,
        paramSpec,
    };
}

// Built-in seam specs
const captureSpec = BUILTIN_SEAM_SPECS['capture-0']!;
const elicitSpec = BUILTIN_SEAM_SPECS['elicit-0']!;
const matchSpec = BUILTIN_SEAM_SPECS['match-0']!;
const layoutSpec = BUILTIN_SEAM_SPECS['layout-0']!;
const intentSpec = BUILTIN_SEAM_SPECS['intent-0']!;

// --- ParamSpecs ---

/** PropertyForm - controls the property input form behavior */
export const propertyFormParamSpec: ParamSpec = {
    isAdding: { 
        type: 'boolean', 
        description: 'Whether the form is in add mode (vs edit mode)', 
        default: true,
        mechanism: 'PropertyForm.tsx reads this prop on mount to determine initial UI state (add vs edit). Affects: shows/hides "Add Property" button, pre-fills operator dropdown.'
    },
    initialOp: { 
        type: 'enum', 
        description: 'Default operator for new properties', 
        default: 'is', 
        options: ['is', 'equals', 'contains', 'less than', 'greater than', 'matches'],
        mechanism: 'PropertyForm.tsx reads this when rendering the operator selector for a new property row. Affects: default comparison operator in extraction, influences match scoring downstream.'
    },
};

/** DescribeItComposer - controls the natural language extraction UI */
export const describeItComposerParamSpec: ParamSpec = {
    placeholder: { 
        type: 'string', 
        description: 'Placeholder text for the input textarea', 
        default: 'e.g. I need a React developer for two weeks, up to 900 USD, starting next week',
        mechanism: 'DescribeItComposer.tsx reads this prop on mount for the textarea placeholder attribute. Affects: user guidance for extraction prompts, may influence extraction quality via priming.'
    },
    autoFocus: { 
        type: 'boolean', 
        description: 'Whether to auto-focus the input on open', 
        default: false,
        mechanism: 'DescribeItComposer.tsx useEffect on mount calls textareaRef.current?.focus() when true. Affects: capture latency (time-to-first-keystroke), UX friction.'
    },
};

/** TemplateSelector - currently no tunable params */
export const templateSelectorParamSpec: ParamSpec = {};

/** QuickCapture - main capture interface on dashboard */
export const quickCaptureParamSpec: ParamSpec = {
    placeholder: { 
        type: 'string', 
        description: 'Placeholder text for the quick capture input', 
        default: `What's on your mind? Try: "Buy milk #shopping" or "Meeting at 3pm"`,
        mechanism: 'QuickCapture.tsx reads this prop for the Input placeholder attribute. Affects: user guidance for capture syntax, may influence property/tag usage.'
    },
    autoFocus: { 
        type: 'boolean', 
        description: 'Whether to auto-focus the input on mount', 
        default: false,
        mechanism: 'QuickCapture.tsx useEffect on mount calls inputRef.current?.focus() when true. Affects: capture latency (time-to-first-keystroke), UX friction.'
    },
    initialOp: { 
        type: 'enum', 
        description: 'Default operator for extracted properties', 
        default: 'is', 
        options: ['is', 'equals', 'contains', 'less than', 'greater than', 'matches'],
        mechanism: 'QuickCapture.tsx uses this when rendering extracted property badges. Affects: default comparison operator in extraction display, influences match scoring downstream.'
    },
};

/** TagInput */
export const tagInputParamSpec: ParamSpec = {
    autoFocus: { 
        type: 'boolean', 
        description: 'Whether to auto-focus the tag input', 
        default: false,
        mechanism: 'TagInput.tsx useEffect on mount calls inputRef.current?.focus() when true. Affects: tag entry latency, correction rate for tag-heavy workflows.'
    },
};

/** InlineDetail - inline property entry in editor */
export const inlineDetailParamSpec: ParamSpec = {
    autoFocus: { 
        type: 'boolean', 
        description: 'Whether to auto-focus the key input on open', 
        default: false,
        mechanism: 'InlineDetailStrategy.tsx useEffect on mount calls inputRef.current?.focus() when true. Affects: property entry latency, UX friction.'
    },
};

/** LocalMatchesPanel */
export const localMatchesPanelParamSpec: ParamSpec = {
    groupBySeam: { 
        type: 'boolean', 
        description: 'Group matches by seam type', 
        default: true,
        mechanism: 'LocalMatchesPanel.tsx renders matches in seam-grouped sections vs flat list. Affects: mental model alignment, cross-seam comparison efficiency.'
    },
    showScores: { 
        type: 'boolean', 
        description: 'Show match scores', 
        default: true,
        mechanism: 'LocalMatchesPanel.tsx conditionally renders score column in match table. Affects: same as LocalMatchPreview.showScore but at panel level.'
    },
};

/** MatchCard - match display interface */
export const matchCardParamSpec: ParamSpec = {
    variant: { 
        type: 'enum', 
        description: 'Match card variant', 
        default: 'compact', 
        options: ['compact', 'expanded-reason', 'popover-reason'],
        mechanism: 'MatchCard.tsx reads this prop to determine layout variant. Affects: information density, explanation visibility, user decision speed.'
    },
    showScore: { 
        type: 'boolean', 
        description: 'Show match score', 
        default: true,
        mechanism: 'MatchCard.tsx conditionally renders score badge. Affects: transparency of match quality, user trust.'
    },
    showExplanation: { 
        type: 'boolean', 
        description: 'Show match explanation by default', 
        default: false,
        mechanism: 'MatchCard.tsx uses this to control initial explanation visibility. Affects: cognitive load, time-to-understand.'
    },
};

/** NotesView - notes layout interface (dimension-scoped variants, TODO46 §3.1) */
export const notesViewParamSpec: ParamSpec = {
    sidebarVariant: {
        type: 'enum',
        description: 'Notes view sidebar variant (sidebar dimension)',
        default: 'sidebar-docked',
        options: ['sidebar-docked', 'sidebar-collapsed', 'sidebar-tabs'],
        mechanism: 'NotesView.tsx reads the sidebar dimension to determine rail rendering. Affects: navigation pattern, screen real estate usage.'
    },
    boardVariant: {
        type: 'enum',
        description: 'Notes view board variant (board dimension)',
        default: 'board-scroll',
        options: ['board-scroll', 'board-fit-columns'],
        mechanism: 'NotesView.tsx reads the board dimension to determine Board column layout. Affects: horizontal overflow on narrow widths.'
    },
    densityVariant: {
        type: 'enum',
        description: 'Notes view density variant (density dimension)',
        options: ['dense', 'compact', 'dense-ai', 'ai-dense-v2'],
        mechanism: 'ViewNavigationContext maps the density dimension to app density settings. Affects: information density.'
    },
    defaultMode: { 
        type: 'enum', 
        description: 'Default browse mode', 
        default: 'list', 
        options: ['list', 'grid', 'board', 'timeline', 'map'],
        mechanism: 'NotesView.tsx uses this for initial mode state. Affects: first impression, workflow alignment.'
    },
    showSidebar: { 
        type: 'boolean', 
        description: 'Show sidebar by default', 
        default: true,
        mechanism: 'NotesView.tsx controls sidebar visibility. Affects: navigation access, focus vs context tradeoff.'
    },
};

/** NextStepCard - intent/onboarding interface */
export const nextStepCardParamSpec: ParamSpec = {
    variant: { 
        type: 'enum', 
        description: 'Next step card variant', 
        default: 'default', 
        options: ['default', 'compact', 'detailed'],
        mechanism: 'NextStepCard.tsx reads this prop for layout variant. Affects: prominence, information density, user action speed.'
    },
    showReason: { 
        type: 'boolean', 
        description: 'Show reason for suggestion', 
        default: true,
        mechanism: 'NextStepCard.tsx conditionally renders reason text. Affects: transparency, trust, dismissal rate.'
    },
    showConfidence: { 
        type: 'boolean', 
        description: 'Show confidence score', 
        default: false,
        mechanism: 'NextStepCard.tsx conditionally renders confidence indicator. Affects: user calibration, over/under-reliance.'
    },
};

// --- Strategy Configs ---

export const STRATEGY_PARAM_CONFIGS: StrategyParamConfig[] = [
    // Capture strategies
    createStrategyParamConfig(
        'quick-capture',
        { ...captureSpec, id: 'capture-0', name: 'capture', description: 'Main quick capture interface' },
        '1.0.0',
        { placeholder: `What's on your mind? Try: "Buy milk #shopping" or "Meeting at 3pm"`, autoFocus: false, initialOp: 'is' },
        quickCaptureParamSpec
    ),
    createStrategyParamConfig(
        'property-form',
        { ...captureSpec, id: 'capture-0', name: 'capture', description: 'Capture properties' },
        '1.0.0',
        { isAdding: true, initialOp: 'is' },
        propertyFormParamSpec
    ),
    createStrategyParamConfig(
        'describe-it-composer',
        { ...captureSpec, id: 'extraction-0', name: 'extraction', description: 'Extract structured properties from natural language' },
        '1.0.0',
        { placeholder: 'e.g. I need a React developer for two weeks, up to 900 USD, starting next week', autoFocus: false },
        describeItComposerParamSpec
    ),
    createStrategyParamConfig(
        'template-selector',
        { ...captureSpec, id: 'template-0', name: 'template-selection', description: 'Select a template for note creation' },
        '1.0.0',
        {},
        templateSelectorParamSpec
    ),

    // Elicit strategies
    createStrategyParamConfig(
        'tag-input',
        elicitSpec,
        '1.0.0',
        { autoFocus: false },
        tagInputParamSpec
    ),
    createStrategyParamConfig(
        'inline-detail',
        elicitSpec,
        '1.0.0',
        { autoFocus: false },
        inlineDetailParamSpec
    ),

    // Match strategies
    createStrategyParamConfig(
        'match-card',
        matchSpec,
        '1.0.0',
        { variant: 'compact', showScore: true, showExplanation: false },
        matchCardParamSpec
    ),

    // Layout strategies
    createStrategyParamConfig(
        'local-matches-panel',
        { ...layoutSpec, id: 'matches-panel-0', name: 'matches-panel', description: 'Panel showing local matches' },
        '1.0.0',
        {},
        localMatchesPanelParamSpec
    ),
    createStrategyParamConfig(
        'notes-view',
        layoutSpec,
        '1.0.0',
        { sidebarVariant: 'sidebar-docked', boardVariant: 'board-scroll', defaultMode: 'list', showSidebar: true },
        notesViewParamSpec
    ),

    // Intent strategies
    createStrategyParamConfig(
        'next-step-card',
        intentSpec,
        '1.0.0',
        { variant: 'default', showReason: true, showConfidence: false },
        nextStepCardParamSpec
    ),
];

/**
 * Get a strategy param config by ID
 */
export function getStrategyParamConfig(id: string): StrategyParamConfig | undefined {
    return STRATEGY_PARAM_CONFIGS.find(c => c.id === id);
}

/**
 * Get all strategy param configs for a given seam role
 */
export function getStrategyParamConfigsByRole(role: Seam['role']): StrategyParamConfig[] {
    return STRATEGY_PARAM_CONFIGS.filter(c => c.seam.role === role);
}

/**
 * Get all strategy param configs
 */
export function getAllStrategyParamConfigs(): StrategyParamConfig[] {
    return STRATEGY_PARAM_CONFIGS;
}