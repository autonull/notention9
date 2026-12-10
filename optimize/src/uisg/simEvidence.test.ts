import { describe, expect, it } from 'vitest';
import { buildSimulatedManifest, type SimulatedRun } from './simEvidence.js';
import { checkPromotionEvidence, DEFAULT_REQUIREMENTS } from './evidenceGate.js';

const runs: SimulatedRun[] = [
    { surfaceVariant: 'surface.notesview/sidebar-collapsed', context: 'desktop', passed: true },
    { surfaceVariant: 'surface.notesview/sidebar-collapsed', context: 'mobile', passed: true },
    { surfaceVariant: 'surface.match-card/compact', context: 'desktop', passed: true },
    { surfaceVariant: 'surface.match-card/compact', context: 'mobile', passed: false },
];

describe('buildSimulatedManifest (§3.9)', () => {
    it('aggregates passed runs per surface/variant with distinct context count', () => {
        const manifest = buildSimulatedManifest(runs, { runId: 'sim-1' });
        const collapsed = manifest.variants['surface.notesview/sidebar-collapsed']!;
        expect(collapsed.simulated).toEqual({ sampleCount: 2, contexts: 2, runId: 'sim-1' });
        expect(collapsed.evidenceClass).toBe('synthetic');
        expect(collapsed.gates).toMatchObject({ privacyInvariants: true, planValid: true, actionEffectsValid: true });
        expect(collapsed.gates.manualA11yReview).toBeUndefined();
    });

    it('fails gates for a group with any failed run and counts only passed contexts', () => {
        const manifest = buildSimulatedManifest(runs, { runId: 'sim-1' });
        const compact = manifest.variants['surface.match-card/compact']!;
        expect(compact.simulated).toEqual({ sampleCount: 1, contexts: 1, runId: 'sim-1' });
        expect(compact.gates.privacyInvariants).toBe(false);
    });

    it('records manualA11yReview only from an explicit attestation', () => {
        const manifest = buildSimulatedManifest(runs, { runId: 'sim-1', a11yReviewed: true, a11yEvidence: 'manual' });
        expect(manifest.variants['surface.notesview/sidebar-collapsed']!.gates.manualA11yReview).toBe(true);
        expect(manifest.variants['surface.notesview/sidebar-collapsed']!.a11yEvidence).toBe('manual');
    });
});

describe('caution-tier verdict over a simulated manifest (§3.9)', () => {
    it('stays candidate at caution risk without a manual a11y attestation', () => {
        const manifest = buildSimulatedManifest(runs, { runId: 'sim-1' });
        const verdict = checkPromotionEvidence(
            manifest.variants['surface.notesview/sidebar-collapsed'],
            DEFAULT_REQUIREMENTS,
            'caution'
        );
        expect(verdict.tier).toBe('caution');
        expect(verdict.status).toBe('candidate');
        expect(verdict.reasons).toContain('manualA11yReview not recorded');
    });

    it('promotes provisionally at caution risk with simulated evidence + attestation', () => {
        const manifest = buildSimulatedManifest(runs, { runId: 'sim-1', a11yReviewed: true, a11yEvidence: 'manual' });
        const verdict = checkPromotionEvidence(
            manifest.variants['surface.notesview/sidebar-collapsed'],
            DEFAULT_REQUIREMENTS,
            'caution'
        );
        expect(verdict.status).toBe('promotable');
        expect(verdict.provisional).toBe(true);
    });

    it('does not promote a caution surface on simulated evidence in one context', () => {
        const oneContext: SimulatedRun[] = [
            { surfaceVariant: 'surface.notesview/sidebar-collapsed', context: 'desktop', passed: true },
            { surfaceVariant: 'surface.notesview/sidebar-collapsed', context: 'desktop', passed: true },
        ];
        const manifest = buildSimulatedManifest(oneContext, { runId: 'sim-1', a11yReviewed: true });
        const verdict = checkPromotionEvidence(
            manifest.variants['surface.notesview/sidebar-collapsed'],
            DEFAULT_REQUIREMENTS,
            'caution'
        );
        expect(verdict.status).not.toBe('promotable');
    });
});
