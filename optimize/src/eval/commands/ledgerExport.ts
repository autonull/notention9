/**
 * Eval Ledger Export Command
 * Export run events as JSON
 */

import type { Flags } from './sharedTypes.js';
import { exportRun } from '@notention/core/telemetry/ledger';
import { writeFileSync } from 'node:fs';

export async function runLedgerExport(
    flags: Flags,
    positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const runId = positionals[0];
    if (!runId) {
        console.error('❌ Run ID is required');
        return 1;
    }
    
    const json = exportRun(runId);
    if (flags.has('output')) {
        writeFileSync(flags.get('output')!, json);
        console.log(`✅ Exported to ${flags.get('output')}`);
    } else {
        console.log(json);
    }
    return 0;
}