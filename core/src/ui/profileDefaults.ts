/**
 * Default profiles and experiments
 * Separated for clarity and maintainability
 */

import type { StrategyProfile, ProfilePolicy, StrategyExperiment } from './profileTypes.js';
import { SEAM_ROLES } from '../constants/seams.js';

// Default profiles
// Seam roles map to discovered seam IDs at runtime
export const DEFAULT_PROFILES: StrategyProfile[] = [
    {
        id: 'default',
        name: 'Default',
        description: 'Balanced experience for all users',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        isDefault: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'compact',
        name: 'Compact',
        description: 'Dense information, minimal UI',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { persona: 'power-user' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'guided',
        name: 'Guided',
        description: 'More explanations, progressive disclosure',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { persona: 'new-user' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'accessible',
        name: 'Accessible',
        description: 'High contrast, full keyboard support, screen reader optimized',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { persona: 'accessibility' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    // Missing profile dimensions (P2.2)
    {
        id: 'keyboard-only',
        name: 'Keyboard Only',
        description: 'Optimized for keyboard-only navigation',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { modality: 'keyboard' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'screen-reader',
        name: 'Screen Reader',
        description: 'Optimized for screen reader users: structured property form capture, real match-card strategy',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'property-form',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { a11yConstraints: ['screen-reader'] },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'low-bandwidth',
        name: 'Low Bandwidth',
        description: 'Optimized for degraded connectivity: local quick-capture (no AI extraction payload), real match-card strategy',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { connectivity: 'degraded' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'rtl',
        name: 'RTL Locale',
        description: 'Optimized for right-to-left languages',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { rtl: true },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'reduced-motion',
        name: 'Reduced Motion',
        description: 'Optimized for users who prefer reduced motion',
        strategySelections: {
            [SEAM_ROLES.CAPTURE]: 'quick-capture',
            [SEAM_ROLES.ELICIT]: 'tag-input',
            [SEAM_ROLES.MATCH]: 'match-card',
            [SEAM_ROLES.LAYOUT]: 'local-matches-panel',
        },
        context: { reducedMotion: true },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];

// Default policy: auto-select profile based on context
export const DEFAULT_POLICY: ProfilePolicy = {
    id: 'auto-profile',
    name: 'Automatic Profile Selection',
    description: 'Select profile based on user context',
    rules: [
        {
            id: 'rule-accessibility',
            conditions: { persona: 'accessibility' },
            profileId: 'accessible',
            priority: 10,
        },
        {
            id: 'rule-screen-reader',
            conditions: { a11yConstraints: ['screen-reader'] },
            profileId: 'screen-reader',
            priority: 15,
        },
        {
            id: 'rule-keyboard-only',
            conditions: { modality: 'keyboard' },
            profileId: 'keyboard-only',
            priority: 18,
        },
        {
            id: 'rule-reduced-motion',
            conditions: { reducedMotion: true },
            profileId: 'reduced-motion',
            priority: 19,
        },
        {
            id: 'rule-rtl',
            conditions: { rtl: true },
            profileId: 'rtl',
            priority: 22,
        },
        {
            id: 'rule-low-bandwidth',
            conditions: { connectivity: 'degraded' },
            profileId: 'low-bandwidth',
            priority: 25,
        },
        {
            id: 'rule-new-user',
            conditions: { persona: 'new-user' },
            profileId: 'guided',
            priority: 30,
        },
        {
            id: 'rule-power-user',
            conditions: { persona: 'power-user' },
            profileId: 'compact',
            priority: 40,
        },
        {
            id: 'rule-mobile',
            conditions: { device: 'mobile' },
            profileId: 'compact',
            priority: 50,
        },
    ],
    fallbackProfileId: 'default',
    isEnabled: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
};

// Default match-display experiment
export const DEFAULT_MATCH_DISPLAY_EXPERIMENT: StrategyExperiment = {
    id: 'match-display-v1',
    name: 'Match Display: Detailed vs Compact',
    description: 'Detailed vs compact match display. Both arms resolve to match-card, the only registered match strategy; the arms differ by match-card variant param, which experiments cannot set yet — inert until variant-param experiments exist.',
    seamId: SEAM_ROLES.MATCH,
    variants: [
        {
            id: 'variant-detailed',
            seamId: SEAM_ROLES.MATCH,
            strategyId: 'match-card',
            label: 'Detailed with Explanations',
            description: 'Shows why it fits, conflicts, missing details, and recovery options (expanded-reason arm, not yet wired)',
            isControl: true,
            weight: 0.5,
        },
        {
            id: 'variant-compact',
            seamId: SEAM_ROLES.MATCH,
            strategyId: 'match-card',
            label: 'Compact Summary',
            description: 'Shows match score and basic actions only (compact arm, not yet wired)',
            isControl: false,
            weight: 0.5,
        },
    ],
    metrics: [
        { id: 'completion', name: 'Task Completion Rate', type: 'completion', direction: 'higher' },
        { id: 'time', name: 'Time to Decision', type: 'time', direction: 'lower' },
        { id: 'satisfaction', name: 'User Satisfaction', type: 'satisfaction', direction: 'higher' },
        { id: 'recovery_rate', name: 'Recovery Action Rate', type: 'engagement', direction: 'higher' },
    ],
    minSampleSize: 50,
    maxDurationDays: 14,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
};