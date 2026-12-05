/**
 * Deterministic Extraction Stage
 * Regex/pattern-based extraction with high confidence
 */

import type { OntologyNode, Property } from '../../types/index.js';
import { getStagePriority, getStageConfidence } from '../ExtractionPipeline.js';
import type { ExtractionStage, ExtractionContext, ExtractionOptions } from '../ExtractionPipeline.js';
import {
    runDeterministicExtraction,
} from '../extractionPatterns.js';

/**
 * Deterministic extraction stage - regex/pattern based
 * Runs first (priority 10) with high confidence (0.95)
 */
export class DeterministicStage implements ExtractionStage {
    readonly name = 'deterministic' as const;
    readonly priority = getStagePriority('deterministic');

    extract(text: string, ontology: OntologyNode[], context?: ExtractionContext): Property[] {
        const options = context?.options ?? {};
        
        return runDeterministicExtraction(text, ontology, {
            intents: options.intents,
            patterns: options.patterns,
            dates: options.dates,
            price: options.price,
            roles: options.roles,
            ranges: options.ranges,
            request: options.request,
        });
    }
}

/**
 * Get confidence for deterministic stage
 */
export function getDeterministicConfidence(): number {
    return getStageConfidence('deterministic');
}