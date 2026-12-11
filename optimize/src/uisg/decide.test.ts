import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { decide, resolveSurfaceRisk, DEFAULT_POLICY, type CellMetrics } from './decide.js';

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

    it('decides surface-variant cells by surface/variant with manifest evidence', () => {
        const result = decide(
            {
                cells: [{
                    journey: 'organize-notes', metrics, status: 'passed',
                    surfaceVariants: { 'surface.notesview': 'board-fit-columns' },
                }],
            },
            null,
            policy,
            { 'surface.notesview/board-fit-columns': complete },
        );
        expect(result.decisions).toHaveLength(1);
        expect(result.decisions[0]).toMatchObject({ surface: 'surface.notesview', variant: 'board-fit-columns', status: 'PASS' });
        expect(result.promoted).toEqual(['surface.notesview/board-fit-columns']);
    });

    it('fails a surface-variant group whose cells did not all pass', () => {
        const result = decide(
            {
                cells: [{
                    journey: 'organize-notes', metrics, status: 'failed',
                    surfaceVariants: { 'surface.notesview': 'board-fit-columns' },
                }],
            },
            null,
            policy,
            {},
        );
        expect(result.decisions[0]).toMatchObject({ surface: 'surface.notesview', variant: 'board-fit-columns', status: 'FAIL' });
        expect(result.decisions[0].evidence.evidenceClass).toBe('synthetic');
        expect(result.decisions[0].evidence.sampleCount).toBe(0);
        expect(result.promoted).toEqual([]);
    });

    it('keeps a missing hard gate as candidate', () => {
        const result = run({
            'test.decide/guarded': { ...complete, gates: { ...complete.gates, manualA11yReview: undefined } },
        });
        expect(result.decisions[0].status).toBe('CANDIDATE');
        expect(result.decisions[0].evidenceReasons).toContain('manualA11yReview not recorded');
    });

    const surfaceCell = (context: string, overrides: Partial<CellMetrics> = {}) => ({
        journey: 'organize-notes', metrics: { ...metrics, taskTimeMs: 12000, ...overrides },
        status: 'passed', context,
        surfaceVariants: { 'surface.notesview': 'board-fit-columns' },
    });

    it('holds run-synthesized evidence to >=2 passed cells in >=2 contexts (U6 floor)', () => {
        // Drop the manual-a11y gate so the verdict does not depend on the
        // local axe-audit file; the floor is what is under test.
        writeFileSync(policy, JSON.stringify({ ...DEFAULT_POLICY, hardGates: { ...DEFAULT_POLICY.hardGates, manualA11yReview: false } }));
        const single = decide({ cells: [surfaceCell('desktop')] }, null, policy, {});
        expect(single.decisions[0].status).toBe('CANDIDATE');
        expect(single.decisions[0].evidenceReasons.join(' ')).toContain('synthetic floor');

        const twoContexts = decide(
            { cells: [surfaceCell('desktop'), surfaceCell('mobile')] }, null, policy, {});
        expect(twoContexts.decisions[0].status).toBe('PASS');
    });

    it('scores a deliberately slowed variant worse and flags it REGRESS', () => {
        writeFileSync(policy, JSON.stringify({ ...DEFAULT_POLICY, hardGates: { ...DEFAULT_POLICY.hardGates, manualA11yReview: false } }));
        const baseline = { cells: [{ ...surfaceCell('desktop'), surfaceVariants: { 'surface.notesview': 'sidebar-docked' }, metrics: { ...metrics, taskTimeMs: 10000 } }] };
        const equal = decide(
            { cells: [surfaceCell('desktop'), surfaceCell('mobile')] },
            { cells: baseline.cells }, policy, {},
            { surfaceDefaults: { 'surface.notesview': 'sidebar-docked' } });
        const slowed = decide(
            { cells: [surfaceCell('desktop', { taskTimeMs: 30000 }), surfaceCell('mobile', { taskTimeMs: 30000 })] },
            { cells: baseline.cells }, policy, {},
            { surfaceDefaults: { 'surface.notesview': 'sidebar-docked' } });
        expect(slowed.decisions[0].softScore).toBeLessThan(equal.decisions[0].softScore);
        expect(slowed.decisions[0].status).toBe('REGRESS');
        expect(slowed.flagged).toEqual(['surface.notesview/board-fit-columns']);
    });

    it('fails the privacy gate on captured console errors even when assertions pass (§3.7)', () => {
        writeFileSync(policy, JSON.stringify({ ...DEFAULT_POLICY, hardGates: { ...DEFAULT_POLICY.hardGates, manualA11yReview: false } }));
        const result = decide(
            { cells: [surfaceCell('desktop', { consoleErrorCount: 2 }), surfaceCell('mobile', { consoleErrorCount: 2 })] },
            null, policy, {});
        expect(result.decisions[0].status).toBe('FAIL');
        expect(result.decisions[0].hardGateFailures.join(' ')).toContain('privacyInvariants');
        expect(result.decisions[0].metrics.consoleErrorCount).toBe(2);

        const clean = decide(
            { cells: [surfaceCell('desktop', { consoleErrorCount: 0, networkFailureCount: 0 }), surfaceCell('mobile', { consoleErrorCount: 0, networkFailureCount: 0 })] },
            null, policy, {});
        expect(clean.decisions[0].status).toBe('PASS');
    });

    it('does not regress a slow journey on absolute soft score (reporting-only)', () => {
        const slow = { ...metrics, taskTimeMs: 25000 };
        const result = decide(
            { cells: [{ journey: 'test.decide', variant: 'guarded', metrics: slow }] },
            null, policy, { 'test.decide/guarded': complete });
        expect(result.decisions[0].status).toBe('PASS');
    });
});

describe('resolveSurfaceRisk', () => {
    it('passes valid graph tiers through', () => {
        expect(resolveSurfaceRisk('normal')).toBe('normal');
        expect(resolveSurfaceRisk('caution')).toBe('caution');
        expect(resolveSurfaceRisk('destructive')).toBe('destructive');
        expect(resolveSurfaceRisk('consequential')).toBe('consequential');
    });

    it('defaults absent or invalid risk to normal (ratified #39)', () => {
        expect(resolveSurfaceRisk(undefined)).toBe('normal');
        expect(resolveSurfaceRisk(null)).toBe('normal');
        expect(resolveSurfaceRisk('bogus')).toBe('normal');
        expect(resolveSurfaceRisk(3)).toBe('normal');
    });
});
