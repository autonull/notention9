/**
 * Unified Extraction Pipeline
 * 
 * Consolidates extraction from:
 * - core/src/extraction/deterministic.ts (deterministic regex/patterns)
 * - ui/src/services/ai/LocalProvider.ts (heuristic extraction)
 * - ui/src/services/ai/inference.ts (AI-based with validation)
 * 
 * Provides composable stages: Deterministic → Pattern → AI → Fuzzy
 */

import type { OntologyNode, Property } from '../types/index.js';
import { OntologyService } from '../ontology/ontologyService.js';
import { collectOntologyKeys } from '../ontology/index.js';
import { addProperty, getProperties } from './propertyUtils.js';
import {
    extractIntents,
    extractCommunication,
    extractLocations,
    extractDates,
    extractPrices,
    extractRoles,
    runDeterministicExtraction,
} from './extractionPatterns.js';
import {
    DEFAULT_PATTERN_CONFIDENCE,
    DEFAULT_FUZZY_CONFIDENCE,
    DEFAULT_FUZZY_THRESHOLD,
} from '../telemetry/constants.js';

export { DEFAULT_PATTERN_CONFIDENCE, DEFAULT_FUZZY_CONFIDENCE, DEFAULT_FUZZY_THRESHOLD };

import type {
    ExtractionStage,
    ExtractionContext,
    ExtractionOptions,
    ExtractionResult,
    ExtractionExplanation,
    AlignmentExplanation,
} from './ExtractionPipelineTypes.js';
export type { ExtractionStage, ExtractionContext, ExtractionOptions, ExtractionResult, ExtractionExplanation, AlignmentExplanation };
export type ExtractionStageName = 'deterministic' | 'pattern' | 'ai' | 'fuzzy';

/**
 * Extraction stage priorities (lower = runs first)
 */
export const EXTRACTION_STAGE_PRIORITIES: Record<ExtractionStageName, number> = {
    deterministic: 10,
    pattern: 20,
    ai: 30,
    fuzzy: 40,
};

/**
 * Extraction stage confidence scores
 */
export const EXTRACTION_STAGE_CONFIDENCE: Record<ExtractionStageName, number> = {
    deterministic: 0.95,
    pattern: 0.85,
    ai: 0.8,
    fuzzy: 0.6,
};

/**
 * Default extraction options
 */
export const DEFAULT_EXTRACTION_OPTIONS = {
    intents: true,
    patterns: true,
    ontologyKeys: true,
    fuzzy: true,
    price: true,
    dates: true,
    roles: true,
    ranges: true,
    maxProperties: 50,
    fuzzyThreshold: 0.8,
} as const;

/**
 * Get stage priority by name
 */
export function getStagePriority(name: ExtractionStageName): number {
    return EXTRACTION_STAGE_PRIORITIES[name] ?? 50;
}

/**
 * Get stage confidence by name
 */
export function getStageConfidence(name: ExtractionStageName): number {
    return EXTRACTION_STAGE_CONFIDENCE[name] ?? 0.5;
}

// Import stage implementations
import { DeterministicStage } from './stages/deterministic.js';
import { PatternStage } from './stages/pattern.js';
import { OntologyKeyStage } from './stages/ontologyKey.js';
import { AIStage, type AIExtractionProvider } from './stages/ai.js';
import { FuzzyStage } from './stages/fuzzy.js';

/**
 * Default stage instances
 */
export const defaultStages: ExtractionStage[] = [
    new DeterministicStage(),
    new PatternStage(),
    new OntologyKeyStage(),
    new FuzzyStage(),
];

/**
 * Extraction Pipeline - orchestrates stages
 */
export class ExtractionPipeline {
    private stages: ExtractionStage[];

    constructor(stages: ExtractionStage[] = defaultStages) {
        this.stages = [...stages].sort((a, b) => a.priority - b.priority);
    }

    /**
     * Add or replace a stage
     */
    addStage(stage: ExtractionStage): void {
        const existingIndex = this.stages.findIndex(s => s.name === stage.name);
        if (existingIndex >= 0) {
            this.stages[existingIndex] = stage;
        } else {
            this.stages.push(stage);
        }
        this.stages.sort((a, b) => a.priority - b.priority);
    }

    /**
     * Remove a stage by name
     */
    removeStage(name: ExtractionStageName): void {
        this.stages = this.stages.filter(s => s.name !== name);
    }

    /**
     * Get stage by name
     */
    getStage(name: ExtractionStageName): ExtractionStage | undefined {
        return this.stages.find(s => s.name === name);
    }

    /**
     * Run full extraction pipeline
     */
    async extract(text: string, ontology: OntologyNode[], options?: ExtractionOptions): Promise<ExtractionResult> {
        const allProperties = new Map<string, Property>();
        const byStage: Record<ExtractionStageName, Property[]> = {
            deterministic: [],
            pattern: [],
            ai: [],
            fuzzy: [],
        };
        const explanations: ExtractionExplanation[] = [];
        const existingKeys = new Set<string>();

        const context: ExtractionContext = { options };

        for (const stage of this.stages) {
            // Update context with existing properties for deduplication
            context.existingProperties = Array.from(allProperties.values());
            context.ontologyService = new OntologyService(ontology);

            const stageProperties = await stage.extract(text, ontology, context);

            for (const prop of stageProperties) {
                const id = `${prop.key}\u0000${prop.operator}`;
                if (!allProperties.has(id)) {
                    allProperties.set(id, prop);
                    byStage[stage.name].push(prop);
                    explanations.push({
                        property: prop,
                        stage: stage.name,
                        matchedBy: stage.name,
                        confidence: this.getStageConfidence(stage.name, prop),
                    });
                    existingKeys.add(prop.key);
                }
            }

            // Respect maxProperties limit
            if (options?.maxProperties && allProperties.size >= options.maxProperties) {
                break;
            }
        }

        return {
            properties: Array.from(allProperties.values()),
            byStage,
            explanations,
        };
    }

    private getStageConfidence(stageName: ExtractionStageName, _property: Property): number {
        return getStageConfidence(stageName);
    }
}

/**
 * Create a pipeline with default stages plus AI stage
 */
export function createExtractionPipeline(aiProvider?: AIExtractionProvider): ExtractionPipeline {
    const stages = [...defaultStages];
    if (aiProvider) {
        stages.push(new AIStage(aiProvider));
    }
    return new ExtractionPipeline(stages);
}

/**
 * Backward compatibility - alignToOntology function
 */
export function alignToOntology(
    text: string,
    ontology: OntologyNode[],
    options?: { ontologyService?: OntologyService }
): Property[] {
    const deterministicStage = new DeterministicStage();
    return deterministicStage.extract(text, ontology, { options: options as any });
}

/**
 * Backward compatibility - explainAlignment function
 */
export function explainAlignment(text: string, properties: Property[]): { property: Property; matchedBy: string }[] {
    return properties.map(prop => ({
        property: prop,
        matchedBy: 'pipeline',
    }));
}

// Re-export stage classes and types
export { DeterministicStage } from './stages/deterministic.js';
export { PatternStage } from './stages/pattern.js';
export { OntologyKeyStage } from './stages/ontologyKey.js';
export { AIStage, type AIExtractionProvider } from './stages/ai.js';
export { FuzzyStage } from './stages/fuzzy.js';