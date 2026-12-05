import type { OntologyNode, OntologyAttribute } from '../types/index.js';
import {
    ExtractionSchema,
    PropertySchema,
    ExtractionExample,
    findAttributeInOntology,
    isRequiredInOntology,
    attributeToSchema,
    mapType,
    generateExtractionSchema,
    schemaToPrompt,
    extractionSchemaToJsonSchema,
    getDefaultExamples,
} from './shared/schemaUtils.js';
import { z } from 'zod';
import {
    ValidationPipeline,
    type Schema,
    type ValidationResult,
    LLMBasedRepairStrategy,
    buildStandardRepairPrompt,
    JsonSchemaValidator,
} from '../validation/index.js';

// Re-export shared schema types and functions for backward compatibility
export type { ExtractionSchema, PropertySchema, ExtractionExample };
export {
    findAttributeInOntology,
    isRequiredInOntology,
    attributeToSchema,
    mapType,
    generateExtractionSchema,
    schemaToPrompt,
    extractionSchemaToJsonSchema,
    getDefaultExamples,
};

/**
 * Prompt template for structured extraction
 */
export interface ExtractionPrompt {
    systemPrompt: string;
    userPrompt: string;
    schema: ExtractionSchema;
    examples: ExtractionExample[];
}

/**
 * Build extraction prompt from ontology
 */
export function buildExtractionPrompt(
    ontology: OntologyNode[],
    text: string,
    options: { examples?: ExtractionExample[]; language?: string } = {}
): ExtractionPrompt {
    const schema = generateExtractionSchema(ontology);
    const examples = options.examples || getDefaultExamples(ontology);

    const schemaDescription = schemaToPrompt(schema);

    const systemPrompt = `You are an expert information extractor. Your task is to extract structured properties from natural language text according to the provided JSON schema.

SCHEMA:
${schemaDescription}

RULES:
1. Output ONLY valid JSON matching the schema exactly
2. Use the exact property keys from the schema
3. For enum properties, use ONLY values from the enum list
4. For numeric properties, output numbers (not strings)
5. If a property is not mentioned in the text, omit it (do not output null)
6. For quantities, output as { value: number, unit: string }
7. Be precise and conservative - only extract what is clearly stated

EXAMPLES:
${examples.map((ex, i) => `Example ${i + 1}:
Input: "${ex.input}"
Output: ${JSON.stringify(ex.output, null, 2)}`).join('\n\n')}`;

    const userPrompt = `Extract properties from this text:
"${text}"`;

    return {
        systemPrompt,
        userPrompt,
        schema,
        examples,
    };
}

/**
 * Repair loop for malformed extraction output - uses unified ValidationPipeline
 */
export interface RepairResult {
    success: boolean;
    output: Record<string, unknown> | null;
    attempts: number;
    errors: string[];
}

/**
 * Validate extraction output against schema using unified validation library
 */
export function validateAgainstSchema(obj: unknown, schema: ExtractionSchema): string[] {
    const jsonSchema = extractionSchemaToJsonSchema(schema);
    const validator = new JsonSchemaValidator(jsonSchema.schema as any);
    const result = validator.validate(obj);
    
    return result.issues.map(issue => `${issue.path}: ${issue.message}`);
}

/**
 * Repair extraction output using unified ValidationPipeline with LLM repair
 */
export async function repairExtraction(
    rawOutput: string,
    schema: ExtractionSchema,
    maxAttempts: number = 3,
    llmGenerate: (prompt: string) => Promise<string>
): Promise<RepairResult> {
    const jsonSchema = extractionSchemaToJsonSchema(schema);
    
    // Import repair strategies dynamically to avoid circular deps
    const { JsonFenceRepairStrategy, CompositeRepairStrategy } = await import('../validation/RepairStrategy.js');
    
    const pipeline = new ValidationPipeline<Record<string, unknown>>({
        schema: jsonSchema as any,
        maxRepairAttempts: maxAttempts,
        enableHeuristicRepair: true,
        enableLLMRepair: true,
        llmGenerate,
        repairStrategies: [
            // Generic JSON fence removal works for any JSON type
            new JsonFenceRepairStrategy(),
        ],
    });

    // First try to parse and validate
    let parsed: unknown;
    try {
        parsed = JSON.parse(rawOutput);
    } catch {
        // If not valid JSON, try to extract JSON from text
        const jsonMatch = rawOutput.match(/(\[[\s\S]*\]|\{[\s\S]*\})/);
        if (jsonMatch) {
            try {
                parsed = JSON.parse(jsonMatch[1]);
            } catch {
                parsed = rawOutput;
            }
        } else {
            parsed = rawOutput;
        }
    }

    const result = await pipeline.validate(parsed);
    
    return {
        success: result.success,
        output: result.data,
        attempts: result.totalAttempts,
        errors: result.issues.map(i => `${i.path}: ${i.message}`),
    };
}

/**
 * Legacy repair function - kept for backward compatibility
 * Uses the new ValidationPipeline internally
 */
export async function repairExtractionLegacy(
    rawOutput: string,
    schema: ExtractionSchema,
    maxAttempts: number = 3,
    llmGenerate: (prompt: string) => Promise<string>
): Promise<RepairResult> {
    let currentOutput = rawOutput;
    const errors: string[] = [];

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
            const parsed = JSON.parse(currentOutput);
            const validationErrors = validateAgainstSchema(parsed, schema);
            if (validationErrors.length === 0) {
                return {
                    success: true,
                    output: parsed,
                    attempts: attempt + 1,
                    errors,
                };
            }
            errors.push(...validationErrors);
        } catch (e) {
            errors.push(`JSON parse error: ${e instanceof Error ? e.message : String(e)}`);
        }

        if (attempt < maxAttempts - 1) {
            const repairPrompt = buildRepairPrompt(currentOutput, schema, errors);
            currentOutput = await llmGenerate(repairPrompt);
        }
    }

    return {
        success: false,
        output: null,
        attempts: maxAttempts,
        errors,
    };
}

function buildRepairPrompt(
    invalidOutput: string,
    schema: ExtractionSchema,
    errors: string[]
): string {
    const schemaDescription = schemaToPrompt(schema);
    return `The previous extraction output was invalid. Please fix it.

SCHEMA:
${schemaDescription}

INVALID OUTPUT:
${invalidOutput}

ERRORS:
${errors.map(e => `- ${e}`).join('\n')}

RULES FOR FIXING:
1. Output ONLY valid JSON matching the schema exactly
2. Use exact property keys from the schema
3. For enum properties, use ONLY values from the enum list
4. For numeric properties, output numbers (not strings)
5. Omit properties not mentioned in the text (do not output null)
6. Fix all errors listed above

CORRECTED OUTPUT:`;
}