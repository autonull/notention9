import type {Note, OntologyNode, Property} from '@notention/core';
import type {InferredAttribute} from './types';
import {BaseAIProvider} from './BaseProvider.js';
import {buildAttributeIndex, collectOntologyKeys, Logger, parsePropertiesJson, pruneUngroundedWithSpans, redactPII} from '@notention/core';
import type {LanguageModel} from 'ai';

// Gemini via its OpenAI-compatible endpoint through the AI SDK
// (@ai-sdk/openai), so no vendor SDK is bundled (#97).
const GEMINI_OPENAI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/';

export const isGeminiApiKeyAvailable = (userKey?: string): boolean => {
    const key = userKey || process.env.API_KEY;
    return !!(key && key !== 'YOUR_GEMINI_API_KEY');
};

export interface RedactionInfo {
    hasRedactions: boolean;
    matches: Array<{ kind: string; original: string; redacted: string }>;
}

export class RemoteAIProvider extends BaseAIProvider {
    readonly name = 'Google Gemini';
    readonly kind = 'remote' as const;
    readonly isAvailable: boolean;
    private model: LanguageModel | null = null;
    private modelPromise: Promise<LanguageModel> | null = null;
    private readonly apiKey: string;
    private readonly modelName = 'gemini-1.5-flash';
    private lastRedactionInfo: RedactionInfo = { hasRedactions: false, matches: [] };
    private readonly piiRedactionEnabled: boolean;
    private readonly piiOverrideEnabled: boolean;

    constructor(apiKey?: string, piiRedactionEnabled = true, piiOverrideEnabled = false) {
        super();
        const key = apiKey || process.env.API_KEY;
        this.isAvailable = !!(key && key !== 'YOUR_GEMINI_API_KEY');
        this.piiRedactionEnabled = piiRedactionEnabled;
        this.piiOverrideEnabled = piiOverrideEnabled;
        this.apiKey = key || '';
    }

    // The AI SDK + OpenAI provider load on first use, keeping them out of
    // the initial bundle.
    private async ensureModel(): Promise<LanguageModel> {
        if (!this.isAvailable) throw new Error('AI Provider not configured');
        if (this.model) return this.model;
        this.modelPromise ??= import('@ai-sdk/openai').then(m => {
            this.model = m.createOpenAI({
                apiKey: this.apiKey,
                baseURL: GEMINI_OPENAI_BASE_URL,
            }).chat(this.modelName);
            return this.model;
        });
        return this.modelPromise;
    }

    getLastRedactionInfo(): RedactionInfo {
        return { ...this.lastRedactionInfo };
    }

    private redactPrompt(prompt: string): string {
        if (!this.piiRedactionEnabled || this.piiOverrideEnabled) {
            this.lastRedactionInfo = { hasRedactions: false, matches: [] };
            return prompt;
        }
        const result = redactPII(prompt);
        this.lastRedactionInfo = {
            hasRedactions: result.hasRedactions,
            matches: result.matches.map(m => ({ kind: m.kind, original: m.original, redacted: m.redacted })),
        };
        return result.text;
    }

    async generateCompletion(prompt: string): Promise<string> {
        const [{generateText}, model] = await Promise.all([import('ai'), this.ensureModel()]);

        // Redact PII before sending to remote API
        const redactedPrompt = this.redactPrompt(prompt);

        try {
            const {text} = await generateText({model, prompt: redactedPrompt});
            return text?.trim() || '';
        } catch (e) {
            this.logger.error('AI Generation Error:', e as Error);
            throw e;
        }
    }

    protected async doSuggestTags(text: string): Promise<string[]> {
        if (!this.isAvailable) throw new Error('AI Provider not configured');

        const prompt = `Analyze the following note content and suggest up to 5 relevant tags.
Return ONLY a valid JSON array of strings (e.g., ["tag1", "tag2"]).
Tags should be lowercase, single words or short phrases.

Note Content:
${text}`;

        try {
            const result = await this.generateCompletion(prompt);
            return this.parseJsonArray(result);
        } catch (e) {
            this.logger.error('Tag Suggestion Error:', e as Error);
            return [];
        }
    }

    protected async doAnalyzeOntology(notes: Note[]): Promise<InferredAttribute[]> {
        if (!this.isAvailable) throw new Error('AI Provider not configured');

        // To avoid hitting context limits, we might only send a sample of notes or just their properties.
        const propertySummary = notes.map(n => {
            // Only send properties to save tokens
            return n.properties.map(p => `${p.key}: ${p.values.join(', ')}`).join('; ');
        }).filter(s => s).join('\n');

        const prompt = `Analyze the following list of property usages from a set of notes.
Infer a schema (ontology) for these properties.
For each unique property key, determine its likely data type (string, number, date, enum, geo) and provide a description.

Return ONLY a valid JSON array of objects with this structure:
{
  "key": "property_name",
  "type": "string|number|date|enum|geo",
  "description": "short description",
  "usageCount": number (estimate based on list),
  "sampleValues": ["val1", "val2"]
}

Data:
${propertySummary}`;

        try {
            const result = await this.generateCompletion(prompt);
            return this.parseJsonArray(result);
        } catch (e) {
            this.logger.error('Ontology Analysis Error:', e as Error);
            return [];
        }
    }

    protected async doAlignToOntology(text: string, ontology: OntologyNode[]): Promise<Property[]> {
        if (!this.isAvailable) throw new Error('AI Provider not configured');

        // Build definitions list with types
        const definitions = Array.from(buildAttributeIndex(ontology).entries())
            .map(([key, attr]) => `- ${key} (${attr.type}): ${attr.description || 'No description'}`);
        const definitionsStr = definitions.join('\n');

        const prompt = `Analyze the text below and extract semantic properties as structured JSON.

Use the following known attributes (RESPECT THEIR TYPES):
${definitionsStr}

Guidelines:
1. If a known attribute is used, ensure the value matches its type.
   - For 'date', use YYYY-MM-DD.
   - For 'number', use plain numbers (e.g., 100, not "100 USD").
   - For 'geo', use "lat,lng".
2. If a new key is needed, create one that is concise and descriptive.
3. Valid operators: "is", "is not", "contains", "between", "greater than", "less than".
   - Use "greater than" / "less than" for numbers/dates.
   - Use "between" for numeric ranges, with two values (min, max).
   - Use "contains" for text search or lists.
4. Values must appear verbatim in the text; never invent values.

Return ONLY a valid JSON array of objects with this shape:
[{"key": "skill", "operator": "is", "values": ["React"]}]

Text:
${text}`;

        try {
            const result = await this.generateCompletion(prompt);
            const properties = parsePropertiesJson(this.parseJsonObject(result, []));
            return pruneUngroundedWithSpans(properties, text);
        } catch (e) {
            this.logger.error('Alignment Error:', e as Error);
            return [];
        }
    }

    protected async doOptimizeOntology(ontology: OntologyNode[]): Promise<{
        merged: { source: string, target: string }[],
        pruned: string[]
    }> {
        if (!this.isAvailable) throw new Error('AI Provider not configured');

        const knownKeys = collectOntologyKeys(ontology);
        const keys = Array.from(knownKeys);

        if (keys.length === 0) return {merged: [], pruned: []};

        const prompt = `Analyze the following list of attribute keys from an ontology schema.
Identify potential optimizations, such as:
1. Merging synonymous keys (e.g., "cost" and "price").
2. Pruning keys that look like typos or are redundant.

Return a JSON object with two arrays:
"merged": Array of objects { "source": "old_key", "target": "new_key" }
"pruned": Array of strings (keys to remove)

Keys:
${keys.join(', ')}`;

        try {
            const result = await this.generateCompletion(prompt);
            return this.parseJsonObject(result, {merged: [], pruned: []});
        } catch (e) {
            this.logger.error('Optimization Error:', e as Error);
            return {merged: [], pruned: []};
        }
    }
}