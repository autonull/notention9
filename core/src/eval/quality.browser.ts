/**
 * Browser-safe stub for quality
 * Quality evaluation is Node.js only
 */

import type { ExtractionEngine, QualityMatchEngine, QualityRunConfig, QualityCaseResult } from './quality.js';

export type { ExtractionEngine, QualityMatchEngine, QualityRunConfig, QualityCaseResult };

export async function runQualityCase(): Promise<never> {
    throw new Error('runQualityCase is only available in Node.js');
}

export async function runQualitySuite(): Promise<never> {
    throw new Error('runQualitySuite is only available in Node.js');
}

export async function runAllQuality(): Promise<never> {
    throw new Error('runAllQuality is only available in Node.js');
}

// Types
export type { QualityCase, ExtractionExpectation, MatchExpectation } from './caseManifest.js';