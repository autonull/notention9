/**
 * Type definitions for Extraction Pipeline
 * Shared types extracted from ExtractionPipeline.ts
 */

import type { OntologyNode, Property } from '../types/index.js';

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

export interface ExtractionStage {
    readonly name: ExtractionStageName;
    readonly priority: number; // Lower = runs first
    extract(text: string, ontology: OntologyNode[], context?: ExtractionContext): Property[] | Promise<Property[]>;
}

export interface ExtractionContext {
    existingProperties?: Property[] | undefined;
    ontologyService?: any; // OntologyService
    options?: ExtractionOptions | undefined;
}

export interface ExtractionOptions {
    /** Enable intent extraction */
    intents?: boolean | undefined;
    /** Enable regex pattern extraction */
    patterns?: boolean | undefined;
    /** Enable ontology-based key extraction */
    ontologyKeys?: boolean | undefined;
    /** Enable fuzzy matching */
    fuzzy?: boolean | undefined;
    /** Enable price/cost extraction */
    price?: boolean | undefined;
    /** Enable date/deadline extraction */
    dates?: boolean | undefined;
    /** Enable role extraction */
    roles?: boolean | undefined;
    /** Enable request-slot extraction (need, schedule, frequency, budget, price, deadline) */
    request?: boolean | undefined;
    /** Enable range extraction */
    ranges?: boolean | undefined;
    /** Maximum properties to extract */
    maxProperties?: number | undefined;
    /** Minimum confidence for fuzzy matches */
    fuzzyThreshold?: number | undefined;
}

export interface ExtractionResult {
    properties: Property[];
    byStage: Record<ExtractionStageName, Property[]>;
    explanations: ExtractionExplanation[];
}

export interface ExtractionExplanation {
    property: Property;
    stage: ExtractionStageName;
    matchedBy: string;
    confidence: number;
}

export interface AlignmentExplanation {
    property: Property;
    matchedBy: 'regex' | 'ontology-key' | 'intent' | 'fuzzy' | 'price' | 'date' | 'role' | 'range';
}