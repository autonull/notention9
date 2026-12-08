/**
 * Eval Revision Create Command
 * Create a new revision
 */

import type { Flags } from './sharedTypes.js';
import { getRevisionStore } from '@notention/core/telemetry/revisionStore';

export async function runRevisionCreate(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const revisionStore = getRevisionStore();
    
    const strategy = {
        id: `strat_${Date.now()}`,
        seamId: flags.get('seam') ?? 'capture',
        version: '1.0.0',
        params: JSON.parse(flags.get('params') ?? '{}'),
    };
    
    const model = flags.get('model');
    const tags = flags.get('tags')?.split(',').map((t: string) => t.trim());
    const revision = await revisionStore.create({
        seamRole: flags.get('seam') ?? 'capture',
        strategy,
        author: (flags.get('author') ?? 'human') as 'human' | 'model',
        ...(model !== undefined ? { model } : {}),
        ...(tags !== undefined ? { tags } : {}),
    });
    
    console.log(`✅ Created revision: ${revision.id}`);
    console.log(`   Seam: ${revision.seamRole}`);
    console.log(`   Author: ${revision.author}`);
    console.log(`   Status: ${revision.status}`);
    return 0;
}