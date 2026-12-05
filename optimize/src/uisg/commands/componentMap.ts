/**
 * UISG Component Map Command
 * Generate or verify ui/src/strategies/componentMap.ts
 */

import { ROOT } from '../paths.js';
import { emitComponentMap, writeComponentMap } from '../componentMap.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

export async function runComponentMap(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    if (flags.has('check')) {
        const current = existsSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'))
            ? readFileSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'), 'utf8')
            : '';
        const expected = emitComponentMap();
        if (current !== expected) {
            console.error('componentMap.ts is out of date');
            return 1;
        }
        console.log('componentMap.ts is up to date');
        return 0;
    }
    writeComponentMap();
    console.log('Generated componentMap.ts');
    return 0;
}