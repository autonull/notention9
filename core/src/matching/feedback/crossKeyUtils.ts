/**
 * Cross-key mapping utilities for feedback system
 * Shared between FeedbackApplier and PreferenceLearner
 */

import type { PropertyMatch } from '../types.js';
import type { PropertyFeedback } from './FeedbackStore.js';

/**
 * Build cross-key mapping from property matches
 * Uses requestKey !== offerKey as proxy for cross-key match
 */
export function buildCrossKeyMap(
    matches: (PropertyMatch | PropertyFeedback)[]
): Record<string, string[]> {
    const map: Record<string, string[]> = {};
    for (const m of matches) {
        const requestKey = 'requestKey' in m ? m.requestKey : m.requestProp.key;
        const offerKey = 'offerKey' in m ? m.offerKey : m.offerProp.key;
        
        if (requestKey !== offerKey) {
            if (!map[requestKey]) map[requestKey] = [];
            if (!map[requestKey].includes(offerKey)) {
                map[requestKey].push(offerKey);
            }
        }
    }
    return map;
}