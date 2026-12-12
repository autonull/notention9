/**
 * Shared string matching utilities for the matching module
 * Consolidates logic from:
 * - core/src/matching/matchers.ts (evaluateString)
 * - core/src/patternRecognition/strategies/matching.ts (matchSimple, matchValues)
 */

import {
    levenshteinDistance,
    normalizeTerm,
    exactMatch,
    containsMatch,
    hasMatch,
    fuzzyMatchScore,
    fuzzyMatch,
    matchValues,
    jaccardSimilarity,
    calculateSemanticOverlap,
} from '../utils/string.js';
import type { Property } from '../types/domain.js';

/** Comprehensive string match with multiple strategies */
export interface StringMatchResult {
    matched: boolean;
    score: number;
    type: 'exact' | 'fuzzy' | 'partial' | 'substring' | 'none';
    reason: string;
}

/** Split comma-separated values and normalize each */
function splitAndNormalize(value: string, canonicalMap: Record<string, string>): string[] {
    return value.split(',').map(v => normalizeTerm(v.trim(), canonicalMap));
}

export function matchStrings(
    requestValue: string,
    offerValue: string,
    operator: string,
    options?: { canonicalMap?: Record<string, string>; caseSensitive?: boolean }
): StringMatchResult {
    const canonicalMap = options?.canonicalMap ?? {};
    const caseSensitive = options?.caseSensitive ?? false;
    
    const normalizedRequest = normalizeTerm(requestValue, canonicalMap);
    const normalizedOfferParts = splitAndNormalize(offerValue, canonicalMap);
    const normalizedOffer = normalizedOfferParts.join(',');
    
    // Handle "is not" operator
    if (operator === 'is not') {
        const exact = exactMatch(normalizedOffer, normalizedRequest);
        if (exact) return { matched: false, score: -1, type: 'exact', reason: `Exact match violates 'is not'` };
        
        const fuzzy = fuzzyMatch(normalizedOffer, normalizedRequest);
        const contains = containsMatch(normalizedOffer, normalizedRequest, caseSensitive) ||
                         containsMatch(normalizedRequest, normalizedOffer, caseSensitive);
        
        if (fuzzy || contains) return { matched: false, score: -1, type: 'fuzzy', reason: `Soft match violates 'is not'` };
        return { matched: true, score: 1, type: 'exact', reason: `No match - satisfies 'is not'` };
    }
    
    // Handle "has" operator (exact tag membership in comma-separated list)
    if (operator === 'has') {
        const has = hasMatch(normalizedOffer, normalizedRequest, caseSensitive);
        if (has) return { matched: true, score: 1, type: 'exact', reason: `Has tag '${requestValue}'` };
        return { matched: false, score: 0, type: 'none', reason: `Does not have tag '${requestValue}'` };
    }
    
    // Handle "not has" operator - failed match is conflict
    if (operator === 'not has') {
        const has = hasMatch(normalizedOffer, normalizedRequest, caseSensitive);
        if (has) return { matched: false, score: -1, type: 'exact', reason: `Has tag '${requestValue}' violates 'not has'` };
        return { matched: true, score: 1, type: 'exact', reason: `Does not have tag '${requestValue}' - satisfies 'not has'` };
    }

    // Handle "contains" operator - check each part of comma-separated offer value.
    // Bidirectional: extraction fan-out phrases ("React developer") must credit
    // the shorter offer term ("React"), mirroring the 'is not' branch above.
    if (operator === 'contains') {
        const contains = normalizedOfferParts.some(part => containsMatch(part, normalizedRequest, caseSensitive) || containsMatch(normalizedRequest, part, caseSensitive));
        if (contains) return { matched: true, score: 1, type: 'partial', reason: `Contains '${requestValue}'` };
        return { matched: false, score: 0, type: 'none', reason: `Does not contain '${requestValue}'` };
    }
    
    // Handle "excludes" operator - failed match is conflict
    if (operator === 'excludes') {
        const contains = normalizedOfferParts.some(part => containsMatch(part, normalizedRequest, caseSensitive));
        if (contains) return { matched: false, score: -1, type: 'partial', reason: `Should exclude '${requestValue}'` };
        return { matched: true, score: 1, type: 'partial', reason: `Excludes '${requestValue}'` };
    }
    
    // Exact match against any part
    const exactPart = normalizedOfferParts.some(part => exactMatch(part, normalizedRequest));
    if (exactPart) return { matched: true, score: 1, type: 'exact', reason: 'Exact synonym match' };
    
    // Fuzzy match against any part
    let bestFuzzy = { score: 0, distance: 0, maxLen: 0 };
    for (const part of normalizedOfferParts) {
        const fuzzy = fuzzyMatchScore(part, normalizedRequest);
        if (fuzzy.score > bestFuzzy.score) bestFuzzy = fuzzy;
    }
    if (bestFuzzy.score > 0) {
        return { matched: true, score: bestFuzzy.score, type: 'fuzzy', reason: `Fuzzy match (${Math.round(bestFuzzy.score * 100)}%)` };
    }
    
    // Substring match as fallback
    const substring = normalizedOfferParts.some(part => 
        containsMatch(part, normalizedRequest, caseSensitive) ||
        containsMatch(normalizedRequest, part, caseSensitive)
    );
    if (substring) return { matched: true, score: 0.8, type: 'substring', reason: 'Partial match' };
    
    return { matched: false, score: 0, type: 'none', reason: 'No match' };
}

/**
 * Simple equality-based property matching (no ontology)
 * Matches condition against note properties by key, operator, and value
 */
export function matchPropertySimple(
    noteProperty: { key: string; operator: string; values: string[] },
    condition: { key: string; operator: string; values: string[] },
    caseSensitive = false
): boolean {
    if (noteProperty.key !== condition.key) return false;
    if (noteProperty.operator !== condition.operator) return false;
    return condition.values.some(conditionValue =>
        noteProperty.values.some(propValue => matchValues(propValue, conditionValue, caseSensitive))
    );
}

/**
 * Filter note properties into facts (role === 'fact' or operator === 'is') and constraints (role === 'constraint')
 * Markers are excluded from both.
 */
export function partitionProperties(properties: Property[]): { facts: Property[]; constraints: Property[] } {
    const facts: Property[] = [];
    const constraints: Property[] = [];
    for (const prop of properties) {
        if (prop.role === 'marker') continue;
        if (prop.role === 'fact' || prop.operator === 'is') facts.push(prop);
        else constraints.push(prop);
    }
    return { facts, constraints };
}

/**
 * Deterministic one-line match summary. No model runs here.
 */
export function summarizeMatch(result: {
    matches?: Array<unknown>;
    missing?: Property[];
    assumptions?: Array<{ key: string; source: string }>;
    unmet?: Array<{ key: string }>;
    scoreBreakdown?: { matched: number; required: number };
}): string {
    const matched = result.scoreBreakdown?.matched ?? result.matches?.length ?? 0;
    const required = result.scoreBreakdown?.required ?? matched + (result.missing?.length ?? 0);
    const missing = (result.unmet?.map(item => item.key) ?? result.missing?.map(prop => prop.key) ?? []).filter(Boolean);
    const assumed = result.assumptions ?? [];
    const parts = [`Matched ${matched} of ${required} requirements`];
    if (missing.length > 0) parts.push(`missing ${missing.slice(0, 2).join(', ')}`);
    const firstAssumed = assumed[0];
    if (firstAssumed) parts.push(`assumed ${firstAssumed.key} from ${firstAssumed.source}`);
    return `${parts.join('; ')}.`;
}

// Re-export string utilities for backward compatibility
export { levenshteinDistance, normalizeTerm, exactMatch, containsMatch, hasMatch, fuzzyMatchScore, fuzzyMatch, matchValues, jaccardSimilarity, calculateSemanticOverlap };