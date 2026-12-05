/**
 * Feedback Applier - Score boosting and re-ranking
 * Applies learned preference weights to match results
 */

import { clamp } from '../../utils/common.js';
import type { MatchResult, PropertyMatch } from '../types.js';
import type { PreferenceWeights, PropertyFeedback } from './FeedbackStore.js';

/** Result of applying preference boost */
export interface BoostedMatchResult {
    adjustedScore: number;
    boosts: Record<string, number>;
}

/**
 * Calculate preference boost for a single property match
 */
export function calculatePreferenceBoost(
    pm: PropertyMatch,
    weights: PreferenceWeights,
    crossKeyMap: Record<string, string[]>
): number {
    let boost = 0;

    // Key weight
    const keyWeight = weights.keyWeights[pm.requestProp.key] ?? 0;
    boost += keyWeight * pm.compatibility;

    // Operator weight
    const opWeight = weights.operatorWeights[pm.requestProp.operator] ?? 0;
    boost += opWeight * pm.compatibility * 0.5;

    // Cross-key weight
    const isCrossKey = pm.requestProp.key !== pm.offerProp.key && crossKeyMap[pm.requestProp.key]?.includes(pm.offerProp.key);
    if (isCrossKey) {
        const crossKey = `${pm.requestProp.key}->${pm.offerProp.key}`;
        const crossWeight = weights.crossKeyWeights[crossKey] ?? 0;
        boost += crossWeight * pm.compatibility * 0.8;
    }

    // Match type weight
    const mtWeight = weights.matchTypeWeights[pm.details?.type ?? 'unknown'] ?? 0;
    boost += mtWeight * pm.compatibility;

    return boost;
}

/**
 * Apply preference boost to a match result
 */
export function applyPreferenceBoost(
    result: MatchResult,
    weights: PreferenceWeights
): BoostedMatchResult {
    const crossKeyMap = buildCrossKeyMap(result.matches);
    const boosts: Record<string, number> = {};
    let totalBoost = 0;
    let totalCompatibility = 0;

    // Calculate boosts for matches
    for (const m of result.matches) {
        const boost = calculatePreferenceBoost(m, weights, crossKeyMap);
        if (boost !== 0) {
            const key = m.requestProp.key;
            boosts[key] = (boosts[key] ?? 0) + boost;
            totalBoost += boost;
            totalCompatibility += m.compatibility;
        }
    }

    // Calculate boosts for conflicts (negative boost)
    for (const m of result.conflicts ?? []) {
        const boost = calculatePreferenceBoost(m, weights, crossKeyMap);
        if (boost !== 0) {
            const key = m.requestProp.key;
            boosts[key] = (boosts[key] ?? 0) + boost;
            totalBoost += boost;
            totalCompatibility += Math.abs(m.compatibility);
        }
    }

    // Normalize boost by total compatibility to keep it proportional
    const normalizedBoost = totalCompatibility > 0 ? totalBoost / totalCompatibility : 0;
    const adjustedScore = clamp(result.score + normalizedBoost, 0, 1);

    return { adjustedScore, boosts };
}

/**
 * Build cross-key mapping from property matches
 * Uses requestKey !== offerKey as proxy for cross-key match
 */
function buildCrossKeyMap(matches: PropertyMatch[]): Record<string, string[]> {
    const map: Record<string, string[]> = {};
    for (const m of matches) {
        if (m.requestProp.key !== m.offerProp.key) {
            if (!map[m.requestProp.key]) map[m.requestProp.key] = [];
            if (!map[m.requestProp.key].includes(m.offerProp.key)) {
                map[m.requestProp.key].push(m.offerProp.key);
            }
        }
    }
    return map;
}

/**
 * Re-rank an array of scored matches by applying preference boost
 */
export interface ScoredMatchWithBoost {
    match: any; // ScoredMatch type from bidirectional
    originalScore: number;
    adjustedScore: number;
    boosts: Record<string, number>;
}

export function reRankMatches(
    matches: any[],
    weights: PreferenceWeights
): ScoredMatchWithBoost[] {
    const boosted = matches.map(m => {
        const result = m.result;
        const { adjustedScore, boosts } = applyPreferenceBoost(result, weights);
        return {
            match: m,
            originalScore: result.score,
            adjustedScore,
            boosts,
        };
    });

    // Sort by adjusted score descending
    return boosted.sort((a, b) => b.adjustedScore - a.adjustedScore);
}

/**
 * Get the top N matches after applying preference boost
 */
export function getTopMatches(
    matches: any[],
    weights: PreferenceWeights,
    count: number
): ScoredMatchWithBoost[] {
    return reRankMatches(matches, weights).slice(0, count);
}