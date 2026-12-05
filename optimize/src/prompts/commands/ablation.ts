/**
 * Prompts Ablation Command
 * Run E13 prompt ablation study across all variants
 */

import type { Flags } from './sharedTypes.js';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROMPT_VARIANTS } from '../variants.js';
import { DEFAULT_ONTOLOGY } from '@notention/core';
import { computeF1, computeECE, VariantProvider, LlamaCppProvider, NewLlamaCppProvider } from './helpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROMPTS_DIR = join(__dirname, '..');

export async function runAblation(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    console.log('🧪 Notention Prompt Ablation Study (E13)');
    console.log('==========================================\n');

    const qualityPath = join(PROMPTS_DIR, '..', '..', 'data', 'eval', 'cases', 'manifest.json');
    const content = readFileSync(qualityPath, 'utf-8');
    const manifest = JSON.parse(content);
    
    const extractionCases = manifest.cases.filter((c: any) => c.qualityFamily === 'extraction');
    const qualityCases: any[] = [];
    
    for (const c of extractionCases) {
        const casePath = join(PROMPTS_DIR, '..', '..', 'data', 'eval', 'cases', c.path);
        const caseContent = readFileSync(casePath, 'utf-8');
        const caseData = JSON.parse(caseContent);
        qualityCases.push({
            name: c.id,
            input: caseData.input,
            expected: caseData.expected,
            forbidden: caseData.forbidden ?? [],
            expectedOutcome: caseData.expectedOutcome ?? 'suggested',
        });
    }

    console.log(`Loaded ${qualityCases.length} quality extraction cases`);
    console.log(`Variants to test: ${PROMPT_VARIANTS.length}`);
    console.log(`Repetitions: ${flags.get('repetitions') ?? '3'}\n`);

    const allResults: any[] = [];

    for (const variant of PROMPT_VARIANTS) {
        console.log(`\n--- Evaluating ${variant.version} ---`);
        
        const gpuLayers = ((): number | 'auto' | 'max' => {
            const val = flags.get('gpuLayers');
            if (val === 'auto' || val === 'max') return val;
            return Number(val ?? 'max');
        })();

        const llamaCppOptions = {
            modelPath: flags.get('modelPath'),
            serverUrl: flags.get('serverUrl'),
            modelName: flags.get('modelName'),
            fewShotBank: [],
            fewShotCount: 0,
            systemPrompt: variant.template,
            contextSize: Number(flags.get('contextSize') ?? 2048),
            gpuLayers,
            disposeBetweenCases: Boolean(flags.get('disposeBetweenCases')),
        };

        let provider: any;
        if (flags.get('provider') === 'deterministic') {
            provider = new VariantProvider(variant.version, variant.template);
        } else if (flags.get('provider') === 'llamacpp' || flags.get('provider') === 'llama-cpp-embedded') {
            const { LlamaCppProvider: EmbeddedLlamaCppProvider } = await import('../providers/llamaCppProvider.js');
            provider = new EmbeddedLlamaCppProvider({ ...llamaCppOptions, serverUrl: undefined });
        } else if (flags.get('provider') === 'llama-cpp-server') {
            const { LlamaCppProvider: ServerLlamaCppProvider } = await import('../providers/llamaCppProvider.js');
            provider = new ServerLlamaCppProvider({ ...llamaCppOptions, modelPath: undefined });
        } else {
            throw new Error(`Unknown provider: ${flags.get('provider')}`);
        }

        const caseResults: any[] = [];

        for (const testCase of qualityCases) {
            const repetitionResults: any[] = [];
            
            for (let rep = 0; rep < parseInt(flags.get('repetitions') ?? '3'); rep++) {
                const actual = await provider.extract(testCase.input, DEFAULT_ONTOLOGY);
                const f1Metrics = computeF1(testCase.expected, actual);
                const ece = computeECE(testCase.expected, actual);
                
                repetitionResults.push({
                    repetition: rep,
                    actual,
                    f1: f1Metrics.f1,
                    precision: f1Metrics.precision,
                    recall: f1Metrics.recall,
                    ece,
                });
            }

            // Aggregate across repetitions
            const avgF1 = repetitionResults.reduce((sum, r) => sum + r.f1, 0) / repetitionResults.length;
            const avgPrecision = repetitionResults.reduce((sum, r) => sum + r.precision, 0) / repetitionResults.length;
            const avgRecall = repetitionResults.reduce((sum, r) => sum + r.recall, 0) / repetitionResults.length;
            const avgECE = repetitionResults.reduce((sum, r) => sum + r.ece, 0) / repetitionResults.length;

            caseResults.push({
                caseName: testCase.name,
                avgF1,
                avgPrecision,
                avgRecall,
                avgECE,
                repetitions: repetitionResults,
            });

            console.log(`  ${testCase.name}: F1=${avgF1.toFixed(3)} P=${avgPrecision.toFixed(3)} R=${avgRecall.toFixed(3)} ECE=${avgECE.toFixed(3)}`);
        }

        // Aggregate across cases
        const macroF1 = caseResults.reduce((sum, r) => sum + r.avgF1, 0) / caseResults.length;
        const macroPrecision = caseResults.reduce((sum, r) => sum + r.avgPrecision, 0) / caseResults.length;
        const macroRecall = caseResults.reduce((sum, r) => sum + r.avgRecall, 0) / caseResults.length;
        const macroECE = caseResults.reduce((sum, r) => sum + r.avgECE, 0) / caseResults.length;

        console.log(`  MACRO: F1=${macroF1.toFixed(3)} P=${macroPrecision.toFixed(3)} R=${macroRecall.toFixed(3)} ECE=${macroECE.toFixed(3)}`);

        allResults.push({
            variant: variant.version,
            macroF1,
            macroPrecision,
            macroRecall,
            macroECE,
            caseResults,
        });
    }

    // Summary table
    console.log('\n' + '='.repeat(80));
    console.log('ABLATION SUMMARY (Macro-averaged across quality extraction cases)');
    console.log('='.repeat(80));
    console.log('Variant                          | F1      | Prec    | Rec     | ECE    ');
    console.log('-'.repeat(80));
    
    const sorted = [...allResults].sort((a, b) => b.macroF1 - a.macroF1);
    for (const r of sorted) {
        const marker = r.variant === sorted[0].variant ? ' ← BEST' : '';
        console.log(`${r.variant.padEnd(32)} | ${r.macroF1.toFixed(3)} | ${r.macroPrecision.toFixed(3)} | ${r.macroRecall.toFixed(3)} | ${r.macroECE.toFixed(3)}${marker}`);
    }

    console.log('\n' + '='.repeat(80));
    console.log(`Winner: ${sorted[0].variant} (F1=${sorted[0].macroF1.toFixed(3)})`);

    if (flags.has('output')) {
        const { writeFileSync } = await import('node:fs');
        const output = {
            timestamp: new Date().toISOString(),
            qualityCases: qualityCases.length,
            repetitions: parseInt(flags.get('repetitions') ?? '3'),
            results: allResults,
            winner: sorted[0].variant,
        };
        writeFileSync(flags.get('output')!, JSON.stringify(output, null, 2));
        console.log(`\nResults written to ${flags.get('output')}`);
    }

    // McNemar test placeholder
    console.log('\nNote: McNemar test vs baseline requires binary pass/fail per case.');
    console.log('Run with --quality and an LLM provider for statistical significance testing.');

    return 0;
}