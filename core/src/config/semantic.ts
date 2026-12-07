/**
 * Semantic Note & Ontology Constants
 */

// ============================================================================
// Semantic Note Constants
// ============================================================================

export const SEMANTIC_NOTE_KIND = 35000;

export const NOTE_STATUS = {
    RUNNING: 'running' as const,
    QUEUED: 'queued' as const,
    KEY: 'status' as const,
} as const;

// ============================================================================
// Ontology Constants
// ============================================================================

export const EMERGENT_NODE_ID = 'emergent';
export const EMERGENT_NODE_LABEL = 'Emergent';

// ============================================================================
// Property Key Constants
// ============================================================================

export const DATE_PROPERTY_KEYS = ['date', 'deadline', 'start', 'end'] as const;

// ============================================================================
// Suggestion Thresholds
// ============================================================================

export const SUGGESTION_THRESHOLD = {
    DEV: 1,
    PROD: 3,
} as const;