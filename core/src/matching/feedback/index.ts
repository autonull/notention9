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
} from './FeedbackStore.js';

export {
    // Learner functions
    updatePreferenceWeights,
    recalculateWeightsFromEvents,
} from './PreferenceLearner.js';

export {
    // Applier functions
    applyPreferenceBoost,
    reRankMatches,
    getTopMatches,
    type BoostedMatchResult,
    type ScoredMatchWithBoost,
} from './FeedbackApplier.js';

export {
    // Cross-key utilities
    buildCrossKeyMap,
} from './crossKeyUtils.js';