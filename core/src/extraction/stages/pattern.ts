/**
 * Pattern Extraction Stage
 * Enhanced heuristics for price, dates, roles, ranges
 */

import type { OntologyNode, Property } from '../../types/index.js';
import { getStagePriority, getStageConfidence, DEFAULT_PATTERN_CONFIDENCE } from '../ExtractionPipeline.js';
import type { ExtractionStage, ExtractionContext, ExtractionOptions } from '../ExtractionPipeline.js';
import { extractPrices, extractRoles, extractDates } from '../extractionPatterns.js';
import { getProperties } from '../propertyUtils.js';

/**
 * Pattern extraction stage - price, dates, roles, ranges (enhanced heuristics)
 * Runs second (priority 20) with confidence 0.85
 */
export class PatternStage implements ExtractionStage {
    readonly name = 'pattern' as const;
    readonly priority = getStagePriority('pattern');

    extract(text: string, ontology: OntologyNode[], context?: ExtractionContext): Property[] {
        const options = context?.options ?? {};
        const properties = new Map<string, Property>();
        const lowerText = text.toLowerCase();

        // Use shared extraction functions
        extractPrices(text, properties, { price: options.price, ranges: options.ranges }, DEFAULT_PATTERN_CONFIDENCE, 'pattern');
        extractRoles(text, properties, { roles: options.roles }, DEFAULT_PATTERN_CONFIDENCE, 'pattern');
        extractDates(text, lowerText, properties, { dates: options.dates }, DEFAULT_PATTERN_CONFIDENCE, 'pattern');

        return getProperties(properties);
    }
}

/**
 * Get confidence for pattern stage
 */
export function getPatternConfidence(): number {
    return getStageConfidence('pattern');
}