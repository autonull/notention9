/**
 * Eval Revision Consent Command
 * Grant/deny consent for a revision
 */

import type { Flags } from './sharedTypes.js';
import { getRevisionStore } from '@notention/core/telemetry/revisionStore';

export async function runRevisionConsent(
    flags: Flags,
    positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const revisionStore = getRevisionStore();
    
    const id = positionals[0];
    const action = positionals[1];
    const user = flags.get('user') ?? 'system';
    
    if (!id || !action) {
        console.error('❌ Revision ID and action (grant|deny) are required');
        return 1;
    }
    
    if (action === 'grant') {
        const revision = await revisionStore.grantConsent(id, user);
        if (revision) {
            console.log(`✅ Consent granted for: ${revision.id}`);
            return 0;
        } else {
            console.error(`❌ Revision not found: ${id}`);
            return 1;
        }
    } else if (action === 'deny') {
        const revision = await revisionStore.denyConsent(id, user, flags.get('reason') ?? 'No reason provided');
        if (revision) {
            console.log(`❌ Consent denied for: ${revision.id}`);
            return 0;
        } else {
            console.error(`❌ Revision not found: ${id}`);
            return 1;
        }
    } else {
        console.error(`❌ Invalid action: ${action}. Use 'grant' or 'deny'`);
        return 1;
    }
}