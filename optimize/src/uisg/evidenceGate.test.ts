import { describe, expect, it } from 'vitest';
import { checkPromotionEvidence, DEFAULT_REQUIREMENTS, type VariantEvidence } from './evidenceGate.js';

const complete: VariantEvidence = {
    evidenceClass: 'human',
    sampleCount: 1,
    runId: 'probe-test',
    gates: {
        privacyInvariants: true,
        planValid: true,
        actionEffectsValid: true,
        manualA11yReview: true,
    },
};

describe('promotion evidence gate', () => {
    it('keeps missing evidence as candidate', () => {
        const verdict = checkPromotionEvidence();
        expect(verdict.status).toBe('candidate');
        expect(verdict.missing).toEqual(DEFAULT_REQUIREMENTS.gates);
        expect(verdict.reasons).toContain('no human session');
    });

    it('rejects a recorded privacy failure even with human samples', () => {
        const verdict = checkPromotionEvidence({
            ...complete,
            gates: { ...complete.gates, privacyInvariants: false },
        });
        expect(verdict.status).toBe('rejected');
        expect(verdict.failures).toEqual(['privacyInvariants']);
    });

    it('keeps complete synthetic evidence as candidate', () => {
        const verdict = checkPromotionEvidence({ ...complete, evidenceClass: 'synthetic' });
        expect(verdict.status).toBe('candidate');
        expect(verdict.reasons).toContain('no human session');
    });

    it('promotes only complete human evidence', () => {
        const verdict = checkPromotionEvidence(complete);
        expect(verdict.status).toBe('promotable');
        expect(verdict.reasons).toEqual([]);
        expect(verdict.evidence).toEqual(complete);
    });

    it('honours custom requirements', () => {
        const verdict = checkPromotionEvidence(
            { ...complete, gates: { ...complete.gates, manualA11yReview: undefined } },
            { gates: ['privacyInvariants'], humanSessions: 1 }
        );
        expect(verdict.status).toBe('promotable');
    });
});

describe('tiered promotion by effect risk', () => {
    const syntheticComplete: VariantEvidence = { ...complete, evidenceClass: 'synthetic' };

    it('promotes reversible risk on complete synthetic evidence, provisionally', () => {
        const verdict = checkPromotionEvidence(syntheticComplete, DEFAULT_REQUIREMENTS, 'normal');
        expect(verdict.status).toBe('promotable');
        expect(verdict.tier).toBe('reversible');
        expect(verdict.provisional).toBe(true);
    });

    it('lets automated a11y evidence satisfy manualA11yReview only on the reversible tier', () => {
        const automated: VariantEvidence = {
            ...syntheticComplete,
            a11yEvidence: 'automated',
            gates: { ...syntheticComplete.gates, manualA11yReview: undefined },
        };
        expect(checkPromotionEvidence(automated, DEFAULT_REQUIREMENTS, 'normal').status).toBe('promotable');
        expect(checkPromotionEvidence(automated, DEFAULT_REQUIREMENTS, 'caution').missing).toContain('manualA11yReview');
    });

    it('requires simulated personas in >= 2 contexts for caution risk', () => {
        const withoutSimulated = checkPromotionEvidence(syntheticComplete, DEFAULT_REQUIREMENTS, 'caution');
        expect(withoutSimulated.status).toBe('candidate');
        expect(withoutSimulated.reasons).toContain('simulated evidence required in >= 2 contexts');

        const oneContext = checkPromotionEvidence(
            { ...syntheticComplete, simulated: { sampleCount: 3, contexts: 1 } },
            DEFAULT_REQUIREMENTS, 'caution');
        expect(oneContext.status).toBe('candidate');

        const twoContexts = checkPromotionEvidence(
            { ...syntheticComplete, simulated: { sampleCount: 3, contexts: 2 } },
            DEFAULT_REQUIREMENTS, 'caution');
        expect(twoContexts.status).toBe('promotable');
        expect(twoContexts.provisional).toBe(true);
    });

    it('settles caution promotions with human evidence (not provisional)', () => {
        const verdict = checkPromotionEvidence(complete, DEFAULT_REQUIREMENTS, 'caution');
        expect(verdict.status).toBe('promotable');
        expect(verdict.provisional).toBe(false);
    });

    it('keeps destructive risk human-only regardless of synthetic completeness', () => {
        const verdict = checkPromotionEvidence(syntheticComplete, DEFAULT_REQUIREMENTS, 'destructive');
        expect(verdict.status).toBe('candidate');
        expect(verdict.tier).toBe('consequential');
        expect(verdict.reasons).toContain('no human session');
    });

    it('rejects recorded gate failures on every tier', () => {
        const verdict = checkPromotionEvidence(
            { ...syntheticComplete, gates: { ...syntheticComplete.gates, planValid: false } },
            DEFAULT_REQUIREMENTS, 'normal');
        expect(verdict.status).toBe('rejected');
        expect(verdict.failures).toEqual(['planValid']);
    });
});
