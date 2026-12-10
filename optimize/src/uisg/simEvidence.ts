import type { VariantEvidence } from './evidenceGate.js';

/**
 * Caution-tier simulated evidence producer (TODO46 §3.9): aggregate completed
 * simulator persona runs into the manifest shape `decide --evidence` already
 * consumes (`readEvidenceManifest`). The aggregator only records what runs
 * actually completed — gate booleans for privacy/plan/action derive from run
 * outcomes, and `manualA11yReview` is attested only via the explicit
 * `a11yReviewed` input (a human attestation, never inferred from a run).
 * Emitting the first real manifest requires an actual simulator relay run;
 * nothing here fabricates completions.
 */

export interface SimulatedRun {
    /** `<surfaceId>/<variantId>` the persona run exercised. */
    surfaceVariant: string;
    /** uisg context profile id the run completed in (e.g. desktop, mobile). */
    context: string;
    passed: boolean;
}

export interface SimulatedManifestOptions {
    runId: string;
    /** Human-attested manual a11y review for the surface(s); default false. */
    a11yReviewed?: boolean | undefined;
    a11yEvidence?: 'automated' | 'manual' | undefined;
}

export function buildSimulatedManifest(
    runs: readonly SimulatedRun[],
    options: SimulatedManifestOptions
): { variants: Record<string, VariantEvidence> } {
    const groups = new Map<string, SimulatedRun[]>();
    for (const run of runs) {
        if (!run.surfaceVariant) continue;
        groups.set(run.surfaceVariant, [...(groups.get(run.surfaceVariant) ?? []), run]);
    }
    const variants: Record<string, VariantEvidence> = {};
    for (const [key, group] of groups) {
        const passed = group.filter(r => r.passed);
        const allPassed = group.length > 0 && passed.length === group.length;
        variants[key] = {
            evidenceClass: 'synthetic',
            sampleCount: passed.length,
            runId: options.runId,
            gates: {
                // Simulated personas carry synthetic data by construction;
                // privacy/plan/action gates restate observed run outcomes.
                privacyInvariants: allPassed,
                planValid: allPassed,
                actionEffectsValid: allPassed,
                manualA11yReview: options.a11yReviewed ? true : undefined,
            },
            a11yEvidence: options.a11yEvidence,
            simulated: {
                sampleCount: passed.length,
                contexts: new Set(passed.map(r => r.context)).size,
                runId: options.runId,
            },
        };
    }
    return { variants };
}
