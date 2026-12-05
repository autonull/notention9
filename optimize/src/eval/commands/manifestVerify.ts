/**
 * Eval Manifest Verify Command
 * Verify manifest integrity
 */

import type { Flags } from './sharedTypes.js';
import { verifyManifest } from '@notention/core/eval/caseManifest';

export async function runManifestVerify(
    _flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const result = verifyManifest();
    if (result.valid) {
        console.log('✅ Manifest verification passed');
        return 0;
    } else {
        console.error(`❌ Manifest verification failed: ${result.error}`);
        return 1;
    }
}