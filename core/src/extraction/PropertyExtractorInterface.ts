/**
 * Common PropertyExtractor Interface
 * Shared between core (data-driven) and agent (LLM-based) implementations
 */

import type { Property, OntologyNode } from '../types/index.js';
import type { ExtractionOptions, ExtractionResult as PipelineExtractionResult } from './ExtractionPipelineTypes.js';

/**
 * Extended extraction result with additional metadata for PropertyExtractor implementations
 */
export interface ExtractionResult extends PipelineExtractionResult {
  /** Original text that was processed */
  sourceText: string;
  /** Processing time in ms */
  processingTimeMs?: number;
  /** Warnings during extraction */
  warnings?: string[];
}

export interface PropertyExtractor {
  /**
   * Extract properties from text
   */
  extract(text: string, options?: ExtractionOptions): Promise<Property[]>;

  /**
   * Extract properties with full result metadata
   */
  extractWithResult(text: string, options?: ExtractionOptions): Promise<ExtractionResult>;

  /**
   * Validate a property against the ontology
   */
  validateProperty(property: Property): { valid: boolean; errors: string[] };

  /**
   * Get the ontology service being used
   */
  getOntology?(): OntologyNode[];
}