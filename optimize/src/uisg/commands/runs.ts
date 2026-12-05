/**
 * UISG Runs Command
 * Show recent run records; resolve bundle paths in place
 */

import { ROOT } from '../paths.js';
import { loadRuns } from '../records.js';
import { getEvidenceDirSync } from '@notention/core/constants/paths';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { join } from 'node:path';
import { existsSync, writeFileSync, readFileSync } from 'node:fs';

export async function runRuns(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const runs = loadRuns();
    if (flags.has('repair')) {
        const evidenceDir = getEvidenceDirSync();
        let repaired = 0;
        const resolved = [];
        const unresolved = [];
        for (const run of runs) {
            if (existsSync(resolve(ROOT, run.bundlePath))) { resolved.push(run); continue; }
            const candidate = join(evidenceDir, run.runId, 'bundle.json');
            if (existsSync(candidate)) {
                repaired += 1;
                resolved.push({ ...run, bundlePath: candidate });
            } else {
                unresolved.push(run);
            }
        }
        const unresolvedFile = resolve(ROOT, 'doc/uisg/runs.unresolved.jsonl');
        const previous = existsSync(unresolvedFile)
            ? readFileSync(unresolvedFile, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line))
            : [];
        const quarantined = [...new Map([...previous, ...unresolved].map((run: { runId: string }) => [run.runId, run])).values()];
        writeFileSync(resolve(ROOT, 'doc/uisg/runs.jsonl'), resolved.map(run => JSON.stringify(run)).join('\n') + '\n');
        writeFileSync(unresolvedFile, quarantined.map(run => JSON.stringify(run)).join('\n') + '\n');
        console.log(`Repaired ${repaired}/${runs.length} run bundle paths; quarantined ${unresolved.length}`);
    } else {
        for (const run of runs.slice(-20)) {
            console.log(`${run.runId} ${run.status.padEnd(7)} ${run.flowId} ${run.timestamp} ${run.bundlePath}`);
        }
    }
    return 0;
}