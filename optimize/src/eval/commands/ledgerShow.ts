/**
 * Eval Ledger Show Command
 * Show ledger events for a run
 */

import type { Flags } from './sharedTypes.js';
import { getRunEvents } from '@notention/core/telemetry/ledger';

export async function runLedgerShow(
    _flags: Flags,
    positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const runId = positionals[0];
    if (!runId) {
        console.error('❌ Run ID is required');
        return 1;
    }
    
    const events = getRunEvents(runId);
    console.log(JSON.stringify(events, null, 2));
    return 0;
}