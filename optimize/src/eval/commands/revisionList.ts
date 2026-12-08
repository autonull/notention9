/**
 * Eval Revision List Command
 * List revisions
 */

import type { Flags } from './sharedTypes.js';
import { getRevisionStore } from '@notention/core/telemetry/revisionStore';

export async function runRevisionList(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const revisionStore = getRevisionStore();
    
    const seamRole = flags.get('seam');
    const revisions = await revisionStore.search({
        ...(seamRole !== undefined ? { seamRole } : {}),
        status: flags.get('status') as any,
        limit: parseInt(flags.get('limit') ?? '20', 10),
    });
    
    console.log(`Revisions (${revisions.length}):`);
    for (const r of revisions) {
        console.log(`  ${r.id} | ${r.seamRole} | ${r.status} | ${r.author} | ${r.createdAt}`);
    }
    return 0;
}