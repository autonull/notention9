import { describe, it, expect } from 'vitest';
import {
    allMeasuredPass,
    measuredResult,
    skippedMetrics,
    skippedResult,
    type PerfBudgetResult,
} from './perfBudget.js';

describe('measuredResult', () => {
    it('passes at or under budget and fails over it', () => {
        expect(measuredResult(2500, 2500)).toEqual({ budget: 2500, actual: 2500, status: 'pass' });
        expect(measuredResult(200, 201)).toEqual({ budget: 200, actual: 201, status: 'fail' });
    });
});

describe('skippedResult', () => {
    it('reports a null actual with skipped status, never a fabricated 0', () => {
        expect(skippedResult(2500)).toEqual({ budget: 2500, actual: null, status: 'skipped' });
    });
});

describe('allMeasuredPass / skippedMetrics', () => {
    const results: Record<string, PerfBudgetResult> = {
        heuristicExtraction: measuredResult(300, 42),
        tti: skippedResult(2500),
        inp: skippedResult(200),
    };

    it('passes overall when measured results pass and others are skipped', () => {
        expect(allMeasuredPass(results)).toBe(true);
        expect(skippedMetrics(results)).toEqual(['tti', 'inp']);
    });

    it('fails overall when a measured result exceeds its budget', () => {
        expect(allMeasuredPass({ ...results, inp: measuredResult(200, 500) })).toBe(false);
    });
});
