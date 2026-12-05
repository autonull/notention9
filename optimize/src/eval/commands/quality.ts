/**
 * Eval Quality Command
 * Run quality evaluation suite
 */

import type { Flags } from './sharedTypes.js';
import { readManifest } from '@notention/core/eval/caseManifest';
import { runQualityEvaluation, type QualityRunConfig } from './helpers.js';

export async function runQuality(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const manifest = readManifest();
    console.log(`📋 Running quality evaluation (manifest: ${manifest.hash})`);
    
    const repetitions = parseInt(flags.get('repetitions') ?? '1', 10);
    const qualityConfig: QualityRunConfig = { repetitions };
    
    const results = await runQualityEvaluation(qualityConfig);
    
    console.log('\n✅ Quality evaluation complete');
    console.log(`   Total cases: ${results.length}`);
    
    const extractionResults = results.filter(r => r.qualityFamily === 'extraction');
    const matchResults = results.filter(r => r.qualityFamily === 'match');
    
    if (extractionResults.length > 0) {
        const avgF1 = extractionResults.reduce((sum, r) => sum + (r.metrics.f1 ?? 0), 0) / extractionResults.length;
        console.log(`   Extraction: ${extractionResults.length} cases, avg F1: ${avgF1.toFixed(3)}`);
    }
    
    if (matchResults.length > 0) {
        const avgF1 = matchResults.reduce((sum, r) => sum + (r.metrics.f1 ?? 0), 0) / matchResults.length;
        console.log(`   Match: ${matchResults.length} cases, avg F1: ${avgF1.toFixed(3)}`);
    }
    
    return 0;
}