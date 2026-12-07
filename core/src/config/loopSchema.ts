/**
 * Loop Config Schema Loader
 * Loads and validates loop configuration
 */

import { getNotentionProjectRoot } from './env.js';

// ============================================================================
// Loop Config Schema
// ============================================================================

export interface LoopConfigSchema {
    definitions: {
        loopConfig: Record<string, unknown>;
    };
}

let cachedLoopSchema: LoopConfigSchema | null = null;

export async function loadLoopConfigSchema(): Promise<LoopConfigSchema> {
    if (cachedLoopSchema) return cachedLoopSchema;
    
    if (typeof process !== 'undefined' && process.versions?.node) {
        const { readFile } = await import('fs/promises');
        const { join } = await import('path');
        const schemaText = await readFile(join(getNotentionProjectRoot(), 'data/loop/schema.json'), 'utf-8');
        cachedLoopSchema = JSON.parse(schemaText);
    } else {
        const response = await fetch(`${getNotentionProjectRoot()}/data/loop/schema.json`);
        cachedLoopSchema = await response.json() as LoopConfigSchema;
    }
    return cachedLoopSchema!;
}

export async function validateLoopConfig(config: unknown): Promise<void> {
    const { default: Ajv } = await import('ajv');
    const schema = await loadLoopConfigSchema();
    const ajv = new Ajv({ allErrors: true, validateSchema: false });
    const validate = ajv.compile({
        ...schema.definitions.loopConfig,
        definitions: schema.definitions,
    });
    const valid = validate(config);
    if (!valid) {
        throw new Error(`Loop config validation failed: ${JSON.stringify(validate.errors, null, 2)}`);
    }
}