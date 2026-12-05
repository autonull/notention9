/**
 * Eval Manifest Generate Command
 * Generate case manifest from case files
 */

import type { Flags } from './sharedTypes.js';
import { generateManifest, writeManifest } from '@notention/core/eval/caseManifest';

export async function runManifestGenerate(
    _flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const manifest = generateManifest();
    writeManifest(manifest);
    console.log(`✅ Manifest generated: ${manifest.hash}`);
    console.log(`   Intent: ${manifest.counts.intent.search} search, ${manifest.counts.intent.validation} validation, ${manifest.counts.intent.holdout} holdout`);
    console.log(`   Quality: ${manifest.counts.quality.extraction} extraction, ${manifest.counts.quality.match} match`);
    return 0;
}