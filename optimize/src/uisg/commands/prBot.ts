/**
 * UISG PR Bot Command
 * Post UISG status comment on PR
 */

import { ROOT } from '../paths.js';
import type { Flags } from './sharedTypes.js';
import { spawnSync } from 'node:child_process';

export async function runPrBot(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const repo = flags.get('repo');
    const pr = flags.get('pr');
    const token = flags.get('token');
    const matrix = flags.get('matrix');
    const visual = flags.get('visual');

    if (!repo || !pr || !token) {
        console.error('pr-bot requires --repo, --pr, and --token');
        return 1;
    }

    const result = spawnSync('tsx', ['scripts/pr-bot.ts', '--repo', repo, '--pr', pr, '--token', token,
        ...(matrix ? ['--matrix', matrix] : []),
        ...(visual ? ['--visual', visual] : []),
    ], { cwd: ROOT, stdio: 'inherit', encoding: 'utf8' });

    return result.status ?? 1;
}