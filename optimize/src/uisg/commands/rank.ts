/**
 * UISG Rank Command
 * Score nodes by (impact*confidence)/effort -> doc/uisg/priority.json
 */

import { ROOT } from '../paths.js';
import { rankItems, loadPriority } from '../rank.js';
import type { Flags } from './sharedTypes.js';

export async function runRank(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const profile = (flags.get('profile') as any) ?? 'default';
    const priority = rankItems(profile);
    console.log(`Ranked ${priority.items.length} items (profile: ${profile}):`);
    for (const item of priority.items.slice(0, 10)) {
        console.log(`  ${item.score.toFixed(2)} ${item.nodeId} (${item.type}) impact=${item.impact} conf=${item.confidence} effort=${item.effort} [${item.reasons.join(', ')}]`);
    }
    console.log(`Written to doc/uisg/priority.json`);
    return 0;
}