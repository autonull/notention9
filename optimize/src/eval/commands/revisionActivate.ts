/**
 * Eval Revision Activate Command
 * Activate a revision
 */

import type { Flags } from './sharedTypes.js';
import { getRevisionStore } from '@notention/core/telemetry/revisionStore';

export async function runRevisionActivate(
    _flags: Flags,
    positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const revisionStore = getRevisionStore();
    const id = positionals[0];
    const user = _flags.get('user') ?? 'system';
    
    if (!id) {
        console.error('❌ Revision ID is required');
        return 1;
    }
    
    const revision = await revisionStore.activate(id, user);
    
    if (revision) {
        console.log(`✅ Activated revision: ${revision.id}`);
        return 0;
    } else {
        console.error(`❌ Revision not found: ${id}`);
        return 1;
    }
}