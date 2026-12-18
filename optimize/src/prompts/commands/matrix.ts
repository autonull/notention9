/**
 * Prompts Matrix Command
 * Run model matrix evaluation across multiple GGUF models
 */

import type { Flags } from './sharedTypes.js';
import { loadGoldenCases, loadQualityCases, loadAllQualityCasesForFewShot, runModelEvaluation, type ModelMatrixResult } from './helpers.js';

export async function runMatrix(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    console.log('📊 Notention Model Matrix Evaluation');
    console.log('=====================================\n');

    const goldenCases = await loadGoldenCases();
    console.log(`Loaded ${goldenCases.length} golden cases`);

    let qualityCases = await loadQualityCases();
    if (flags.has('qualityLimit')) {
        qualityCases = qualityCases.slice(0, Number(flags.get('qualityLimit')));
    }
    console.log(`Loaded ${qualityCases.length} quality cases (test subset)`);

    // Load full quality corpus for few-shot retrieval
    const fewShotBank = await loadAllQualityCasesForFewShot();
    console.log(`Loaded ${fewShotBank.length} cases for few-shot retrieval`);

    const fewShotCount = Number(flags.get('fewShot') ?? 3);

    // Default models to test
    const defaultModels = [
        { name: 'Qwen 3.5 0.8B', path: '/home/me/notention9/models/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf' },
        { name: 'Qwen 3.5 2B', path: '/home/me/notention9/models/Qwen_Qwen3.5-2B-Q4_K_M.gguf' },
        { name: 'Qwen 3.5 4B', path: '/home/me/notention9/models/Qwen_Qwen3.5-4B-Q4_K_M.gguf' },
    ];

    let modelsToTest = defaultModels;
    if (flags.has('models')) {
        modelsToTest = flags.get('models')!.split(',').map((p: string) => {
            const trimmed = p.trim();
            const name = trimmed.split('/').pop()?.replace('.gguf', '') ?? trimmed;
            return { name, path: trimmed };
        });
    }

    // Filter to existing models
    const { existsSync } = await import('node:fs');
    modelsToTest = modelsToTest.filter(m => existsSync(m.path));
    
    if (modelsToTest.length === 0) {
        console.error('No valid models found to test');
        return 1;
    }

    console.log(`\nTesting ${modelsToTest.length} model(s):`);
    for (const m of modelsToTest) {
        console.log(`  - ${m.name}: ${m.path}`);
    }
    console.log('');

    const results: ModelMatrixResult[] = [];

    for (const model of modelsToTest) {
        console.log(`\n${'='.repeat(60)}`);
        console.log(`Evaluating: ${model.name}`);
        console.log('='.repeat(60));

        try {
            const result = await runModelEvaluation(
                model.path,
                model.name,
                goldenCases,
                qualityCases,
                fewShotBank,
                fewShotCount
            );
            results.push(result);

            console.log(`\nGolden Gate: ${result.goldenPassed}/${result.goldenTotal} (${((result.goldenPassed / result.goldenTotal) * 100).toFixed(1)}%)`);
            console.log(`Quality Extraction: ${result.qualityPassed}/${result.qualityTotal} (${((result.qualityPassed / result.qualityTotal) * 100).toFixed(1)}%)`);
            console.log(`Mean F1: ${result.qualityMeanF1.toFixed(3)} (P: ${result.qualityMeanPrecision.toFixed(3)}, R: ${result.qualityMeanRecall.toFixed(3)})`);
        } catch (error) {
            console.error(`Failed to evaluate ${model.name}:`, error);
            results.push({
                modelPath: model.path,
                modelName: model.name,
                goldenPassed: 0,
                goldenTotal: goldenCases.length,
                qualityPassed: 0,
                qualityTotal: qualityCases.length,
                qualityMeanF1: 0,
                qualityMeanPrecision: 0,
                qualityMeanRecall: 0,
                timestamp: new Date().toISOString(),
            });
        }
    }

    // Summary table
    console.log('\n' + '='.repeat(100));
    console.log('MODEL MATRIX SUMMARY');
    console.log('='.repeat(100));
    console.log('Model                    | Golden Pass | Quality Pass | Mean F1 | Mean Prec | Mean Rec');
    console.log('-'.repeat(100));

    const sorted = [...results].sort((a, b) => b.qualityMeanF1 - a.qualityMeanF1);
    for (const r of sorted) {
        const marker = r === sorted[0] ? ' ← BEST' : '';
        console.log(`${r.modelName.padEnd(24)} | ${String(r.goldenPassed).padStart(5)}/${r.goldenTotal} | ${String(r.qualityPassed).padStart(6)}/${r.qualityTotal} | ${r.qualityMeanF1.toFixed(3)}   | ${r.qualityMeanPrecision.toFixed(3)}    | ${r.qualityMeanRecall.toFixed(3)}${marker}`);
    }

    console.log('-'.repeat(100));

    if (flags.has('output')) {
        const { writeFileSync } = await import('node:fs');
        const output = {
            timestamp: new Date().toISOString(),
            goldenCases: goldenCases.length,
            qualityCases: qualityCases.length,
            fewShotCount,
            results: sorted,
            winner: sorted[0]?.modelName ?? 'none',
        };
        writeFileSync(flags.get('output')!, JSON.stringify(output, null, 2));
        console.log(`\nResults written to ${flags.get('output')}`);
    }

    return 0;
}