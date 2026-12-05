/**
 * UISG Findings Command
 * Findings repo
 */

import { ROOT } from '../paths.js';
import { loadFindings, markFindingFixed, verifyFinding } from '../records.js';
import { getEvidenceDirSync } from '@notention/core/constants/paths';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { join } from 'node:path';
import { existsSync, writeFileSync, readFileSync } from 'node:fs';

export async function runFindings(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const markFixed = flags.get('mark-fixed');
    const by = flags.get('by');
    const run = flags.get('run');
    const verify = flags.get('verify');
    if (markFixed) {
        if (!by || !run) { console.error('--mark-fixed requires --by and --run'); return 1; }
        const finding = markFindingFixed(markFixed, by, run);
        if (finding) console.log(`Marked ${markFixed} as fixed`);
        else console.error(`Finding ${markFixed} not found`);
        return finding ? 0 : 1;
    }
    if (verify) {
        if (!run) { console.error('--verify requires --run'); return 1; }
        const finding = verifyFinding(verify, run);
        if (finding) console.log(`Verified ${verify}`);
        else console.error(`Finding ${verify} not found`);
        return finding ? 0 : 1;
    }
    const findings = loadFindings();
    console.log(`Findings (${findings.length}):`);
    for (const f of findings) {
        console.log(`  [${f.severity}] ${f.id} ${f.issue} (${f.status})`);
    }
    return 0;
}