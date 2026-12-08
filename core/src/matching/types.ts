import type { Property } from '../types/index.js';

export type MatchType = 'exact' | 'alias' | 'fuzzy' | 'range' | 'partial' | 'substring' | 'none' | 'geo' | 'date' | 'unknown' | 'incompatible';

export interface MatchDetails {
    type: MatchType;
    aliasUsed?: string;
    valueMatch?: string;
    unit?: string;
    dimensions?: { request: string; offer: string };
}

export interface PropertyMatch {
    requestProp: Property;
    offerProp: Property;
    compatibility: number;
    reason: string;
    details?: MatchDetails | undefined;
}

export interface ScoreBreakdown {
    matched: number;
    required: number;
    conflicts: number;
    priority: number;
}

export interface MatchAssumption {
    key: string;
    value: string;
    confidence: number;
    source: 'deterministic' | 'pattern' | 'ai' | 'user' | 'inferred';
}

export interface UnmetRequirement {
    key: string;
    reason: string;
}

export type MatchProvenance = 'deterministic' | 'pattern' | 'ai' | 'user';

export interface MatchResult {
    score: number;
    matches: PropertyMatch[];
    conflicts: PropertyMatch[];
    missing: Property[];
    assumptions?: MatchAssumption[];
    scoreBreakdown?: ScoreBreakdown;
    unmet?: UnmetRequirement[];
    provenance?: MatchProvenance;
    summary?: string;
}

export type { Property };