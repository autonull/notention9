/**
 * Eval Run Command
 * Run full evaluation (quality + intent)
 */

import type { Flags } from './sharedTypes.js';
import { readManifest } from '@notention/core/eval/caseManifest';
import { getRevisionStore } from '@notention/core/telemetry/revisionStore';
import { logEvent, getRunEvents, exportRun } from '@notention/core/telemetry/ledger';
import { computeRunVerdict, computeCaseVerdict, type RunVerdict, type VerdictConfig } from '@notention/core/eval/verdict';
import { runQualityEvaluationForRevision, runSimulatedIntent, computeCaseVerdictsFromResults, VERDICT_CONFIG } from './helpers.js';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export async function runRun(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const revisionStore = getRevisionStore();
    
    const revisionId = flags.get('revision') ?? '';
    const baselineRevisionId = flags.get('baseline') ?? 'incumbent';
    const repetitions = parseInt(flags.get('repetitions') ?? '3', 10);
    
    if (!revisionId) {
        console.error('❌ Revision ID is required (use --revision <id>)');
        return 1;
    }
    
    console.log(`🚀 Starting evaluation run`);
    console.log(`   Candidate: ${revisionId}`);
    console.log(`   Baseline: ${baselineRevisionId}`);
    console.log(`   Repetitions: ${repetitions}`);
    
    // Generate run ID
    const manifest = readManifest();
    const runId = `run-${manifest.hash}-${revisionId}-${Date.now()}`;
    
    // Log run start
    logEvent({
        type: 'run:started',
        actor: 'system',
        runId,
        revisionId,
        payload: {
            type: 'run:started',
            config: { manifestHash: manifest.hash, revisionId, baselineRevisionId, repetitions },
            caseIds: manifest.cases.map(c => c.id),
        },
    });
    
    try {
        // Load revisions
        const candidateRev = await revisionStore.get(revisionId);
        const baselineRev = await revisionStore.get(baselineRevisionId);
        
        if (!candidateRev) {
            throw new Error(`Candidate revision ${revisionId} not found`);
        }
        if (!baselineRev) {
            throw new Error(`Baseline revision ${baselineRevisionId} not found`);
        }
        
        console.log(`\n📦 Candidate: ${candidateRev.id} (${candidateRev.seamRole})`);
        console.log(`📦 Baseline: ${baselineRev.id} (${baselineRev.seamRole})`);
        
        // Run quality evaluation for both revisions
        console.log('\n🔬 Running quality suite (baseline)...');
        const qualityConfig = { repetitions };
        
        const baselineQualityResults = await runQualityEvaluationForRevision(baselineRevisionId, qualityConfig);
        
        console.log('\n🔬 Running quality suite (candidate)...');
        const candidateQualityResults = await runQualityEvaluationForRevision(revisionId, qualityConfig);
        
        // Run intent evaluation (placeholder)
        console.log('\n🌐 Running intent suite (browser)...');
        const intentResults = await runSimulatedIntent(repetitions);
        
        // Compute verdicts
        console.log('\n⚖️  Computing verdicts...');
        const verdictConfig: VerdictConfig = VERDICT_CONFIG;
        
        const caseVerdicts = computeCaseVerdictsFromResults(baselineQualityResults, candidateQualityResults, verdictConfig);
        
        // Combine all results for saving
        const allCaseResults = [...baselineQualityResults, ...candidateQualityResults, ...intentResults];
        
        const runVerdict = computeRunVerdict(
            runId,
            manifest.hash,
            revisionId,
            baselineRevisionId,
            caseVerdicts,
            'completion'
        );
        
        // Save results
        const outputDir = join(flags.get('output') ?? 'data/eval/runs', runId);
        if (!existsSync(outputDir)) {
            mkdirSync(outputDir, { recursive: true });
        }
        
        writeFileSync(join(outputDir, 'run.json'), JSON.stringify(runVerdict, null, 2));
        writeFileSync(join(outputDir, 'case-results.json'), JSON.stringify(allCaseResults, null, 2));
        
        // Log completion
        logEvent({
            type: 'run:completed',
            actor: 'system',
            runId,
            payload: {
                type: 'run:completed',
                summary: {
                    totalCases: runVerdict.summary.improved + runVerdict.summary.degraded + runVerdict.summary.inconclusive,
                    completed: runVerdict.summary.improved + runVerdict.summary.degraded + runVerdict.summary.inconclusive,
                    failed: runVerdict.summary.invalid,
                    overallVerdict: runVerdict.overallVerdict,
                },
            },
        });
        
        // Print summary
        console.log('\n✅ Evaluation complete');
        console.log(`   Run ID: ${runId}`);
        console.log(`   Overall: ${runVerdict.overallVerdict.toUpperCase()}`);
        console.log(`   Improved: ${runVerdict.summary.improved}`);
        console.log(`   Degraded: ${runVerdict.summary.degraded}`);
        console.log(`   Inconclusive: ${runVerdict.summary.inconclusive}`);
        console.log(`   Invalid: ${runVerdict.summary.invalid}`);
        console.log(`   Results: ${outputDir}/run.json`);
        
        // Exit code based on verdict
        return runVerdict.overallVerdict === 'improved' ? 0 : 1;
        
    } catch (e) {
        const error = e instanceof Error ? e.message : String(e);
        console.error(`\n❌ Evaluation failed: ${error}`);
        
        logEvent({
            type: 'run:failed',
            actor: 'system',
            runId,
            payload: { type: 'run:failed', error },
        });
        
        return 1;
    }
}