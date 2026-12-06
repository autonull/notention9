import { describe, it, expect } from 'vitest';
import { calculatePreferenceBoost, applyPreferenceBoost, reRankMatches, getTopMatches } from './FeedbackApplier.js';
import type { MatchResult, PropertyMatch, Property } from '../types.js';
import type { PreferenceWeights } from './FeedbackStore.js';

function createPropertyMatch(overrides: Partial<PropertyMatch> = {}): PropertyMatch {
    return {
        requestProp: { key: 'budget', operator: 'gte', values: ['1000'], weight: 1 },
        offerProp: { key: 'budget', operator: 'lte', values: ['2000'], weight: 1 },
        compatibility: 0.8,
        details: { type: 'range', score: 0.8 },
        ...overrides,
    };
}

function createMatchResult(overrides: Partial<MatchResult> = {}): MatchResult {
    return {
        score: 0.7,
        matches: [createPropertyMatch()],
        conflicts: [],
        missingKeys: [],
        ...overrides,
    };
}

function createWeights(overrides: Partial<PreferenceWeights> = {}): PreferenceWeights {
    return {
        keyWeights: {},
        operatorWeights: {},
        crossKeyWeights: {},
        matchTypeWeights: {},
        minEvents: 3,
        decayFactor: 0.95,
        updatedAt: new Date().toISOString(),
        ...overrides,
    };
}

describe('FeedbackApplier', () => {
    describe('calculatePreferenceBoost', () => {
        it('calculates boost from key weights', () => {
            const pm = createPropertyMatch();
            const weights = createWeights({ keyWeights: { budget: 0.3 } });
            const boost = calculatePreferenceBoost(pm, weights, {});
            // keyWeight * compatibility = 0.3 * 0.8 = 0.24
            expect(boost).toBeCloseTo(0.24, 2);
        });

        it('calculates boost from operator weights', () => {
            const pm = createPropertyMatch();
            const weights = createWeights({ operatorWeights: { gte: 0.2 } });
            const boost = calculatePreferenceBoost(pm, weights, {});
            // opWeight * compatibility * 0.5 = 0.2 * 0.8 * 0.5 = 0.08
            expect(boost).toBeCloseTo(0.08, 2);
        });

        it('calculates boost from match type weights', () => {
            const pm = createPropertyMatch();
            const weights = createWeights({ matchTypeWeights: { range: 0.25 } });
            const boost = calculatePreferenceBoost(pm, weights, {});
            // mtWeight * compatibility = 0.25 * 0.8 = 0.2
            expect(boost).toBeCloseTo(0.2, 2);
        });

        it('calculates cross-key boost when keys differ', () => {
            const pm = createPropertyMatch({
                requestProp: { key: 'budget', operator: 'gte', values: ['1000'], weight: 1 },
                offerProp: { key: 'price', operator: 'lte', values: ['2000'], weight: 1 },
            });
            const weights = createWeights({ crossKeyWeights: { 'budget->price': 0.4 } });
            const crossKeyMap = { budget: ['price'] };
            const boost = calculatePreferenceBoost(pm, weights, crossKeyMap);
            // crossWeight * compatibility * 0.8 = 0.4 * 0.8 * 0.8 = 0.256
            expect(boost).toBeCloseTo(0.256, 2);
        });

        it('returns 0 for unknown keys', () => {
            const pm = createPropertyMatch({ requestProp: { key: 'unknown', operator: 'eq', values: ['x'], weight: 1 } });
            const weights = createWeights();
            const boost = calculatePreferenceBoost(pm, weights, {});
            expect(boost).toBe(0);
        });

        it('sums multiple weight types', () => {
            const pm = createPropertyMatch();
            const weights = createWeights({
                keyWeights: { budget: 0.2 },
                operatorWeights: { gte: 0.1 },
                matchTypeWeights: { range: 0.15 },
            });
            const boost = calculatePreferenceBoost(pm, weights, {});
            // 0.2*0.8 + 0.1*0.8*0.5 + 0.15*0.8 = 0.16 + 0.04 + 0.12 = 0.32
            expect(boost).toBeCloseTo(0.32, 2);
        });
    });

    describe('applyPreferenceBoost', () => {
        it('applies boost to match result', () => {
            const result = createMatchResult();
            const weights = createWeights({ keyWeights: { budget: 0.3 } });
            const boosted = applyPreferenceBoost(result, weights);
            
            expect(boosted.adjustedScore).toBeGreaterThan(result.score);
            expect(boosted.boosts.budget).toBeGreaterThan(0);
        });

        it('handles conflicts with negative boost', () => {
            const result = createMatchResult({
                conflicts: [createPropertyMatch({ requestProp: { key: 'spam', operator: 'eq', values: ['bad'], weight: 1 } })],
            });
            const weights = createWeights({ keyWeights: { spam: -0.2 } });
            const boosted = applyPreferenceBoost(result, weights);
            
            expect(boosted.adjustedScore).toBeLessThanOrEqual(result.score);
        });

        it('clamps adjusted score to [0, 1]', () => {
            const result = createMatchResult({ score: 0.95 });
            const weights = createWeights({ keyWeights: { budget: 1.0 } });
            const boosted = applyPreferenceBoost(result, weights);
            
            expect(boosted.adjustedScore).toBeLessThanOrEqual(1);
        });

        it('handles empty matches', () => {
            const result = createMatchResult({ matches: [], score: 0.5 });
            const weights = createWeights();
            const boosted = applyPreferenceBoost(result, weights);
            
            expect(boosted.adjustedScore).toBe(0.5);
            expect(Object.keys(boosted.boosts)).toHaveLength(0);
        });
    });

    describe('reRankMatches', () => {
        it('re-ranks matches by adjusted score', () => {
            const matches = [
                { result: createMatchResult({ score: 0.5 }) },
                { result: createMatchResult({ score: 0.8 }) },
                { result: createMatchResult({ score: 0.3 }) },
            ];
            const weights = createWeights({ keyWeights: { budget: 0.5 } });
            const ranked = reRankMatches(matches, weights);
            
            expect(ranked[0].adjustedScore).toBeGreaterThanOrEqual(ranked[1].adjustedScore);
            expect(ranked[1].adjustedScore).toBeGreaterThanOrEqual(ranked[2].adjustedScore);
        });

        it('preserves original score', () => {
            const matches = [{ result: createMatchResult({ score: 0.7 }) }];
            const weights = createWeights();
            const ranked = reRankMatches(matches, weights);
            
            expect(ranked[0].originalScore).toBe(0.7);
        });
    });

    describe('getTopMatches', () => {
        it('returns top N matches', () => {
            const matches = [
                { result: createMatchResult({ score: 0.5 }) },
                { result: createMatchResult({ score: 0.8 }) },
                { result: createMatchResult({ score: 0.3 }) },
            ];
            const weights = createWeights();
            const top = getTopMatches(matches, weights, 2);
            
            expect(top).toHaveLength(2);
        });

        it('returns all matches if count exceeds length', () => {
            const matches = [{ result: createMatchResult({ score: 0.5 }) }];
            const weights = createWeights();
            const top = getTopMatches(matches, weights, 5);
            
            expect(top).toHaveLength(1);
        });
    });
});