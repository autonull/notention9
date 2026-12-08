/**
 * Verdict Engine — Pure, deterministic evaluation verdict computation
 * No I/O, no randomness, no side effects. Pure functions only.
 */

import type { 
    MetricValue,
    RunResult,
    PairedRunResult,
    MetricVerdict,
    FloorCheck,
    CaseVerdict,
    RunVerdict,
    VerdictConfig,
    VerdictEngineConfig,
} from '../schemas/verdictTypes.js';
import type { ExtractionExpectation, MatchExpectation } from '../schemas/caseTypes.js';
import { 
    pairedTTest, 
    mean, 
    std, 
    pairedConfidenceInterval,
    computeF1WithForbidden,
    matchesOperator,
    studentTCdf,
} from './shared/stats.js';

// Re-export types for backward compatibility
export type {
    MetricValue,
    RunResult,
    PairedRunResult,
    MetricVerdict,
    FloorCheck,
    CaseVerdict,
    RunVerdict,
    VerdictConfig,
    VerdictEngineConfig,
    ExtractionExpectation,
    MatchExpectation,
};

// Re-export shared statistical functions
export { 
    pairedTTest, 
    mean, 
    std, 
    pairedConfidenceInterval,
    computeF1WithForbidden,
    matchesOperator,
    studentTCdf,
} from './shared/stats.js';

// --- Quality evaluation (extraction) ---

export function evaluateExtraction(
    input: string,
    expected: ExtractionExpectation[],
    forbidden: ExtractionExpectation[] = [],
    extracted: Record<string, string[]>
): { precision: number; recall: number; f1: number; details: string[] } {
    let truePositives = 0;
    let falsePositives = 0;
    let falseNegatives = 0;
    const details: string[] = [];
    
    // Check expected
    for (const exp of expected) {
        const found = extracted[exp.key] ?? [];
        const matched = found.some(v => matchesOperator(v, exp.operator, exp.values));
        
        if (matched) {
            truePositives++;
            details.push(`✓ ${exp.key} ${exp.operator} ${exp.values.join(', ')}`);
        } else {
            falseNegatives++;
            details.push(`✗ MISSING ${exp.key} ${exp.operator} ${exp.values.join(', ')}`);
        }
    }
    
    // Check forbidden
    for (const forb of forbidden) {
        const found = extracted[forb.key] ?? [];
        const matched = found.some(v => matchesOperator(v, forb.operator, forb.values));
        
        if (matched) {
            falsePositives++;
            details.push(`✗ FORBIDDEN ${forb.key} ${forb.operator} ${forb.values.join(', ')}`);
        } else {
            details.push(`✓ NOT ${forb.key} ${forb.operator} ${forb.values.join(', ')}`);
        }
    }
    
    // Check for unexpected extractions
    const expectedKeys = new Set(expected.map(e => e.key));
    const forbiddenKeys = new Set(forbidden.map(f => f.key));
    for (const [key, values] of Object.entries(extracted)) {
        if (!expectedKeys.has(key) && !forbiddenKeys.has(key) && values.length > 0) {
            falsePositives++;
            details.push(`⚠ UNEXPECTED ${key}: ${values.join(', ')}`);
        }
    }
    
    const precision = (truePositives + falsePositives) > 0 ? truePositives / (truePositives + falsePositives) : 1;
    const recall = (truePositives + falseNegatives) > 0 ? truePositives / (truePositives + falseNegatives) : 1;
    const f1 = (precision + recall) > 0 ? 2 * precision * recall / (precision + recall) : 0;
    
    return { precision, recall, f1, details };
}

// --- Quality evaluation (match) ---

export function evaluateMatch(
    expected: MatchExpectation[],
    actualMatches: Array<{ noteId: string; score: number }>
): { recall: number; precision: number; f1: number; details: string[] } {
    const expectedIds = new Set(expected.map(e => e.noteId));
    const foundIds = new Set(actualMatches.map(m => m.noteId));
    
    let truePositives = 0;
    let falsePositives = 0;
    let falseNegatives = 0;
    const details: string[] = [];
    
    for (const exp of expected) {
        const actual = actualMatches.find(m => m.noteId === exp.noteId);
        if (actual && actual.score >= (exp.minScore ?? 0)) {
            truePositives++;
            details.push(`✓ ${exp.noteId} score ${actual.score.toFixed(2)} >= ${exp.minScore ?? 0}`);
        } else if (actual) {
            falseNegatives++;
            details.push(`✗ ${exp.noteId} score ${actual.score.toFixed(2)} < ${exp.minScore ?? 0}`);
        } else {
            falseNegatives++;
            details.push(`✗ MISSING ${exp.noteId}`);
        }
    }
    
    for (const actual of actualMatches) {
        if (!expectedIds.has(actual.noteId)) {
            falsePositives++;
            details.push(`⚠ EXTRA ${actual.noteId} score ${actual.score.toFixed(2)}`);
        }
    }
    
    const precision = (truePositives + falsePositives) > 0 ? truePositives / (truePositives + falsePositives) : 1;
    const recall = (truePositives + falseNegatives) > 0 ? truePositives / (truePositives + falseNegatives) : 1;
    const f1 = (precision + recall) > 0 ? 2 * precision * recall / (precision + recall) : 0;
    
    return { precision, recall, f1, details };
}

// --- Verdict computation ---

export function computeCaseVerdict(
    caseId: string,
    paired: PairedRunResult,
    config: VerdictConfig
): CaseVerdict {
    const baseline = paired.baseline;
    const candidate = paired.candidate;
    
    // Check validity
    if (!baseline.success || !candidate.success) {
        return {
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
            excludeReason: 'Run failed',
        };
    }
    
    // Extract metric arrays
    const allMetrics = new Set([...Object.keys(baseline.metrics), ...Object.keys(candidate.metrics)]);
    const metricVerdicts: MetricVerdict[] = [];
    
    for (const metric of allMetrics) {
        const bVals: number[] = [];
        const cVals: number[] = [];
        
        // For paired runs, we assume single repetition per run for now
        // In real implementation, we'd have multiple repetitions
        bVals.push(baseline.metrics[metric] ?? 0);
        cVals.push(candidate.metrics[metric] ?? 0);
        
        // For now, single repetition - p-value is not meaningful
        // In real implementation with N repetitions, we'd use pairedTTest
        const bMean = bVals[0]!;
        const cMean = cVals[0]!;
        const delta = cMean - bMean;
        const deltaPercent = bMean !== 0 ? (delta / bMean) * 100 : (delta > 0 ? 100 : -100);
        
        const mde = config.mde[metric] ?? 0;
        const passes = Math.abs(delta) > mde;
        // With N=1, p-value is undefined. We'll use a heuristic.
        const pValue = passes ? 0.01 : 1.0; // Placeholder
        
        const ci: [number, number] = [delta - mde, delta + mde];
        
        let direction: 'improved' | 'degraded' | 'no-change' = 'no-change';
        if (delta > mde) direction = 'improved';
        else if (delta < -mde) direction = 'degraded';
        
        metricVerdicts.push({
            metric,
            baselineMean: bMean,
            candidateMean: cMean,
            delta,
            deltaPercent,
            pValue,
            ci,
            mde,
            passes,
            direction,
        });
    }
    
    const primaryVerdict = metricVerdicts.find(m => m.metric === config.primaryMetric) ?? metricVerdicts[0]!;
    const otherMetrics = metricVerdicts.filter(m => m.metric !== config.primaryMetric);
    
    // Floor checks
    const floors: FloorCheck[] = [];
    for (const [metric, floor] of Object.entries(config.floors)) {
        const mv = metricVerdicts.find(m => m.metric === metric);
        if (mv) {
            floors.push({
                name: metric,
                value: mv.candidateMean,
                floor,
                pass: mv.candidateMean >= floor,
            });
        }
    }
    
    // Overall case verdict
    const allFloorsPass = floors.every(f => f.pass);
    const primaryPasses = primaryVerdict.passes;
    
    let verdict: 'improved' | 'degraded' | 'inconclusive' | 'invalid' = 'inconclusive';
    
    if (!allFloorsPass) {
        verdict = 'degraded';
    } else if (primaryPasses && primaryVerdict.direction === 'improved') {
        verdict = 'improved';
    } else if (primaryPasses && primaryVerdict.direction === 'degraded') {
        verdict = 'degraded';
    }
    
    return {
        caseId,
        verdict,
        primaryMetric: primaryVerdict,
        otherMetrics,
        floors,
        excluded: false,
    };
}

export function computeRunVerdict(
    runId: string,
    manifestHash: string,
    revisionId: string,
    baselineRevisionId: string,
    caseVerdicts: CaseVerdict[],
    primaryMetric: string
): RunVerdict {
    const validVerdicts = caseVerdicts.filter(v => !v.excluded);
    
    const summary = {
        improved: validVerdicts.filter(v => v.verdict === 'improved').length,
        degraded: validVerdicts.filter(v => v.verdict === 'degraded').length,
        inconclusive: validVerdicts.filter(v => v.verdict === 'inconclusive').length,
        invalid: caseVerdicts.filter(v => v.verdict === 'invalid').length,
        excluded: caseVerdicts.filter(v => v.excluded).length,
    };
    
    // Aggregate primary metric
    const primaryDeltas = validVerdicts.map(v => v.primaryMetric.delta);
    const meanDelta = mean(primaryDeltas);
    const meanDeltaPercent = mean(validVerdicts.map(v => v.primaryMetric.deltaPercent));
    
    // Aggregate p-value using Fisher's method
    const pValues = validVerdicts.map(v => v.primaryMetric.pValue).filter(p => p < 1);
    const fisherStat = -2 * pValues.reduce((sum, p) => sum + Math.log(p), 0);
    const fisherP = pValues.length > 0 ? 1 - studentTCdf(Math.sqrt(fisherStat), 2 * pValues.length) : 1;
    
    const ci = pairedConfidenceInterval(
        validVerdicts.map(v => v.primaryMetric.baselineMean),
        validVerdicts.map(v => v.primaryMetric.candidateMean)
    );
    
    let overallVerdict: 'improved' | 'degraded' | 'inconclusive' | 'invalid' = 'inconclusive';
    
    if (summary.invalid > 0) {
        overallVerdict = 'invalid';
    } else if (summary.improved > summary.degraded && fisherP < 0.05 && meanDelta > 0) {
        overallVerdict = 'improved';
    } else if (summary.degraded > summary.improved && fisherP < 0.05 && meanDelta < 0) {
        overallVerdict = 'degraded';
    }
    
    return {
        runId,
        manifestHash,
        revisionId,
        baselineRevisionId,
        caseVerdicts,
        overallVerdict,
        summary,
        primaryMetricAggregate: {
            metric: primaryMetric,
            meanDelta,
            meanDeltaPercent,
            pValue: fisherP,
            ci,
        },
    };
}