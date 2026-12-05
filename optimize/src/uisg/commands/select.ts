/**
 * UISG Select Command
 * Check constraints, return selection + conflicts -> doc/uisg/selection.json
 */

import { ROOT } from '../paths.js';
import { selectFeature, type SelectionRequest, type SelectionResult } from '../select.js';
import type { Flags } from './sharedTypes.js';

export async function runSelect(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const feature = positionals[0];
    if (!feature) { console.error('select requires a feature query'); return 1; }
    const request: SelectionRequest = {
        feature,
        context: flags.get('context'),
        profile: flags.get('profile'),
        modality: flags.get('modality'),
        theme: flags.get('theme'),
        viewport: flags.get('viewport'),
        connectivity: flags.get('connectivity'),
        locale: flags.get('locale'),
        expertise: flags.get('expertise'),
    };
    const result: SelectionResult = selectFeature(request);
    console.log(`Selection for "${feature}":`);
    console.log(`  Selected: ${result.selected.join(', ') || 'none'}`);
    console.log(`  Satisfied: ${result.satisfied}`);
    console.log(`  Explanation: ${result.explanation}`);
    if (result.conflicts.length > 0) {
        console.log(`  Conflicts:`);
        for (const c of result.conflicts) {
            console.log(`    [${c.type}] ${c.message} (nodes: ${c.nodes.join(', ')})`);
        }
    }
    console.log(`Written to doc/uisg/selection.json`);
    return result.satisfied ? 0 : 1;
}