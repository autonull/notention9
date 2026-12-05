/**
 * UISG Diff Command
 * Semantic diff of two graphs (files, 'current', or 'hash:<id>')
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { diffGraphsCommand, printDiff } from '../diff.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';

export async function runDiff(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const [baseline, variant] = positionals;
    if (!baseline || !variant) { console.error('diff requires baseline and variant'); return 1; }
    const result = diffGraphsCommand({ baseline, variant, semanticOnly: flags.has('semantic') });
    printDiff(result);
    return result.semanticChanges.length > 0 ? 1 : 0;
}