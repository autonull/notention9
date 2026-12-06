import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    loadFeedbackEvents,
    saveFeedbackEvents,
    loadPreferenceWeights,
    savePreferenceWeights,
    loadFeedbackConfig,
    saveFeedbackConfig,
    recordMatchFeedback,
    DEFAULT_FEEDBACK_CONFIG,
    DEFAULT_PREFERENCE_WEIGHTS,
    type MatchFeedbackEvent,
    type PreferenceWeights,
    type FeedbackConfig,
} from './FeedbackStore.js';
import type { Note, MatchResult } from '../types.js';

// Mock localStorage and window for browser environment
const localStorageMock = {
    store: {} as Record<string, string>,
    getItem(key: string) {
        return this.store[key] ?? null;
    },
    setItem(key: string, value: string) {
        this.store[key] = value;
    },
    removeItem(key: string) {
        delete this.store[key];
    },
    clear() {
        this.store = {};
    },
};

Object.defineProperty(global, 'localStorage', {
    value: localStorageMock,
    writable: true,
});

// Mock window for isBrowser() check
Object.defineProperty(global, 'window', {
    value: { localStorage: localStorageMock },
    writable: true,
});

describe('FeedbackStore', () => {
    beforeEach(() => {
        localStorageMock.clear();
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2024-01-01T00:00:00.000Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    describe('loadFeedbackEvents / saveFeedbackEvents', () => {
        it('returns empty array when no events stored', () => {
            const events = loadFeedbackEvents();
            expect(events).toEqual([]);
        });

        it('saves and loads events', () => {
            const events: MatchFeedbackEvent[] = [
                { id: '1', timestamp: '2024-01-01T00:00:00.000Z', action: 'accept', requestId: 'r1', offerId: 'o1', score: 0.8, matches: [], conflicts: [], missingKeys: [] },
            ];
            saveFeedbackEvents(events);
            const loaded = loadFeedbackEvents();
            expect(loaded).toEqual(events);
        });

        it('handles corrupted JSON gracefully', () => {
            localStorageMock.setItem('notention:match-feedback:events', 'invalid json');
            const events = loadFeedbackEvents();
            expect(events).toEqual([]);
        });
    });

    describe('loadPreferenceWeights / savePreferenceWeights', () => {
        it('returns default weights when none stored', () => {
            const weights = loadPreferenceWeights();
            expect(weights).toEqual(DEFAULT_PREFERENCE_WEIGHTS);
        });

        it('saves and loads weights', () => {
            const weights: PreferenceWeights = {
                ...DEFAULT_PREFERENCE_WEIGHTS,
                keyWeights: { budget: 0.5 },
            };
            savePreferenceWeights(weights);
            const loaded = loadPreferenceWeights();
            expect(loaded.keyWeights.budget).toBe(0.5);
        });

        it('merges with defaults for new fields', () => {
            // Simulate old stored weights without new fields
            localStorageMock.setItem('notention:match-feedback:weights', JSON.stringify({
                keyWeights: { budget: 0.3 },
            }));
            const weights = loadPreferenceWeights();
            expect(weights.keyWeights.budget).toBe(0.3);
            expect(weights.operatorWeights).toEqual({});
            expect(weights.minEvents).toBe(DEFAULT_PREFERENCE_WEIGHTS.minEvents);
        });
    });

    describe('loadFeedbackConfig / saveFeedbackConfig', () => {
        it('returns default config when none stored', () => {
            const config = loadFeedbackConfig();
            expect(config).toEqual(DEFAULT_FEEDBACK_CONFIG);
        });

        it('saves and loads config', () => {
            const config: FeedbackConfig = {
                ...DEFAULT_FEEDBACK_CONFIG,
                maxEvents: 500,
                learningRate: 0.2,
            };
            saveFeedbackConfig(config);
            const loaded = loadFeedbackConfig();
            expect(loaded.maxEvents).toBe(500);
            expect(loaded.learningRate).toBe(0.2);
        });

        it('merges with defaults for missing fields', () => {
            localStorageMock.setItem('notention:match-feedback:config', JSON.stringify({ maxEvents: 200 }));
            const config = loadFeedbackConfig();
            expect(config.maxEvents).toBe(200);
            expect(config.learningRate).toBe(DEFAULT_FEEDBACK_CONFIG.learningRate);
        });

        it('loadFeedbackConfig returns default when localStorage unavailable', () => {
            // Temporarily remove localStorage
            const originalLocalStorage = global.localStorage;
            // @ts-expect-error - deleting for test
            delete global.localStorage;
            
            const config = loadFeedbackConfig();
            expect(config).toEqual(DEFAULT_FEEDBACK_CONFIG);
            
            global.localStorage = originalLocalStorage;
        });
    });

    describe('recordMatchFeedback', () => {
        function createNote(overrides: Partial<Note> = {}): Note {
            return {
                id: 'note-1',
                title: 'Test',
                content: 'Content',
                properties: {},
                tags: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                pubkey: 'pubkey1',
                ...overrides,
            };
        }

        function createMatchResult(overrides: Partial<MatchResult> = {}): MatchResult {
            return {
                score: 0.8,
                matches: [],
                conflicts: [],
                missingKeys: [],
                ...overrides,
            };
        }

        it('creates feedback event from match result', () => {
            const request = createNote({ id: 'req-1' });
            const offer = createNote({ id: 'off-1' });
            const result = createMatchResult({
                matches: [{
                    requestProp: { key: 'budget', operator: 'gte', values: ['1000'], weight: 1 },
                    offerProp: { key: 'budget', operator: 'lte', values: ['2000'], weight: 1 },
                    compatibility: 0.8,
                    details: { type: 'range', score: 0.8 },
                }],
                conflicts: [],
                missing: [{ key: 'location', operator: 'eq', values: ['SF'], weight: 1 }],
            });

            const event = recordMatchFeedback('accept', request, offer, result);

            expect(event.id).toBeDefined();
            expect(event.action).toBe('accept');
            expect(event.requestId).toBe('req-1');
            expect(event.offerId).toBe('off-1');
            expect(event.score).toBe(0.8);
            expect(event.matches).toHaveLength(1);
            expect(event.matches[0].requestKey).toBe('budget');
            expect(event.missingKeys).toEqual(['location']);
        });

        it('converts conflicts to PropertyFeedback', () => {
            const request = createNote();
            const offer = createNote();
            const result = createMatchResult({
                conflicts: [{
                    requestProp: { key: 'spam', operator: 'eq', values: ['bad'], weight: 1 },
                    offerProp: { key: 'spam', operator: 'eq', values: ['bad'], weight: 1 },
                    compatibility: 0.9,
                    details: { type: 'exact', score: 0.9 },
                }],
            });

            const event = recordMatchFeedback('reject', request, offer, result);

            expect(event.conflicts).toHaveLength(1);
            expect(event.conflicts[0].requestKey).toBe('spam');
        });

        it('uses crossKeyMap when provided', () => {
            const request = createNote();
            const offer = createNote();
            const result = createMatchResult({
                matches: [{
                    requestProp: { key: 'budget', operator: 'gte', values: ['1000'], weight: 1 },
                    offerProp: { key: 'price', operator: 'lte', values: ['2000'], weight: 1 },
                    compatibility: 0.8,
                    details: { type: 'range', score: 0.8 },
                }],
            });
            const crossKeyMap = { budget: ['price'] };

            const event = recordMatchFeedback('accept', request, offer, result, crossKeyMap);

            // The function should use the provided crossKeyMap
            expect(event.matches[0].offerKey).toBe('price');
        });
    });
});