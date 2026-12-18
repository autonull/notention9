/**
 * Prompts Eval Command
 * Evaluate prompt(s) against golden set
 */

import type { Flags } from './sharedTypes.js';
import { loadGoldenCases, loadQualityCases, toFewShotBank, createProviderFromOptions, cleanupProviders, printResults, type Provider } from './helpers.js';

export async function runEval(
    flags: Flags,
    positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    console.log('🔬 Notention Prompt Evaluation');
    console.log('===============================');

    const goldenCases = await loadGoldenCases();
    console.log(`Loaded ${goldenCases.length} golden cases`);

    let qualityCases: Awaited<ReturnType<typeof loadQualityCases>> = [];
    if (flags.has('quality')) {
        qualityCases = await loadQualityCases();
        if (flags.has('qualityLimit')) {
            qualityCases = qualityCases.slice(0, Number(flags.get('qualityLimit')));
        }
        console.log(`Loaded ${qualityCases.length} quality cases`);
    }

    const fewShotBank = qualityCases.length > 0 ? toFewShotBank(qualityCases) : undefined;
    let providers: Provider[] = [];

    if (flags.has('prompt')) {
        providers.push(await createProviderFromOptions(flags, fewShotBank, Number(flags.get('fewShot') ?? 3)));
    } else {
        const prompts = await getAllPrompts();
        if (prompts.length === 0) {
            console.log('No prompts registered. Using deterministic provider.');
            providers.push(await createProviderFromOptions(flags, fewShotBank, Number(flags.get('fewShot') ?? 3)));
        } else {
            for (const prompt of prompts) {
                if (flags.get('provider') === 'registry' || flags.get('provider') === 'webllm') {
                    providers.push(await createProviderFromOptions({ ...Object.fromEntries(flags), prompt: `${prompt.id}@${prompt.version}` }, fewShotBank, Number(flags.get('fewShot') ?? 3)));
                } else {
                    providers.push(await createProviderFromOptions(flags, fewShotBank, Number(flags.get('fewShot') ?? 3)));
                }
            }
        }
    }

    let overallPassed = 0;
    let overallTotal = 0;
    let hasFailures = false;

    for (const provider of providers) {
        // Golden gate runs WITHOUT few-shot (deterministic)
        const goldenProvider = provider instanceof LlamaCppProvider || provider instanceof NewLlamaCppProvider
            ? await createProviderFromOptions({ ...Object.fromEntries(flags), fewShot: '0' }, undefined, 0)
            : provider;
        const results = await evaluateGoldenSet(goldenCases, goldenProvider, DEFAULT_ONTOLOGY);
        const summary = printResults(`Golden Set — ${provider.name}`, results);
        overallPassed += summary.passed;
        overallTotal += summary.total;
        if (summary.errors.length > 0) hasFailures = true;

        if (qualityCases.length > 0) {
            const fewShotCount = Number(flags.get('fewShot') ?? 3);
            const qualityProvider = fewShotBank && fewShotCount > 0 && (provider instanceof LlamaCppProvider || provider instanceof NewLlamaCppProvider)
                ? await createProviderFromOptions({ ...Object.fromEntries(flags), fewShot: String(fewShotCount) }, fewShotBank, fewShotCount)
                : provider;
            const qResults = await evaluateGoldenSet(qualityCases, qualityProvider, DEFAULT_ONTOLOGY);
            const qSummary = printResults(`Quality Cases — ${provider.name}`, qResults);
            overallPassed += qSummary.passed;
            overallTotal += qSummary.total;
            if (qSummary.errors.length > 0) hasFailures = true;
        }
    }

    console.log('\n' + '='.repeat(40));
    console.log(`Overall: ${overallPassed}/${overallTotal} (${((overallPassed / overallTotal) * 100).toFixed(1)}%)`);

    await cleanupProviders();

    if (hasFailures) {
        console.log('❌ Evaluation failed — regressions detected');
        return 1;
    } else {
        console.log('✅ All evaluations passed');
        return 0;
    }
}

// Need to import these for the type references above
import { evaluateGoldenSet, type GoldenCase } from '../evaluate.js';
import { getAllPrompts, DEFAULT_ONTOLOGY } from '@notention/core';
import { LlamaCppProvider, NewLlamaCppProvider } from './helpers.js';