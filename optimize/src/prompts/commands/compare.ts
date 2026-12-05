/**
 * Prompts Compare Command
 * Compare 1-step vs 2-step extraction pipelines
 */

import type { Flags } from './sharedTypes.js';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { comparePipelines } from '../twoStepPipeline.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROMPTS_DIR = join(__dirname, '..');

export async function runCompare(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    console.log('⚖️  Pipeline Comparison: 1-step vs 2-step');
    console.log('============================================\n');

    const modelPath = flags.get('model') || process.env.LLAMA_MODEL_PATH || '/home/me/notention9/models/Qwen_Qwen3.5-0.8B-Q4_K_M.gguf';
    console.log(`Model: ${modelPath}`);

    const qualityPath = join(PROMPTS_DIR, '..', '..', 'data', 'eval', 'cases', 'manifest.json');
    const content = readFileSync(qualityPath, 'utf-8');
    const manifest = JSON.parse(content);
    
    const extractionCases = manifest.cases.filter((c: any) => c.qualityFamily === 'extraction');
    const limit = parseInt(flags.get('limit') ?? '20');
    const cases = extractionCases.slice(0, limit);

    // Build few-shot bank from all quality cases (not just the test subset)
    const allQualityCases = extractionCases.map((c: any) => {
        const casePath = join(PROMPTS_DIR, '..', '..', 'data', 'eval', 'cases', c.path);
        const caseData = JSON.parse(readFileSync(casePath, 'utf-8'));
        return { id: c.id, input: caseData.input, expected: caseData.expected };
    });

    const inputs: string[] = [];
    const expectedList: any[][] = [];

    for (const c of cases) {
        const casePath = join(PROMPTS_DIR, '..', '..', 'data', 'eval', 'cases', c.path);
        const caseContent = readFileSync(casePath, 'utf-8');
        const caseData = JSON.parse(caseContent);
        inputs.push(caseData.input);
        expectedList.push(caseData.expected);
    }

    const fewShotCount = parseInt(flags.get('fewShot') ?? '3');
    console.log(`Testing ${inputs.length} cases with ${fewShotCount}-shot...\n`);

    const gpuLayers = ((): number | 'auto' | 'max' => {
        const val = flags.get('gpuLayers');
        if (val === 'auto' || val === 'max') return val;
        return Number(val ?? 'max');
    })();

    const results = await comparePipelines(inputs, expectedList, {
        modelPath,
        fewShotBank: allQualityCases,
        fewShotCount,
        contextSize: Number(flags.get('contextSize') ?? 2048),
        gpuLayers,
    });

    // Summary
    let oneStepWins = 0;
    let twoStepWins = 0;
    let ties = 0;
    let oneStepTotalF1 = 0;
    let twoStepTotalF1 = 0;

    console.log('Results:');
    console.log('-'.repeat(100));
    console.log('Case                           | 1-step F1 | 2-step F1 | Router Domain    | Winner');
    console.log('-'.repeat(100));

    for (const r of results) {
        const winner = r.oneStepF1 > r.twoStepF1 ? '1-step' : r.twoStepF1 > r.oneStepF1 ? '2-step' : 'tie';
        if (winner === '1-step') oneStepWins++;
        else if (winner === '2-step') twoStepWins++;
        else ties++;

        oneStepTotalF1 += r.oneStepF1;
        twoStepTotalF1 += r.twoStepF1;

        const caseName = r.input.slice(0, 30).padEnd(30);
        console.log(`${caseName} | ${r.oneStepF1.toFixed(3)}      | ${r.twoStepF1.toFixed(3)}      | ${r.twoStep.router.domain.padEnd(16)} | ${winner}`);
    }

    console.log('-'.repeat(100));
    console.log(`1-step avg F1: ${(oneStepTotalF1 / results.length).toFixed(3)} (wins: ${oneStepWins})`);
    console.log(`2-step avg F1: ${(twoStepTotalF1 / results.length).toFixed(3)} (wins: ${twoStepWins})`);
    console.log(`Ties: ${ties}`);

    if (flags.has('output')) {
        const { writeFileSync } = await import('node:fs');
        writeFileSync(flags.get('output')!, JSON.stringify({
            timestamp: new Date().toISOString(),
            model: modelPath,
            cases: results.length,
            oneStepAvgF1: oneStepTotalF1 / results.length,
            twoStepAvgF1: twoStepTotalF1 / results.length,
            oneStepWins,
            twoStepWins,
            ties,
            details: results,
        }, null, 2));
        console.log(`\nResults written to ${flags.get('output')}`);
    }

    return 0;
}