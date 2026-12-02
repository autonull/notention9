import { readFileSync } from 'node:fs';

export type EvidenceClass = 'synthetic' | 'human';
export type PromotionGate = 'privacyInvariants' | 'planValid' | 'actionEffectsValid' | 'manualA11yReview';
export type PromotionStatus = 'promotable' | 'candidate' | 'rejected';

export interface GateEvidence {
    privacyInvariants?: boolean;
    planValid?: boolean;
    actionEffectsValid?: boolean;
    manualA11yReview?: boolean;
}

export interface VariantEvidence {
    evidenceClass: EvidenceClass;
    sampleCount: number;
    runId?: string;
    gates: GateEvidence;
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

const parseGates = (value: unknown): GateEvidence => {
    const raw = (value ?? {}) as GateEvidence;
    return Object.fromEntries(PROMOTION_GATES.map(gate => [
        gate,
        typeof raw[gate] === 'boolean' ? raw[gate] : undefined,
    ])) as GateEvidence;
};

const parseEvidence = (value: unknown, source: string): VariantEvidence => {
    const raw = value as Partial<VariantEvidence> | null;
    if (raw?.evidenceClass !== 'synthetic' && raw?.evidenceClass !== 'human') {
        throw new Error(`${source} requires evidenceClass "synthetic" or "human"`);
    }
    if (typeof raw.sampleCount !== 'number' || raw.sampleCount < 0) {
        throw new Error(`${source} requires a non-negative sampleCount`);
    }
    return {
        evidenceClass: raw.evidenceClass,
        sampleCount: Math.trunc(raw.sampleCount),
        runId: typeof raw.runId === 'string' ? raw.runId : undefined,
        gates: parseGates(raw.gates),
    };
};

export function checkPromotionEvidence(
    input?: Partial<VariantEvidence>,
    requirements: EvidenceRequirements = DEFAULT_REQUIREMENTS
): EvidenceVerdict {
    const evidence: VariantEvidence = {
        evidenceClass: input?.evidenceClass ?? 'synthetic',
        sampleCount: Math.max(0, Math.trunc(input?.sampleCount ?? 0)),
        runId: input?.runId,
        gates: parseGates(input?.gates),
    };
    const failures = requirements.gates.filter(gate => evidence.gates[gate] === false);
    const missing = requirements.gates.filter(gate => evidence.gates[gate] === undefined);
    const reasons = [
        ...failures.map(gate => `${gate} failed`),
        ...missing.map(gate => `${gate} not recorded`),
    ];
    if (evidence.evidenceClass !== 'human') {
        reasons.push('no human session');
    } else if (evidence.sampleCount < requirements.humanSessions) {
        reasons.push(`${evidence.sampleCount}/${requirements.humanSessions} human sessions`);
    }
    const status: PromotionStatus = failures.length > 0
        ? 'rejected'
        : missing.length > 0 || evidence.evidenceClass !== 'human' || evidence.sampleCount < requirements.humanSessions
            ? 'candidate'
            : 'promotable';
    return { status, evidence, failures, missing, reasons };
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
