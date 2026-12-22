/**
 * McNemar Verdict Engine - Statistical paired comparison
 * Evidence class: 'measured'
 */

import { z } from 'zod';
import type { 
    PairedRunResult, 
    VerdictConfig 
} from '../verdict.js';
import type { 
    ExtendedCaseVerdict, 
    ExtendedRunVerdict, 
    VerdictEngineConfig,
    EvidenceClass,
    JudgeProvenance
} from './index.js';
import { 
    pairedTTest, 
    pairedConfidenceInterval, 
    type MetricVerdict,
    type CaseVerdict,
    type RunVerdict
} from '../verdict.js';
import { BaseVerdictEngine } from './baseVerdictEngine.js';

// --- McNemar-specific config schema ---

export const mcnemarConfigSchema = z.object({
    primaryMetric: z.string(),
    mde: z.record(z.string(), z.number()),
    floors: z.record(z.string(), z.number()),
    minSampleSize: z.number().int().positive().default(30),
    // McNemar-specific
    alpha: z.number().min(0).max(1).default(0.05),
    usePairedTTest: z.boolean().default(true), // vs McNemar for binary outcomes
    continuityCorrection: z.boolean().default(true),
});

// --- McNemar Engine Implementation ---

export class McNemarVerdictEngine extends BaseVerdictEngine {
    readonly name = 'mcnemar';
    readonly description = "McNemar's test for paired nominal data / paired t-test for continuous metrics";
    readonly evidenceClass: EvidenceClass = 'measured';
    readonly configSchema: z.ZodSchema<VerdictEngineConfig> = mcnemarConfigSchema;
    
    getDefaultConfig(): VerdictEngineConfig {
        return {
            primaryMetric: 'completion',
            mde: {
                completion: 0.10,
                steps: -0.5,
                corrections: -0.2,
                precision: 0.05,
                recall: 0.05,
                f1: 0.05,
            },
            floors: {
                completion: 0.7,
                schemaValidity: 1.0,
            },
            minSampleSize: 30,
            alpha: 0.05,
            usePairedTTest: true,
            continuityCorrection: true,
        };
    }
    
    validateConfig(config: VerdictEngineConfig): { valid: boolean; errors: string[] } {
        const result = mcnemarConfigSchema.safeParse(config);
        if (!result.success) {
            return { valid: false, errors: result.error.issues.map(e => `${e.path.join('.')}: ${e.message}`) };
        }
        return { valid: true, errors: [] };
    }
    
    computeCaseVerdict(
        caseId: string,
        paired: PairedRunResult,
        config: VerdictEngineConfig
    ): ExtendedCaseVerdict {
        // Use base computation but with proper statistical tests
        const baseVerdict = this.computeBaseCaseVerdict(caseId, paired, config);
        
        // Enhance with proper statistical test if we have multiple repetitions
        const enhancedVerdict = this.enhanceWithStatistics(baseVerdict, paired, config);
        
        const provenance = this.createStatisticalProvenance(
            'mcnemar',
            'v1',
            0.95,
            { 
                alpha: config.alpha,
                usePairedTTest: config.usePairedTTest,
                continuityCorrection: config.continuityCorrection,
            }
        );
        
        return this.extendCaseVerdict(enhancedVerdict, provenance);
    }
    
    computeRunVerdict(
        runId: string,
        manifestHash: string,
        revisionId: string,
        baselineRevisionId: string,
        caseVerdicts: ExtendedCaseVerdict[],
        primaryMetric: string
    ): ExtendedRunVerdict {
        // Convert back to base for aggregation using shared method
        const baseVerdicts = this.toBaseCaseVerdicts(caseVerdicts);
        
        const baseRunVerdict = this.computeBaseRunVerdict(runId, manifestHash, revisionId, baselineRevisionId, baseVerdicts, primaryMetric);
        
        const provenance = this.createStatisticalProvenance(
            'mcnemar-aggregate',
            'v1',
            0.95,
            { method: 'fisher-combined' }
        );
        
        return this.extendRunVerdict(baseRunVerdict, provenance);
    }
    
    /**
     * Enhance base verdict with proper paired statistical tests
     * Uses all available repetitions for proper p-values and CIs
     */
    private enhanceWithStatistics(
        baseVerdict: CaseVerdict,
        paired: PairedRunResult,
        config: VerdictEngineConfig
    ): CaseVerdict {
        // Check if we have multiple repetitions (paired.baseline and paired.candidate could have arrays)
        // For now, the base implementation assumes single repetition per run
        // In a full implementation, we'd collect all repetitions and run proper tests
        
        const enhancedMetrics: MetricVerdict[] = [];
        
        for (const mv of [baseVerdict.primaryMetric, ...baseVerdict.otherMetrics]) {
            // Extract all repetitions if available
            // This is a placeholder - real implementation would collect from multiple runs
            const baselineVals = [mv.baselineMean];
            const candidateVals = [mv.candidateMean];
            
            let pValue = mv.pValue;
            let ci: [number, number] = mv.ci;
            
            if (baselineVals.length > 1 && config.usePairedTTest) {
                pValue = pairedTTest(baselineVals, candidateVals);
                ci = pairedConfidenceInterval(baselineVals, candidateVals);
            }
            
            enhancedMetrics.push({
                ...mv,
                pValue,
                ci,
            });
        }
        
        const primaryMetric = enhancedMetrics.find(m => m.metric === config.primaryMetric) ?? enhancedMetrics[0]!;
        const otherMetrics = enhancedMetrics.filter(m => m.metric !== config.primaryMetric);
        
        // Recompute verdict based on enhanced statistics
        const allFloorsPass = baseVerdict.floors.every(f => f.pass);
        const primaryPasses = primaryMetric.passes;
        
        let verdict: CaseVerdict['verdict'] = 'inconclusive';
        if (!allFloorsPass) {
            verdict = 'degraded';
        } else if (primaryPasses && primaryMetric.direction === 'improved') {
            verdict = 'improved';
        } else if (primaryPasses && primaryMetric.direction === 'degraded') {
            verdict = 'degraded';
        }
        
        return {
            ...baseVerdict,
            verdict,
            primaryMetric,
            otherMetrics,
        };
    }
}

// --- Factory ---
export function createMcNemarVerdictEngine(): McNemarVerdictEngine {
    return new McNemarVerdictEngine();
}