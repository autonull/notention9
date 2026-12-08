/**
 * Prompts CLI - Shared Helpers
 * Common utilities extracted from cli.ts for use by extracted commands
 */

import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { evaluateGoldenSet, type GoldenCase, type Provider, DeterministicProvider, CannedProvider } from '../evaluate.js';
import { getAllPrompts, DEFAULT_ONTOLOGY, type Property } from '@notention/core';
import { PROMPT_VARIANTS, renderPrompt } from '../variants.js';
import { normalizeProperty, scoreExtraction } from '../policy.js';
import type { LabelledCase } from '../fewShot.js';
import { WebLLMBridgeProvider, LlamaCppBridgeProvider, closeBridge, closeLlamaCpp } from '../../llm/index.js';
import { LlamaCppProvider as NewLlamaCppProvider, type LlamaCppProviderOptions } from '../providers/llamaCppProvider.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// Go up one level from commands/ to prompts/
const PROMPTS_DIR = join(__dirname, '..');

export async function loadGoldenCases(): Promise<GoldenCase[]> {
    const goldenPath = join(PROMPTS_DIR, 'property-extraction.golden.json');
    const content = readFileSync(goldenPath, 'utf-8');
    return JSON.parse(content);
}

export async function loadQualityCases(): Promise<GoldenCase[]> {
    const casesDir = join(PROMPTS_DIR, '..', '..', 'data', 'eval', 'cases');
    const manifestPath = join(casesDir, 'manifest.json');
    if (!existsSync(manifestPath)) {
        throw new Error(`Quality cases not found at ${manifestPath}; regenerate the eval corpus first`);
    }

    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));
    return manifest.cases
        .filter((entry: { qualityFamily?: string }) => entry.qualityFamily === 'extraction')
        .map((entry: { id: string; path: string }) => {
            const data = JSON.parse(readFileSync(join(casesDir, entry.path), 'utf-8'));
            return {
                name: entry.id,
                input: data.input,
                expected: data.expected.map(normalizeProperty),
                forbidden: (data.forbidden ?? []).map(normalizeProperty),
                expectedOutcome: data.expectedOutcome ?? 'suggested',
            };
        });
}

export function toFewShotBank(cases: GoldenCase[]): LabelledCase[] {
    return cases.map(testCase => ({
        id: testCase.name,
        input: testCase.input,
        expected: testCase.expected,
    }));
}

export class RegistryProvider implements Provider {
    name = 'registry';
    private promptId: string;
    private version?: string | undefined;
    private bridgeProvider: WebLLMBridgeProvider;

    constructor(promptId: string, version?: string) {
        this.promptId = promptId;
        this.version = version;
        this.bridgeProvider = new WebLLMBridgeProvider({
            modelId: 'Llama-3.2-3B-Instruct-q4f16_1-MLC',
            headed: process.env.WEBLLM_HEADED === '1',
        });
    }

    async extract(text: string, ontology: any[]): Promise<any[]> {
        return this.bridgeProvider.extract(text, ontology);
    }
}

export class LlamaCppProvider implements Provider {
    name = 'llamacpp';
    private bridgeProvider: LlamaCppBridgeProvider;

    constructor(fewShotBank?: readonly LabelledCase[], fewShotCount = 3) {
        this.bridgeProvider = new LlamaCppBridgeProvider({
            modelPath: process.env.LLAMA_MODEL_PATH || '/home/me/notention9/models/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf',
            fewShotBank,
            fewShotCount,
        });
    }

    async extract(text: string, ontology: any[]): Promise<any[]> {
        return this.bridgeProvider.extract(text, ontology);
    }
}

export function computeF1(expected: any[], actual: any[]): { precision: number; recall: number; f1: number } {
    const { precision, recall, f1 } = scoreExtraction(expected, actual);
    return { precision, recall, f1 };
}

export function computeECE(expected: any[], actual: any[]): number {
    const bins = 10;
    let ece = 0;
    let total = 0;

    for (let i = 0; i < bins; i++) {
        const binLow = i / bins;
        const binHigh = (i + 1) / bins;
        let binCount = 0;
        let binCorrect = 0;

        for (const a of actual) {
            const conf = a.confidence ?? 0.5;
            if (conf >= binLow && conf < binHigh) {
                binCount++;
                const match = expected.find(
                    e => e.key === a.key && e.operator === a.operator && e.values.every((v: string) => a.values.includes(v))
                );
                if (match) binCorrect++;
            }
        }

        if (binCount > 0) {
            const accuracy = binCorrect / binCount;
            const confidence = (binLow + binHigh) / 2;
            ece += (binCount / actual.length) * Math.abs(accuracy - confidence);
            total += binCount;
        }
    }

    return total > 0 ? ece : 0;
}

export class VariantProvider implements Provider {
    name: string;
    private template: string;

    constructor(name: string, template: string) {
        this.name = name;
        this.template = template;
    }

    async extract(text: string, _ontology: any[]): Promise<any[]> {
        const { alignToOntology } = await import('@notention/core');
        return alignToOntology(text, DEFAULT_ONTOLOGY);
    }
}

export function printResults(label: string, results: Awaited<ReturnType<typeof evaluateGoldenSet>>): { passed: number; total: number; errors: string[] } {
    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    const allErrors = results.flatMap(r => r.errors);
    const mean = (pick: (metrics: ReturnType<typeof computeF1>) => number) =>
        total === 0 ? 0 : results.reduce((sum, r) => sum + pick(computeF1(r.expected, r.actual)), 0) / total;
    const f1 = mean(metrics => metrics.f1);
    const precision = mean(metrics => metrics.precision);
    const recall = mean(metrics => metrics.recall);

    console.log(`\n${label}`);
    console.log('='.repeat(label.length));
    console.log(`Passed: ${passed}/${total} (${((passed / total) * 100).toFixed(1)}%)`);
    console.log(`Mean F1: ${f1.toFixed(3)} (precision ${precision.toFixed(3)}, recall ${recall.toFixed(3)})`);

    if (allErrors.length > 0) {
        console.log('\nErrors:');
        for (const error of allErrors) {
            console.log(`  ✗ ${error}`);
        }
    }

    const failed = results.filter(result => !result.passed);
    const shown = failed.slice(0, 10);
    for (const result of shown) {
        console.log(`  ✗ ${result.caseName}`);
        console.log(`    Expected: ${JSON.stringify(result.expected)}`);
        console.log(`    Actual:   ${JSON.stringify(result.actual)}`);
    }
    if (failed.length > shown.length) {
        console.log(`  … ${failed.length - shown.length} more failing cases`);
    }
    console.log(`  ✓ ${results.length - failed.length} passed`);

    return { passed, total, errors: allErrors };
}

export async function loadAllQualityCasesForFewShot(): Promise<LabelledCase[]> {
    const casesDir = join(PROMPTS_DIR, '..', '..', 'data', 'eval', 'cases');
    const manifestPath = join(casesDir, 'manifest.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8'));

    const extractionCases = manifest.cases.filter((c: any) => c.qualityFamily === 'extraction');
    return extractionCases.map((c: any) => {
        const casePath = join(casesDir, c.path);
        const caseData = JSON.parse(readFileSync(casePath, 'utf-8'));
        return { id: c.id, input: caseData.input, expected: caseData.expected };
    });
}

export interface ModelMatrixResult {
    modelPath: string;
    modelName: string;
    goldenPassed: number;
    goldenTotal: number;
    qualityPassed: number;
    qualityTotal: number;
    qualityMeanF1: number;
    qualityMeanPrecision: number;
    qualityMeanRecall: number;
    timestamp: string;
}

export async function runModelEvaluation(
    modelPath: string,
    modelName: string,
    goldenCases: GoldenCase[],
    qualityCases: GoldenCase[],
    fewShotBank: LabelledCase[],
    fewShotCount: number
): Promise<ModelMatrixResult> {
    const { LlamaCppProvider } = await import('../providers/llamaCppProvider.js');
    const { closeLlamaCpp } = await import('../../llm/index.js');

    const provider = new LlamaCppProvider({
        modelPath,
        fewShotBank,
        fewShotCount,
    });

    // Golden gate
    const goldenResults = await evaluateGoldenSet(goldenCases, provider, DEFAULT_ONTOLOGY);
    const goldenPassed = goldenResults.filter(r => r.passed).length;
    const goldenTotal = goldenResults.length;

    // Quality extraction
    let qualityPassed = 0;
    let totalF1 = 0;
    let totalPrecision = 0;
    let totalRecall = 0;

    for (const testCase of qualityCases) {
        const actual = await provider.extract(testCase.input, DEFAULT_ONTOLOGY);
        const score = scoreExtraction(testCase.expected, actual);

        const casePassed = score.missing.length === 0 && score.extra.length === 0;
        if (casePassed) qualityPassed++;

        totalF1 += score.f1;
        totalPrecision += score.precision;
        totalRecall += score.recall;
    }

    await closeLlamaCpp();

    return {
        modelPath,
        modelName,
        goldenPassed,
        goldenTotal,
        qualityPassed,
        qualityTotal: qualityCases.length,
        qualityMeanF1: totalF1 / qualityCases.length,
        qualityMeanPrecision: totalPrecision / qualityCases.length,
        qualityMeanRecall: totalRecall / qualityCases.length,
        timestamp: new Date().toISOString(),
    };
}

export async function createProviderFromOptions(options: any, fewShotBank?: LabelledCase[], fewShotCount = 3): Promise<Provider> {
    const llamaCppOptions: LlamaCppProviderOptions = {
        modelPath: options.modelPath,
        serverUrl: options.serverUrl,
        modelName: options.modelName,
        fewShotBank,
        fewShotCount,
        contextSize: Number(options.contextSize ?? 2048),
        gpuLayers: options.gpuLayers === 'auto' || options.gpuLayers === 'max' 
            ? options.gpuLayers 
            : Number(options.gpuLayers ?? 'max'),
        disposeBetweenCases: Boolean(options.disposeBetweenCases),
    };

    switch (options.provider) {
        case 'registry':
        case 'webllm':
            return new RegistryProvider(options.prompt?.split('@')[0] ?? '', options.prompt?.split('@')[1]);
        case 'llamacpp':
            return new LlamaCppProvider(fewShotBank, fewShotCount);
        case 'llama-cpp-embedded':
            return new NewLlamaCppProvider({ ...llamaCppOptions, serverUrl: undefined });
        case 'llama-cpp-server':
            return new NewLlamaCppProvider({ ...llamaCppOptions, modelPath: undefined });
        case 'deterministic':
        default:
            return new DeterministicProvider();
    }
}

export async function cleanupProviders(): Promise<void> {
    await closeBridge();
    await closeLlamaCpp();
}

// Re-export types
export type { Provider } from '../evaluate.js';
export { LlamaCppProvider as NewLlamaCppProvider } from '../providers/llamaCppProvider.js';