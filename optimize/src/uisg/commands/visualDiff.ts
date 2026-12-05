/**
 * UISG Visual Diff Command
 * Visual regression test with pixelmatch
 */

import { ROOT } from '../paths.js';
import type { Flags } from './sharedTypes.js';
import { spawnSync } from 'node:child_process';

export async function runVisualDiff(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const baseline = flags.get('baseline');
    const compare = flags.get('compare');
    const contexts = flags.get('contexts')?.split(',') ?? [];
    const themes = flags.get('themes')?.split(',') ?? [];
    const threshold = parseFloat(flags.get('threshold') ?? '0.99');
    const updateBaselines = flags.has('update-baselines');

    if (!baseline || !compare) {
        console.error('visual-diff requires --baseline and --compare');
        return 1;
    }

    console.log(`Visual diff: ${baseline} -> ${compare}`);
    console.log(`Contexts: ${contexts.length ? contexts.join(', ') : 'all'}`);
    console.log(`Themes: ${themes.length ? themes.join(', ') : 'all'}`);
    console.log(`Threshold: ${threshold}`);

    const result = spawnSync('tsx', ['scripts/visual-diff.ts', '--baseline', baseline, '--compare', compare,
        ...(contexts.length ? ['--contexts', contexts.join(',')] : []),
        ...(themes.length ? ['--themes', themes.join(',')] : []),
        '--threshold', String(threshold),
        ...(updateBaselines ? ['--update-baselines'] : []),
    ], { cwd: ROOT, stdio: 'inherit', encoding: 'utf8' });

    return result.status ?? 1;
}