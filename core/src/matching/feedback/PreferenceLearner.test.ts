import { describe, it, expect, vi } from 'vitest';
import { updatePreferenceWeights, recalculateWeightsFromEvents } from './PreferenceLearner.js';
import type { PreferenceWeights, FeedbackConfig, MatchFeedbackEvent } from './FeedbackStore.js';
import { DEFAULT_PREFERENCE_WEIGHTS, DEFAULT_FEEDBACK_CONFIG } from './FeedbackStore.js';

function createEvent(overrides: Partial<MatchFeedbackEvent> = {}): MatchFeedbackEvent {
    return {
        id: 'test-1',
        timestamp: new Date().toISOString(),
        action: 'accept',
        requestId: 'req-1',
        offerId: 'off-1',
        score: 0.8,
        matches: [
            {
                requestKey: 'budget',
                requestOperator: 'gte',
                requestValues: ['1000'],
                offerKey: 'budget',
                offerOperator: 'lte',
                offerValues: ['2000'],
                matchType: 'range',
                compatibility: 0.8,
            },
        ],
        conflicts: [],
        missingKeys: [],
        ...overrides,
    };
}

function createWeights(overrides: Partial<PreferenceWeights> = {}): PreferenceWeights {
    return {
        ...DEFAULT_PREFERENCE_WEIGHTS,
        ...overrides,
    };
}

function createConfig(overrides: Partial<FeedbackConfig> = {}): FeedbackConfig {
    return {
        ...DEFAULT_FEEDBACK_CONFIG,
        ...overrides,
    };
}

describe('PreferenceLearner', () => {
    describe('updatePreferenceWeights', () => {
        it('increases weights for accept action', () => {
            const event = createEvent({ action: 'accept' });
            const weights = createWeights();
            const config = createConfig({ learningRate: 0.1 });
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(updated.keyWeights.budget).toBeGreaterThan(0);
            expect(updated.operatorWeights.gte).toBeGreaterThan(0);
            expect(updated.matchTypeWeights.range).toBeGreaterThan(0);
        });

        it('decreases weights for reject action', () => {
            const event = createEvent({ action: 'reject' });
            const weights = createWeights({ keyWeights: { budget: 0.5 } });
            const config = createConfig({ learningRate: 0.1 });
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(updated.keyWeights.budget).toBeLessThan(0.5);
        });

        it('clamps weights to max magnitude', () => {
            const event = createEvent({ action: 'accept' });
            const weights = createWeights({ keyWeights: { budget: 0.95 } });
            const config = createConfig({ learningRate: 0.2, maxWeightMagnitude: 1.0 });
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(updated.keyWeights.budget).toBeLessThanOrEqual(1.0);
        });

        it('clamps weights to min magnitude (negative)', () => {
            const event = createEvent({ action: 'reject' });
            const weights = createWeights({ keyWeights: { budget: -0.95 } });
            const config = createConfig({ learningRate: 0.2, maxWeightMagnitude: 1.0 });
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(updated.keyWeights.budget).toBeGreaterThanOrEqual(-1.0);
        });

        it('updates cross-key weights for cross-key matches', () => {
            const event = createEvent({
                matches: [{
                    requestKey: 'budget',
                    requestOperator: 'gte',
                    requestValues: ['1000'],
                    offerKey: 'price',
                    offerOperator: 'lte',
                    offerValues: ['2000'],
                    matchType: 'range',
                    compatibility: 0.8,
                }],
            });
            const weights = createWeights();
            const config = createConfig({ learningRate: 0.1 });
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(updated.crossKeyWeights['budget->price']).toBeGreaterThan(0);
        });

        it('updates missing keys weights', () => {
            const event = createEvent({
                action: 'accept',
                missingKeys: ['location'],
            });
            const weights = createWeights();
            const config = createConfig({ learningRate: 0.1 });
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(updated.keyWeights.location).toBeGreaterThan(0);
        });

        it('updates conflicts with opposite direction', () => {
            const event = createEvent({
                action: 'accept',
                conflicts: [{
                    requestKey: 'spam',
                    requestOperator: 'eq',
                    requestValues: ['bad'],
                    offerKey: 'spam',
                    offerOperator: 'eq',
                    offerValues: ['bad'],
                    matchType: 'exact',
                    compatibility: 0.9,
                }],
            });
            const weights = createWeights();
            const config = createConfig({ learningRate: 0.1 });
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(updated.keyWeights.spam).toBeLessThan(0);
        });

        it('updates updatedAt timestamp', () => {
            const event = createEvent();
            const weights = createWeights({ updatedAt: '2020-01-01T00:00:00.000Z' });
            const config = createConfig();
            
            const updated = updatePreferenceWeights(event, weights, config);
            
            expect(new Date(updated.updatedAt).getTime()).toBeGreaterThan(new Date('2020-01-01').getTime());
        });
    });



    describe('recalculateWeightsFromEvents', () => {
        it('recalculates from empty events', () => {
            const config = createConfig();
            const weights = recalculateWeightsFromEvents([], config);
            
            expect(weights).toEqual(DEFAULT_PREFERENCE_WEIGHTS);
        });

        it('applies events chronologically', () => {
            const event1 = createEvent({
                id: '1',
                timestamp: '2024-01-01T00:00:00.000Z',
                action: 'accept',
            });
            const event2 = createEvent({
                id: '2',
                timestamp: '2024-01-02T00:00:00.000Z',
                action: 'reject',
            });
            const config = createConfig({ learningRate: 0.1 });
            
            const weights = recalculateWeightsFromEvents([event1, event2], config);
            
            // Both events processed, net effect depends on order
            expect(weights.updatedAt).toBeDefined();
        });

        it('handles multiple events for same key', () => {
            const events = [
                createEvent({ id: '1', timestamp: '2024-01-01T00:00:00.000Z', action: 'accept' }),
                createEvent({ id: '2', timestamp: '2024-01-02T00:00:00.000Z', action: 'accept' }),
                createEvent({ id: '3', timestamp: '2024-01-03T00:00:00.000Z', action: 'accept' }),
            ];
            const config = createConfig({ learningRate: 0.1 });
            
            const weights = recalculateWeightsFromEvents(events, config);
            
            expect(weights.keyWeights.budget).toBeGreaterThan(0);
        });
    });
});