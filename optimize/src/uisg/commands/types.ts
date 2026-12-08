/**
 * UISG Types Command
 * Generate seamProps.ts and componentMap.ts (or verify they match)
 */

import { ROOT } from '../paths.js';
import { emitSeamProps, writeSeamProps } from '../seamProps.js';
import { emitComponentMap, writeComponentMap } from '../componentMap.js';
import { emitSelectionData, writeSelectionData } from '../selectionData.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

export async function runTypes(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    if (flags.has('check')) {
        const currentSeamProps = existsSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'))
            ? readFileSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'), 'utf8')
            : '';
        const currentComponentMap = existsSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'))
            ? readFileSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'), 'utf8')
            : '';
        const currentSelectionData = existsSync(resolve(ROOT, 'ui/src/strategies/selectionData.ts'))
            ? readFileSync(resolve(ROOT, 'ui/src/strategies/selectionData.ts'), 'utf8')
            : '';
        const expectedSeamProps = emitSeamProps();
        const expectedComponentMap = emitComponentMap();
        const expectedSelectionData = emitSelectionData();
        let failed = false;
        if (currentSeamProps !== expectedSeamProps) {
            console.error('seamProps.ts is out of date');
            failed = true;
        }
        if (currentComponentMap !== expectedComponentMap) {
            console.error('componentMap.ts is out of date');
            failed = true;
        }
        if (currentSelectionData !== expectedSelectionData) {
            console.error('selectionData.ts is out of date');
            failed = true;
        }
        if (failed) {
            console.log('Run "pnpm uisg types" to regenerate');
            return 1;
        }
        console.log('seamProps.ts, componentMap.ts and selectionData.ts are up to date');
        return 0;
    }
    writeSeamProps();
    writeComponentMap();
    writeSelectionData();
    console.log('Generated seamProps.ts, componentMap.ts and selectionData.ts');
    return 0;
}