import { readFileSync } from 'node:fs';

export type EvidenceClass = 'synthetic' | 'simulated' | 'human';
export type PromotionGate = 'privacyInvariants' | 'planValid' | 'actionEffectsValid' | 'manualA11yReview';
export type PromotionStatus = 'promotable' | 'candidate' | 'rejected';
export type EffectRisk = 'normal' | 'caution' | 'destructive' | 'consequential';
export type EvidenceTier = 'reversible' | 'caution' | 'consequential';

export interface GateEvidence {
    privacyInvariants?: boolean | undefined;
    planValid?: boolean | undefined;
    actionEffectsValid?: boolean | undefined;
    manualA11yReview?: boolean | undefined;
}

export interface SimulatedEvidence {
    sampleCount: number;
    /** Distinct context profiles the simulated personas completed the flow in. */
    contexts: number;
    runId?: string | undefined;
}

export interface VariantEvidence {
    evidenceClass: EvidenceClass;
    sampleCount: number;
    runId?: string | undefined;
    gates: GateEvidence;
    /** Simulated-evidence record carried alongside a synthetic record (caution tier). */
    simulated?: SimulatedEvidence | undefined;
    /** How the manualA11yReview gate was satisfied, when recorded separately. */
    a11yEvidence?: 'automated' | 'manual' | undefined;
    /** Recorded waiver of the synthetic-evidence floor (TODO46 U6), when granted. */
    waiver?: string | undefined;
}

export interface EvidenceRequirements {
    gates: PromotionGate[];
    humanSessions: number;
}

export interface EvidenceVerdict {
    status: PromotionStatus;
    evidence: VariantEvidence;
    failures: PromotionGate[];
    missing: PromotionGate[];
    reasons: string[];
    tier: EvidenceTier;
    /** Synthetic/simulated promotions are provisional defaults until human evidence ratifies them. */
    provisional: boolean;
}

export const PROMOTION_GATES: PromotionGate[] = [
    'privacyInvariants',
    'planValid',
    'actionEffectsValid',
    'manualA11yReview',
];

export const DEFAULT_REQUIREMENTS: EvidenceRequirements = {
    gates: PROMOTION_GATES,
    humanSessions: 1,
};

/** Effect risk -> evidence tier (TODO45 §3.2). Destructive is consequential. */
export const tierForRisk = (risk: EffectRisk = 'consequential'): EvidenceTier =>
    risk === 'normal' ? 'reversible' : risk === 'caution' ? 'caution' : 'consequential';

const parseGates = (value: unknown): GateEvidence => {
    const raw = (value ?? {}) as GateEvidence;
    return Object.fromEntries(PROMOTION_GATES.map(gate => [
        gate,
        typeof raw[gate] === 'boolean' ? raw[gate] : undefined,
    ])) as GateEvidence;
};

const parseSimulated = (value: unknown, source: string): SimulatedEvidence | undefined => {
    if (value === undefined) return undefined;
    const raw = value as Partial<SimulatedEvidence> | null;
    if (!raw || typeof raw.sampleCount !== 'number' || raw.sampleCount < 0
        || typeof raw.contexts !== 'number' || raw.contexts < 0) {
        throw new Error(`${source} requires simulated { sampleCount, contexts }`);
    }
    return {
        sampleCount: Math.trunc(raw.sampleCount),
        contexts: Math.trunc(raw.contexts),
        runId: typeof raw.runId === 'string' ? raw.runId : undefined,
    };
};

const parseEvidence = (value: unknown, source: string): VariantEvidence => {
    const raw = value as Partial<VariantEvidence> | null;
    if (raw?.evidenceClass !== 'synthetic' && raw?.evidenceClass !== 'simulated' && raw?.evidenceClass !== 'human') {
        throw new Error(`${source} requires evidenceClass "synthetic", "simulated" or "human"`);
    }
    if (typeof raw.sampleCount !== 'number' || raw.sampleCount < 0) {
        throw new Error(`${source} requires a non-negative sampleCount`);
    }
    return {
        evidenceClass: raw.evidenceClass,
        sampleCount: Math.trunc(raw.sampleCount),
        runId: typeof raw.runId === 'string' ? raw.runId : undefined,
        gates: parseGates(raw.gates),
        simulated: parseSimulated(raw.simulated, source),
        a11yEvidence: raw.a11yEvidence === 'automated' || raw.a11yEvidence === 'manual' ? raw.a11yEvidence : undefined,
        waiver: typeof raw.waiver === 'string' && raw.waiver ? raw.waiver : undefined,
    };
};

/**
 * Tiered promotion (TODO45 §3.2), keyed to the target's effect risk:
 * - reversible (normal): all required gates on synthetic evidence suffice;
 *   automated a11y evidence may satisfy manualA11yReview (labeled).
 * - caution: synthetic gates plus simulated personas completing the flow
 *   in >= 2 contexts, or human evidence.
 * - consequential (incl. destructive): human evidence required.
 * Synthetic/simulated promotions are provisional; human evidence settles them.
 */
export function checkPromotionEvidence(
    input?: Partial<VariantEvidence>,
    requirements: EvidenceRequirements = DEFAULT_REQUIREMENTS,
    effectRisk: EffectRisk = 'consequential'
): EvidenceVerdict {
    const tier = tierForRisk(effectRisk);
    const evidence: VariantEvidence = {
        evidenceClass: input?.evidenceClass ?? 'synthetic',
        sampleCount: Math.max(0, Math.trunc(input?.sampleCount ?? 0)),
        runId: input?.runId,
        gates: parseGates(input?.gates),
        simulated: input?.simulated ? {
            sampleCount: Math.max(0, Math.trunc(input.simulated.sampleCount)),
            contexts: Math.max(0, Math.trunc(input.simulated.contexts)),
            runId: input.simulated.runId,
        } : undefined,
        a11yEvidence: input?.a11yEvidence,
        waiver: input?.waiver,
    };
    const gateSatisfied = (gate: PromotionGate): boolean =>
        evidence.gates[gate] === true
        || (gate === 'manualA11yReview' && tier === 'reversible' && evidence.a11yEvidence === 'automated');
    const failures = requirements.gates.filter(gate => evidence.gates[gate] === false);
    const missing = requirements.gates.filter(gate => !gateSatisfied(gate) && evidence.gates[gate] !== false);
    const reasons = [
        ...failures.map(gate => `${gate} failed`),
        ...missing.map(gate => `${gate} not recorded`),
    ];

    const humanMet = evidence.evidenceClass === 'human' && evidence.sampleCount >= requirements.humanSessions;
    const simulatedMet = (evidence.simulated?.sampleCount ?? 0) >= 1 && (evidence.simulated?.contexts ?? 0) >= 2;
    let evidenceMet = false;
    if (tier === 'reversible') {
        evidenceMet = evidence.sampleCount >= 1;
        if (!evidenceMet) reasons.push('no synthetic samples');
    } else if (tier === 'caution') {
        if (humanMet) evidenceMet = true;
        else if (evidence.sampleCount >= 1 && simulatedMet) evidenceMet = true;
        else reasons.push(
            evidence.evidenceClass !== 'human' && evidence.sampleCount < 1 ? 'no synthetic samples'
                : !simulatedMet ? 'simulated evidence required in >= 2 contexts'
                    : `${evidence.sampleCount}/${requirements.humanSessions} human sessions`);
    } else {
        evidenceMet = humanMet;
        if (!humanMet) reasons.push(evidence.evidenceClass !== 'human'
            ? 'no human session'
            : `${evidence.sampleCount}/${requirements.humanSessions} human sessions`);
    }

    const status: PromotionStatus = failures.length > 0
        ? 'rejected'
        : missing.length > 0 || !evidenceMet
            ? 'candidate'
            : 'promotable';
    return {
        status,
        evidence,
        failures,
        missing,
        reasons,
        tier,
        provisional: status === 'promotable' && !humanMet,
    };
}

export function readVariantEvidence(file: string): VariantEvidence {
    return parseEvidence(JSON.parse(readFileSync(file, 'utf8')), file);
}

export function readEvidenceManifest(file: string): Record<string, VariantEvidence> {
    const raw = JSON.parse(readFileSync(file, 'utf8')) as { variants?: Record<string, unknown> };
    if (!raw.variants) {
        throw new Error(`${file} requires a "variants" map keyed by "surface/variant"`);
    }
    return Object.fromEntries(Object.entries(raw.variants).map(([key, value]) => [
        key,
        parseEvidence(value, `${file}:${key}`),
    ]));
}
