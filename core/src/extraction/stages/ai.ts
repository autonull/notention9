/**
 * AI Extraction Stage
 * Uses LLM provider with validation pipeline
 */

import type { OntologyNode, Property } from '../../types/index.js';
import { getStagePriority, getStageConfidence } from '../ExtractionPipeline.js';
import type { ExtractionStage, ExtractionContext } from '../ExtractionPipeline.js';

/**
 * Interface for AI extraction providers
 */
export interface AIExtractionProvider {
    extract(text: string, ontology: OntologyNode[]): Promise<Property[]>;
}

/**
 * AI-based extraction stage - uses LLM with validation pipeline
 * Runs third (priority 30) with confidence 0.8
 */
export class AIStage implements ExtractionStage {
    readonly name = 'ai' as const;
    readonly priority = getStagePriority('ai');

    constructor(private readonly provider: AIExtractionProvider) {}

    async extract(text: string, ontology: OntologyNode[], context?: ExtractionContext): Promise<Property[]> {
        try {
            const properties = await this.provider.extract(text, ontology);
            // Ensure confidence and provenance are set
            return properties.map(p => ({
                ...p,
                confidence: p.confidence ?? 0.8,
                provenance: p.provenance ?? 'ai',
            }));
        } catch {
            return [];
        }
    }
}

/**
 * Get confidence for AI stage
 */
export function getAIConfidence(): number {
    return getStageConfidence('ai');
}