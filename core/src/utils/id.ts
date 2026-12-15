/**
 * ID Generation Utilities
 * Consolidated ID generation with configurable options
 */

import { createSeededRandom } from './random.js';

// ============================================================================
// ID Generation
// ============================================================================

/** ID generation options */
export interface IdOptions {
    prefix?: string;
    seeded?: boolean;
    seed?: number;
    timestamp?: number;
    randomPart?: string;
}

/**
 * Generate a unique ID with configurable options
 * Consolidates generateId, generatePatternId, generateDeterministicId, generateCandidateId, generateRevisionId
 */
export function generateId(prefixOrOptions: string | IdOptions = ''): string {
    const options: IdOptions = typeof prefixOrOptions === 'string'
        ? { prefix: prefixOrOptions, seeded: false }
        : prefixOrOptions;

    const { prefix = '', seeded = false, seed = Date.now(), randomPart } = options;
    const timestamp = options.timestamp ?? (seeded ? seed : Date.now());
    const ts = timestamp.toString(36).toUpperCase().padStart(10, '0');
    
    let rand: string;
    if (randomPart !== undefined) rand = randomPart;
    else if (seeded) {
        const random = createSeededRandom(seed);
        rand = Math.floor(random() * 0x100000000).toString(36).toUpperCase().padStart(8, '0');
    } else {
        rand = Math.random().toString(36).substring(2, 12).padEnd(10, '0').toUpperCase();
    }
    
    return `${prefix}${ts}${rand}`;
}

/** @deprecated Use generateId({ prefix, seeded: false }) instead */
export function generatePatternId(prefix: string): string {
    return generateId({ prefix, seeded: false });
}

/** @deprecated Use generateId({ prefix, seeded: true, seed }) instead */
export function generateDeterministicId(prefix: string, seed: number): string {
    return generateId({ prefix, seeded: true, seed });
}

/** @deprecated Use generateId({ prefix: `cand_${role}_${id}_`, seeded: true, seed }) instead */
export function generateCandidateId(strategyRole: string, strategyId: string, seed: number): string {
    return generateId({ prefix: `cand_${strategyRole}_${strategyId}_`, seeded: true, seed });
}

/** @deprecated Use generateId({ prefix: 'rev_', seeded: true, seed }) instead */
export function generateRevisionId(seed: number): string {
    return generateId({ prefix: 'rev_', seeded: true, seed });
}