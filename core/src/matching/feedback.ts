/**
 * Match Feedback Loop (W4.2)
 * Tracks accept/reject feedback, learns local preference weights,
 * and applies them to re-rank future matches.
 * 
 * This is now a thin facade over the modular feedback system in ./feedback/
 */

import {
    recordMatchFeedback,
    getMatchFeedbackStats,
    clearFeedbackData,
} from './feedback/index.js';

export {
    // Types
    type FeedbackAction,
    type PropertyFeedback,
    type MatchFeedbackEvent,
    type PreferenceWeights,
    type FeedbackConfig,
    type FeedbackCorpusEntry,
    type MatchFeedbackStats,
    // Constants
    DEFAULT_FEEDBACK_CONFIG,
    DEFAULT_PREFERENCE_WEIGHTS,
    // Store functions
    loadFeedbackEvents,
    saveFeedbackEvents,
    loadPreferenceWeights,
    savePreferenceWeights,
    loadFeedbackConfig,
    saveFeedbackConfig,
    recordMatchFeedback,
    exportFeedbackCorpus,
    getMatchFeedbackStats,
    clearFeedbackData,
    // Learner functions
    updatePreferenceWeights,
    recalculateWeightsFromEvents,
    // Applier functions
    applyPreferenceBoost,
    reRankMatches,
    getTopMatches,
    type BoostedMatchResult,
    type ScoredMatchWithBoost,
} from './feedback/index.js';

/**
 * React hook for using match feedback in UI
 * This is a placeholder for a React hook implementation
 * The actual hook would be in ui/src/hooks/useMatchFeedback.ts
 */
export function useMatchFeedback() {
    return {
        recordAccept: (request: any, offer: any, result: any, crossKeyMap?: Record<string, string[]>) =>
            recordMatchFeedback('accept', request, offer, result, crossKeyMap),
        recordReject: (request: any, offer: any, result: any, crossKeyMap?: Record<string, string[]>) =>
            recordMatchFeedback('reject', request, offer, result, crossKeyMap),
        getStats: getMatchFeedbackStats,
        clear: clearFeedbackData,
    };
}