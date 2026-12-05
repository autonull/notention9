/**
 * UISG Seam Props Command
 * Generate or verify ui/src/strategies/seamProps.ts
 */

import { ROOT } from '../paths.js';
import { emitSeamProps, writeSeamProps } from '../seamProps.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

export async function runSeamProps(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    if (flags.has('check')) {
        const current = existsSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'))
            ? readFileSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'), 'utf8')
            : '';
        const expected = emitSeamProps();
        if (current !== expected) {
            console.error('seamProps.ts is out of date');
            return 1;
        }
        console.log('seamProps.ts is up to date');
        return 0;
    }
    writeSeamProps();
    console.log('Generated seamProps.ts');
    return 0;
}