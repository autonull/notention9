/**
 * Preference Learner - Weight calculation and decay
 * Handles learning preference weights from feedback events
 */

import { clamp } from '../../utils/common.js';
import type { PreferenceWeights, FeedbackConfig, MatchFeedbackEvent, PropertyFeedback } from './FeedbackStore.js';
import { DEFAULT_PREFERENCE_WEIGHTS } from './FeedbackStore.js';

/**
 * Update preference weights based on a feedback event
 */
export function updatePreferenceWeights(
    event: MatchFeedbackEvent,
    currentWeights: PreferenceWeights,
    config: FeedbackConfig
): PreferenceWeights {
    const { learningRate, minWeightMagnitude, maxWeightMagnitude, dailyDecay } = config;
    const isAccept = event.action === 'accept';
    const direction = isAccept ? 1 : -1;

    // Decay existing weights based on time
    const decayedWeights = decayWeights(currentWeights, dailyDecay);

    // Build cross-key map from matches
    const crossKeyMap = buildCrossKeyMap(event.matches);

    // Update weights for each matched property
    for (const pm of event.matches) {
        updateWeightForMatch(pm, decayedWeights, crossKeyMap, direction, learningRate, minWeightMagnitude, maxWeightMagnitude);
    }

    // Also update for conflicts (they indicate unwanted matches)
    for (const pm of event.conflicts) {
        updateWeightForMatch(pm, decayedWeights, crossKeyMap, -direction, learningRate, minWeightMagnitude, maxWeightMagnitude);
    }

    // Update missing keys (indicate desired properties not found)
    for (const key of event.missingKeys) {
        const current = decayedWeights.keyWeights[key] ?? 0;
        decayedWeights.keyWeights[key] = clamp(current + direction * learningRate * 0.5, -maxWeightMagnitude, maxWeightMagnitude);
    }

    decayedWeights.updatedAt = new Date().toISOString();
    return decayedWeights;
}

/**
 * Build cross-key mapping from property matches
 * Uses requestKey !== offerKey as proxy for cross-key match
 */
function buildCrossKeyMap(matches: PropertyFeedback[]): Record<string, string[]> {
    const map: Record<string, string[]> = {};
    for (const m of matches) {
        if (m.requestKey !== m.offerKey) {
            if (!map[m.requestKey]) map[m.requestKey] = [];
            if (!map[m.requestKey].includes(m.offerKey)) {
                map[m.requestKey].push(m.offerKey);
            }
        }
    }
    return map;
}

/**
 * Update weights for a single property match
 */
function updateWeightForMatch(
    pm: PropertyFeedback,
    weights: PreferenceWeights,
    crossKeyMap: Record<string, string[]>,
    direction: number,
    learningRate: number,
    minMagnitude: number,
    maxMagnitude: number
): void {
    // Key weight
    const keyCurrent = weights.keyWeights[pm.requestKey] ?? 0;
    weights.keyWeights[pm.requestKey] = clamp(keyCurrent + direction * learningRate, -maxMagnitude, maxMagnitude);

    // Operator weight
    const opCurrent = weights.operatorWeights[pm.requestOperator] ?? 0;
    weights.operatorWeights[pm.requestOperator] = clamp(opCurrent + direction * learningRate * 0.5, -maxMagnitude, maxMagnitude);

    // Cross-key weight
    const isCrossKey = pm.requestKey !== pm.offerKey && crossKeyMap[pm.requestKey]?.includes(pm.offerKey);
    if (isCrossKey) {
        const crossKey = `${pm.requestKey}->${pm.offerKey}`;
        const crossCurrent = weights.crossKeyWeights[crossKey] ?? 0;
        weights.crossKeyWeights[crossKey] = clamp(crossCurrent + direction * learningRate * 0.8, -maxMagnitude, maxMagnitude);
    }

    // Match type weight
    const mtCurrent = weights.matchTypeWeights[pm.matchType] ?? 0;
    weights.matchTypeWeights[pm.matchType] = clamp(mtCurrent + direction * learningRate * 0.3, -maxMagnitude, maxMagnitude);
}

/**
 * Decay weights based on time elapsed since last update
 */
function decayWeights(weights: PreferenceWeights, dailyDecay: number): PreferenceWeights {
    const lastUpdated = new Date(weights.updatedAt).getTime();
    const now = Date.now();
    const daysSinceUpdate = (now - lastUpdated) / (1000 * 60 * 60 * 24);

    if (daysSinceUpdate < 1) return { ...weights };

    const decayFactor = Math.pow(dailyDecay, daysSinceUpdate);

    return {
        ...weights,
        keyWeights: decayObject(weights.keyWeights, decayFactor),
        operatorWeights: decayObject(weights.operatorWeights, decayFactor),
        crossKeyWeights: decayObject(weights.crossKeyWeights, decayFactor),
        matchTypeWeights: decayObject(weights.matchTypeWeights, decayFactor),
    };
}

/**
 * Apply decay factor to all values in an object
 */
function decayObject(obj: Record<string, number>, factor: number): Record<string, number> {
    const result: Record<string, number> = {};
    for (const [key, value] of Object.entries(obj)) {
        const decayed = value * factor;
        // Remove weights that have decayed below minimum threshold
        if (Math.abs(decayed) >= 0.001) {
            result[key] = decayed;
        }
    }
    return result;
}

/**
 * Recalculate all weights from scratch based on all events
 * Useful for batch updates or after config changes
 */
export function recalculateWeightsFromEvents(
    events: MatchFeedbackEvent[],
    config: FeedbackConfig
): PreferenceWeights {
    let weights = { ...DEFAULT_PREFERENCE_WEIGHTS };

    // Sort events by timestamp to process chronologically
    const sortedEvents = [...events].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    for (const event of sortedEvents) {
        weights = updatePreferenceWeights(event, weights, config);
    }

    return weights;
}