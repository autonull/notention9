/**
 * Browser-safe twin of ./loopSchema.ts
 * Loads the loop schema over fetch; never touches fs.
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
    const response = await fetch(`${getNotentionProjectRoot()}/data/loop/schema.json`);
    cachedLoopSchema = await response.json() as LoopConfigSchema;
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
