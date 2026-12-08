/**
 * UISG AI-Generate Command
 * AI-assisted variant generation
 */

import { ROOT } from '../paths.js';
import { aiGenerateVariant, aiGenerateAndCreate } from '../ai-generate.js';
import type { Flags } from './sharedTypes.js';
import type { TemplateTarget } from '../templates/render.js';

export async function runAiGenerate(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const surfaceId = positionals[0];
    const variantId = positionals[1];
    const prompt = flags.get('prompt');
    if (!surfaceId || !variantId || !prompt) {
        console.error('ai-generate requires <surfaceId> <variantId> --prompt <text>');
        return 1;
    }
    const options = {
        surfaceId,
        prompt,
        variantId,
        contextId: flags.get('context'),
        fromVariant: flags.get('from'),
        target: flags.get('target') as TemplateTarget | undefined,
        maxCandidates: flags.has('max-candidates') ? Number(flags.get('max-candidates')) : undefined,
    };
    if (flags.has('create')) {
        const { variantId: createdId, result } = await aiGenerateAndCreate(options);
        console.log(`Created variant: ${createdId}`);
        console.log(`Confidence: ${result.selected?.confidence ?? 0}`);
        console.log(`Reasoning: ${result.selected?.reasoning ?? ''}`);
        for (const check of result.selected?.staticChecks ?? []) {
            console.log(`  ${check.check}: ${check.passed ? 'PASS' : 'FAIL'} ${check.errors.join(', ')}`);
        }
        return result.selected?.staticChecks.every(c => c.passed) ? 0 : 1;
    } else {
        const result = await aiGenerateVariant(options);
        console.log(`Generated ${result.candidates.length} candidates for ${surfaceId}`);
        for (let i = 0; i < result.candidates.length; i++) {
            const c = result.candidates[i]!;
            console.log(`\n[${i + 1}]! confidence=${c.confidence.toFixed(2)}`);
            console.log(`    template: ${c.variant.template ?? 'inherit'}`);
            console.log(`    description: ${c.variant.description}`);
            console.log(`    reasoning: ${c.reasoning}`);
            for (const check of c.staticChecks) {
                console.log(`    ${check.check}: ${check.passed ? 'PASS' : 'FAIL'} ${check.errors.join(', ')}`);
            }
        }
        if (result.selected) {
            console.log(`\nSelected: ${result.selected.variant.description} (confidence=${result.selected.confidence.toFixed(2)})`);
        }
        return 0;
    }
}