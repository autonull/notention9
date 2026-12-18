import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { type Property, type OntologyNode } from '@notention/core';
import { getPrompt } from '@notention/core/prompts';
import type { PropertyExtractorInterface, ExtractionOptions, PropertyExtractorResult } from '@notention/core';

// Define the schema for the output
const extractionSchema = z.object({
    properties: z.array(z.object({
        key: z.string().describe("The property key (e.g., 'budget', 'location', 'intent')"),
        operator: z.enum(['is', 'contains', '>', '<', '>=', '<=']).default('is'),
        values: z.array(z.string()).describe("List of values for the property")
    }))
});

export class LlmPropertyExtractor implements PropertyExtractorInterface {
    private model = openai('gpt-4o') as any;
    private ontology: OntologyNode[] = [];

    constructor(ontology?: OntologyNode[]) {
        if (ontology) {
            this.ontology = ontology;
        }
    }

    setOntology(ontology: OntologyNode[]): void {
        this.ontology = ontology;
    }

    async extract(text: string, options?: ExtractionOptions): Promise<Property[]> {
        const promptDef = getPrompt('property-extraction', '1');
        const prompt = promptDef?.template
            ? promptDef.template.replace('{{text}}', text)
            : `Extract properties from: "${text}"`;

        try {
            // @ts-ignore
            const { object } = await generateObject({
                model: this.model,
                schema: extractionSchema,
                prompt,
            });

            // Map to core Property type
            return object.properties.map(p => ({
                key: p.key,
                operator: p.operator as any,
                values: p.values,
                provenance: 'ai' as const,
                confidence: 0.8,
            }));
        } catch (error) {
            console.error("LLM Extraction failed:", error);
            return [];
        }
    }

    async extractWithResult(text: string, options?: ExtractionOptions): Promise<PropertyExtractorResult> {
        const startTime = Date.now();
        const properties = await this.extract(text, options);
        const result: PropertyExtractorResult = {
            properties,
            byStage: { ai: properties, deterministic: [], pattern: [], fuzzy: [] },
            explanations: [],
            sourceText: text,
            processingTimeMs: Date.now() - startTime,
            warnings: properties.length === 0 ? ['No properties extracted'] : [],
        };
        return result;
    }

    validateProperty(property: Property): { valid: boolean; errors: string[] } {
        // LLM-extracted properties are assumed valid but we could add ontology validation here
        return { valid: true, errors: [] };
    }

    getOntology(): OntologyNode[] {
        return this.ontology;
    }
}