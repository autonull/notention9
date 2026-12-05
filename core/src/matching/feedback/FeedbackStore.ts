/**
 * Feedback Store - Event persistence and retrieval
 * Handles loading/saving feedback events and preference weights to localStorage
 */

import type { Note, Property } from '../../types/index.js';
import type { MatchResult, PropertyMatch } from '../types.js';

/** Feedback event types */
export type FeedbackAction = 'accept' | 'reject';

/** Property-level feedback detail */
export interface PropertyFeedback {
    requestKey: string;
    requestOperator: string;
    requestValues: string[];
    offerKey: string;
    offerOperator: string;
    offerValues: string[];
    matchType: string;
    compatibility: number;
}

/** Single feedback event */
export interface MatchFeedbackEvent {
    id: string;
    timestamp: string;
    action: FeedbackAction;
    requestId: string;
    offerId: string;
    score: number;
    matches: PropertyFeedback[];
    conflicts: PropertyFeedback[];
    missingKeys: string[];
}

/** Learned preference weights */
export interface PreferenceWeights {
    /** Weight per property key (positive = prefer, negative = avoid) */
    keyWeights: Record<string, number>;
    /** Weight per operator */
    operatorWeights: Record<string, number>;
    /** Weight per cross-key mapping (requestKey->offerKey) */
    crossKeyWeights: Record<string, number>;
    /** Weight per match type */
    matchTypeWeights: Record<string, number>;
    /** Minimum events needed before weight is applied */
    minEvents: number;
    /** Decay factor for older events (0-1) */
    decayFactor: number;
    /** Last updated timestamp */
    updatedAt: string;
}

/** Configuration for feedback learning */
export interface FeedbackConfig {
    /** Maximum events to keep in memory */
    maxEvents: number;
    /** Learning rate for weight updates */
    learningRate: number;
    /** Minimum weight magnitude to apply */
    minWeightMagnitude: number;
    /** Maximum weight magnitude */
    maxWeightMagnitude: number;
    /** Decay factor per day */
    dailyDecay: number;
}

/** Default configuration */
export const DEFAULT_FEEDBACK_CONFIG: FeedbackConfig = {
    maxEvents: 1000,
    learningRate: 0.1,
    minWeightMagnitude: 0.01,
    maxWeightMagnitude: 1.0,
    dailyDecay: 0.95,
};

/** Default preference weights */
export const DEFAULT_PREFERENCE_WEIGHTS: PreferenceWeights = {
    keyWeights: {},
    operatorWeights: {},
    crossKeyWeights: {},
    matchTypeWeights: {},
    minEvents: 3,
    decayFactor: 0.95,
    updatedAt: new Date().toISOString(),
};

/** Storage keys */
const FEEDBACK_EVENTS_KEY = 'notention:match-feedback:events';
const PREFERENCE_WEIGHTS_KEY = 'notention:match-feedback:weights';
const FEEDBACK_CONFIG_KEY = 'notention:match-feedback:config';

/**
 * Check if running in browser environment
 */
function isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}

/**
 * Load feedback events from storage
 */
export function loadFeedbackEvents(): MatchFeedbackEvent[] {
    if (!isBrowser()) return [];
    try {
        const stored = localStorage.getItem(FEEDBACK_EVENTS_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

/**
 * Save feedback events to storage
 */
export function saveFeedbackEvents(events: MatchFeedbackEvent[]): void {
    if (!isBrowser()) return;
    try {
        localStorage.setItem(FEEDBACK_EVENTS_KEY, JSON.stringify(events));
    } catch {
        // Ignore storage errors
    }
}

/**
 * Load preference weights from storage
 */
export function loadPreferenceWeights(): PreferenceWeights {
    if (!isBrowser()) return DEFAULT_PREFERENCE_WEIGHTS;
    try {
        const stored = localStorage.getItem(PREFERENCE_WEIGHTS_KEY);
        if (!stored) return DEFAULT_PREFERENCE_WEIGHTS;
        const weights = JSON.parse(stored) as PreferenceWeights;
        // Merge with defaults to handle new fields
        return {
            ...DEFAULT_PREFERENCE_WEIGHTS,
            ...weights,
            keyWeights: { ...DEFAULT_PREFERENCE_WEIGHTS.keyWeights, ...weights.keyWeights },
            operatorWeights: { ...DEFAULT_PREFERENCE_WEIGHTS.operatorWeights, ...weights.operatorWeights },
            crossKeyWeights: { ...DEFAULT_PREFERENCE_WEIGHTS.crossKeyWeights, ...weights.crossKeyWeights },
            matchTypeWeights: { ...DEFAULT_PREFERENCE_WEIGHTS.matchTypeWeights, ...weights.matchTypeWeights },
        };
    } catch {
        return DEFAULT_PREFERENCE_WEIGHTS;
    }
}

/**
 * Save preference weights to storage
 */
export function savePreferenceWeights(weights: PreferenceWeights): void {
    if (!isBrowser()) return;
    try {
        localStorage.setItem(PREFERENCE_WEIGHTS_KEY, JSON.stringify(weights));
    } catch {
        // Ignore storage errors
    }
}

/**
 * Load feedback config from storage
 */
export function loadFeedbackConfig(): FeedbackConfig {
    if (!isBrowser()) return DEFAULT_FEEDBACK_CONFIG;
    try {
        const stored = localStorage.getItem(FEEDBACK_CONFIG_KEY);
        return stored ? { ...DEFAULT_FEEDBACK_CONFIG, ...JSON.parse(stored) } : DEFAULT_FEEDBACK_CONFIG;
    } catch {
        return DEFAULT_FEEDBACK_CONFIG;
    }
}

/**
 * Save feedback config to storage
 */
export function saveFeedbackConfig(config: FeedbackConfig): void {
    if (!isBrowser()) return;
    try {
        localStorage.setItem(FEEDBACK_CONFIG_KEY, JSON.stringify(config));
    } catch {
        // Ignore storage errors
    }
}

/**
 * Record a match feedback event
 */
import { generateId, clamp } from '../../utils/common.js';

export function recordMatchFeedback(
    action: FeedbackAction,
    request: Note,
    offer: Note,
    result: MatchResult,
    crossKeyMap?: Record<string, string[]>
): MatchFeedbackEvent {
    const event: MatchFeedbackEvent = {
        id: generateId(),
        timestamp: new Date().toISOString(),
        action,
        requestId: request.id,
        offerId: offer.id,
        score: result.score,
        matches: result.matches.map(pm => ({
            requestKey: pm.requestProp.key,
            requestOperator: pm.requestProp.operator,
            requestValues: pm.requestProp.values,
            offerKey: pm.offerProp.key,
            offerOperator: pm.offerProp.operator,
            offerValues: pm.offerProp.values,
            matchType: pm.details?.type ?? 'unknown',
            compatibility: pm.compatibility,
        })),
        conflicts: result.conflicts?.map(pm => ({
            requestKey: pm.requestProp.key,
            requestOperator: pm.requestProp.operator,
            requestValues: pm.requestProp.values,
            offerKey: pm.offerProp.key,
            offerOperator: pm.offerProp.operator,
            offerValues: pm.offerProp.values,
            matchType: pm.details?.type ?? 'unknown',
            compatibility: pm.compatibility,
        })) ?? [],
        missingKeys: result.missing?.map(m => m.key) ?? [],
    };

    const events = loadFeedbackEvents();
    const config = loadFeedbackConfig();
    events.push(event);
    if (events.length > config.maxEvents) {
        events.shift();
    }
    saveFeedbackEvents(events);
    return event;
}

/**
 * Export feedback corpus for offline prompt loop
 */
export interface FeedbackCorpusEntry {
    request: Note;
    offer: Note;
    result: MatchResult;
    action: FeedbackAction;
    timestamp: string;
}

export function exportFeedbackCorpus(): FeedbackCorpusEntry[] {
    const events = loadFeedbackEvents();
    return events.map(e => ({
        request: { id: e.requestId } as Note,
        offer: { id: e.offerId } as Note,
        result: { score: e.score, matches: [], conflicts: [], missing: [] },
        action: e.action,
        timestamp: e.timestamp,
    }));
}

/**
 * Get feedback statistics for UI display
 */
export interface MatchFeedbackStats {
    totalEvents: number;
    acceptCount: number;
    rejectCount: number;
    keyWeights: Record<string, number>;
    operatorWeights: Record<string, number>;
    crossKeyWeights: Record<string, number>;
    matchTypeWeights: Record<string, number>;
    lastUpdated: string;
}

export function getMatchFeedbackStats(): MatchFeedbackStats {
    const events = loadFeedbackEvents();
    const weights = loadPreferenceWeights();
    return {
        totalEvents: events.length,
        acceptCount: events.filter(e => e.action === 'accept').length,
        rejectCount: events.filter(e => e.action === 'reject').length,
        keyWeights: { ...weights.keyWeights },
        operatorWeights: { ...weights.operatorWeights },
        crossKeyWeights: { ...weights.crossKeyWeights },
        matchTypeWeights: { ...weights.matchTypeWeights },
        lastUpdated: weights.updatedAt,
    };
}

/**
 * Clear all feedback data
 */
export function clearFeedbackData(): void {
    if (!isBrowser()) return;
    localStorage.removeItem(FEEDBACK_EVENTS_KEY);
    localStorage.removeItem(PREFERENCE_WEIGHTS_KEY);
    localStorage.removeItem(FEEDBACK_CONFIG_KEY);
}