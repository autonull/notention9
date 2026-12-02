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
