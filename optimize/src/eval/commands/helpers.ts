/**
 * Eval CLI - Shared Helpers
 * Common utilities extracted from cli.ts for use by extracted commands
 */

import { readManifest, readIntentCases, readQualityCases, verifyManifest, generateManifest, writeManifest } from '@notention/core/eval/caseManifest';
import { runAllQuality, type QualityRunConfig } from '@notention/core/eval/quality';
export type { QualityRunConfig };
import { computeRunVerdict, computeCaseVerdict, type RunVerdict, type VerdictConfig } from '@notention/core/eval/verdict';
import { getRevisionStore } from '@notention/core/telemetry/revisionStore';
import { logEvent, getRunEvents, exportRun } from '@notention/core/telemetry/ledger';
import { ExtractionPipeline, createExtractionPipeline } from '@notention/core/extraction';
import { MatchEngine } from '@notention/core/matching';
import { OntologyService } from '@notention/core/ontology/ontologyService';
import { type OntologyNode, type Note, type Property } from '@notention/core/types';
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { DEFAULT_ONTOLOGY } from '@notention/core';
import {
    DEFAULT_MDE_COMPLETION,
    DEFAULT_MDE_STEPS,
    DEFAULT_MDE_CORRECTIONS,
    DEFAULT_MDE_PRECISION,
    DEFAULT_MDE_RECALL,
    DEFAULT_MDE_F1,
    DEFAULT_MIN_SAMPLE_SIZE,
    SCHEMA_VALIDITY_FLOOR,
} from '@notention/core/telemetry/constants';

export function getRevisionStoreInstance() {
    return getRevisionStore();
}

export function logEventHelper(event: any) {
    return logEvent(event);
}

export function getRunEventsHelper(runId: string) {
    return getRunEvents(runId);
}

export function exportRunHelper(runId: string) {
    return exportRun(runId);
}

export function createExtractionEngine() {
    const pipeline = createExtractionPipeline();
    
    return {
        async extract(input: string): Promise<Record<string, string[]>> {
            const result = await pipeline.extract(input, DEFAULT_ONTOLOGY);
            const extracted: Record<string, string[]> = {};
            for (const prop of result.properties) {
                extracted[prop.key] = prop.values;
            }
            return extracted;
        },
    };
}

export function createMatchEngine() {
    const matchEngine = new MatchEngine(DEFAULT_ONTOLOGY);
    
    return {
        async match(query: string, notes: Note[]): Promise<Array<{ noteId: string; score: number }>> {
            const extractionPipeline = createExtractionPipeline();
            const extractionResult = await extractionPipeline.extract(query, DEFAULT_ONTOLOGY);
            const requestProps = extractionResult.properties;
            
            const now = new Date().toISOString();
            const requestNote: Note = {
                id: 'query',
                title: '',
                content: query,
                properties: requestProps,
                tags: [],
                createdAt: now,
                updatedAt: now,
                status: 'open',
                source: { type: 'user', identifier: 'test', timestamp: Date.now() },
                privacy: 'private',
                priority: 0,
            };
            
            const results: Array<{ noteId: string; score: number }> = [];
            
            for (const note of notes) {
                const matchResult = matchEngine.calculateMatchScore(requestNote, note);
                results.push({
                    noteId: note.id,
                    score: matchResult.score,
                });
            }
            
            return results.sort((a, b) => b.score - a.score);
        },
    };
}

export function createSampleNotes(): Note[] {
    const now = new Date().toISOString();
    const dayAgo = new Date(Date.now() - 86400000).toISOString();
    const twoDaysAgo = new Date(Date.now() - 172800000).toISOString();
    
    return [
        {
            id: 'note-ramp-001',
            title: 'Wheelchair Ramp Installation Service',
            content: 'Professional wheelchair ramp installation before Friday, budget 850 USD',
            properties: [
                { key: 'role', operator: 'is', values: ['wheelchair ramp installer'] },
                { key: 'deadline', operator: 'less than', values: ['Friday'] },
                { key: 'budget', operator: 'less than', values: ['850 USD'] },
            ],
            tags: ['care', 'accessibility', 'service'],
            createdAt: dayAgo,
            updatedAt: dayAgo,
            status: 'open',
            source: { type: 'user', identifier: 'test', timestamp: Date.now() - 86400000 },
            privacy: 'private',
            priority: 0,
        },
        {
            id: 'note-ramp-002',
            title: 'Accessibility Ramp Build',
            content: 'Building an accessibility ramp for home entry, can complete by Thursday, 900 USD',
            properties: [
                { key: 'role', operator: 'is', values: ['wheelchair ramp builder'] },
                { key: 'deadline', operator: 'less than', values: ['Thursday'] },
                { key: 'budget', operator: 'less than', values: ['900 USD'] },
            ],
            tags: ['care', 'accessibility', 'construction'],
            createdAt: twoDaysAgo,
            updatedAt: twoDaysAgo,
            status: 'open',
            source: { type: 'user', identifier: 'test', timestamp: Date.now() - 172800000 },
            privacy: 'private',
            priority: 0,
        },
        {
            id: 'note-other-001',
            title: 'Garden Maintenance',
            content: 'Weekly garden maintenance service, 50 USD per visit',
            properties: [
                { key: 'role', operator: 'is', values: ['gardener'] },
                { key: 'budget', operator: 'equals', values: ['50 USD'] },
            ],
            tags: ['home', 'maintenance'],
            createdAt: now,
            updatedAt: now,
            status: 'open',
            source: { type: 'user', identifier: 'test', timestamp: Date.now() },
            privacy: 'private',
            priority: 0,
        },
    ];
}

export async function runQualityEvaluation(config: QualityRunConfig) {
    console.log('  Running quality evaluation with real engines...');
    
    const extractionEngine = createExtractionEngine();
    const matchEngine = createMatchEngine();
    const notes = createSampleNotes();
    
    const qualityConfig: QualityRunConfig = {
        ...config,
        extractionEngine,
        matchEngine,
        notes,
    };
    
    const results = await runAllQuality(qualityConfig);
    return results;
}

export async function runSimulatedIntent(repetitions: number) {
    console.log('  (simulated - browser harness not implemented)');
    return [];
}

export async function runQualityEvaluationForRevision(revisionId: string, config: QualityRunConfig) {
    console.log(`  Running quality evaluation for revision ${revisionId}...`);
    
    const extractionEngine = createExtractionEngine();
    const matchEngine = createMatchEngine();
    const notes = createSampleNotes();
    
    const qualityConfig: QualityRunConfig = {
        ...config,
        extractionEngine,
        matchEngine,
        notes,
    };
    
    const results = await runAllQuality(qualityConfig);
    return results.map(r => ({ ...r, revisionId }));
}

export function computeCaseVerdictsFromResults(
    baselineResults: any[],
    candidateResults: any[],
    config: VerdictConfig
) {
    // Group results by caseId and repetition
    const baselineByCase = new Map<string, Map<number, any>>();
    const candidateByCase = new Map<string, Map<number, any>>();
    
    for (const r of baselineResults) {
        const caseMap = baselineByCase.get(r.caseId) || new Map();
        caseMap.set(r.repetition, r);
        baselineByCase.set(r.caseId, caseMap);
    }
    
    for (const r of candidateResults) {
        const caseMap = candidateByCase.get(r.caseId) || new Map();
        caseMap.set(r.repetition, r);
        candidateByCase.set(r.caseId, caseMap);
    }
    
    // Get all case IDs
    const allCaseIds = new Set([...baselineByCase.keys(), ...candidateByCase.keys()]);
    const pairedResults: any[] = [];
    
    for (const caseId of allCaseIds) {
        const baselineCase = baselineByCase.get(caseId);
        const candidateCase = candidateByCase.get(caseId);
        
        if (!baselineCase || !candidateCase) {
            // Missing data for one revision
            pairedResults.push({
                caseId,
                verdict: 'invalid',
                primaryMetric: {
                    metric: config.primaryMetric,
                    baselineMean: 0,
                    candidateMean: 0,
                    delta: 0,
                    deltaPercent: 0,
                    pValue: 1,
                    ci: [0, 0],
                    mde: config.mde[config.primaryMetric] ?? 0,
                    passes: false,
                    direction: 'no-change',
                },
                otherMetrics: [],
                floors: [],
                excluded: true,
                excludeReason: 'Missing baseline or candidate results',
            });
            continue;
        }
        
        // Get all repetition IDs
        const allReps = new Set([...baselineCase.keys(), ...candidateCase.keys()]);
        
        for (const rep of allReps) {
            const baseline = baselineCase.get(rep);
            const candidate = candidateCase.get(rep);
            
            if (!baseline || !candidate) {
                continue; // Skip incomplete pairs
            }
            
            // Convert to RunResult format expected by verdict engine
            const paired: any = {
                caseId: `${caseId}-rep-${rep}`,
                baseline: {
                    caseId,
                    revisionId: baseline.revisionId,
                    repetition: rep,
                    metrics: baseline.metrics,
                    output: baseline,
                    durationMs: 0,
                    success: baseline.success,
                    error: baseline.error,
                },
                candidate: {
                    caseId,
                    revisionId: candidate.revisionId,
                    repetition: rep,
                    metrics: candidate.metrics,
                    output: candidate,
                    durationMs: 0,
                    success: candidate.success,
                    error: candidate.error,
                },
            };
            
            pairedResults.push(paired);
        }
    }
    
    // Compute verdicts using the verdict engine
    const verdicts = [];
    
    for (const paired of pairedResults) {
        const verdict = computeCaseVerdict(paired.caseId, paired, config);
        verdicts.push(verdict);
    }
    
    return verdicts;
}

export const VERDICT_CONFIG: VerdictConfig = {
    primaryMetric: 'f1',
    mde: {
        completion: DEFAULT_MDE_COMPLETION,
        steps: DEFAULT_MDE_STEPS,
        corrections: DEFAULT_MDE_CORRECTIONS,
        precision: DEFAULT_MDE_PRECISION,
        recall: DEFAULT_MDE_RECALL,
        f1: DEFAULT_MDE_F1,
    },
    floors: {
        schemaValidity: SCHEMA_VALIDITY_FLOOR,
    },
    minSampleSize: DEFAULT_MIN_SAMPLE_SIZE,
};