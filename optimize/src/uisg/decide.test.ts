import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decide, DEFAULT_POLICY, type CellMetrics } from './decide.js';

const metrics: CellMetrics = {
    bundleSizeKb: 10,
    chunkCount: 1,
    taskTimeMs: 0,
    interactionCount: 0,
    errorCount: 0,
    toneViolations: 0,
    typeErrors: 0,
    accessibilityViolations: 0,
};

const complete = {
    evidenceClass: 'human' as const,
    sampleCount: 1,
    runId: 'probe-test',
    gates: {
        privacyInvariants: true,
        planValid: true,
        actionEffectsValid: true,
        manualA11yReview: true,
    },
};

describe('evidence-gated decisions', () => {
    let dir: string;
    let policy: string;
    const previous = process.env.NOTENTION_UISG_DECISION_DIR;

    beforeEach(() => {
        dir = mkdtempSync(join(tmpdir(), 'uisg-decide-'));
        process.env.NOTENTION_UISG_DECISION_DIR = dir;
        policy = join(dir, 'policy.json');
        writeFileSync(policy, JSON.stringify(DEFAULT_POLICY));
    });

    afterEach(() => {
        rmSync(dir, { recursive: true, force: true });
        if (previous === undefined) delete process.env.NOTENTION_UISG_DECISION_DIR;
        else process.env.NOTENTION_UISG_DECISION_DIR = previous;
    });

    const run = (evidence = {}) => decide(
        { cells: [{ journey: 'test.decide', variant: 'guarded', metrics }] },
        null,
        policy,
        evidence
    );

    it('keeps a passing metric result as candidate without human evidence', () => {
        const result = run();
        expect(result.decisions[0].status).toBe('CANDIDATE');
        expect(result.promoted).toEqual([]);
        expect(result.candidates).toEqual(['test.decide/guarded']);
    });

    it('promotes a passing metric result with complete human evidence', () => {
        const result = run({ 'test.decide/guarded': complete });
        expect(result.decisions[0].status).toBe('PASS');
        expect(result.promoted).toEqual(['test.decide/guarded']);
        expect(result.decisions[0].evidence.evidenceClass).toBe('human');
    });

    it('fails a variant with a recorded privacy failure', () => {
        const result = run({
            'test.decide/guarded': { ...complete, gates: { ...complete.gates, privacyInvariants: false } },
        });
        expect(result.decisions[0].status).toBe('FAIL');
        expect(result.rejected).toEqual(['test.decide/guarded']);
        expect(result.decisions[0].hardGateFailures).toContain('Evidence gate failed: privacyInvariants');
    });

    it('keeps a missing hard gate as candidate', () => {
        const result = run({
            'test.decide/guarded': { ...complete, gates: { ...complete.gates, manualA11yReview: undefined } },
        });
        expect(result.decisions[0].status).toBe('CANDIDATE');
        expect(result.decisions[0].evidenceReasons).toContain('manualA11yReview not recorded');
    });
});
