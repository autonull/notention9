/**
 * UISG To-Journey Command
 * Compile flow to journey spec
 */

import { ROOT } from '../paths.js';
import { compileFlow, emitTest } from '../commandHelpers.js';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Flags } from './sharedTypes.js';

export async function runToJourney(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const flowId = positionals[0];
    if (!flowId) {
        console.error('to-journey requires a flowId');
        return 1;
    }
    
    const spec = compileFlow(flowId, flags);
    
    if (flags.has('emit-test')) {
        const testFile = emitTest(spec, flags);
        if (!dry) console.log(`Emitted ${testFile}`);
    }
    
    const jsonOutput = JSON.stringify(spec, null, 2);
    const out = flags.get('out');
    
    if (out) {
        writeFileSync(resolve(ROOT, out), jsonOutput + '\n');
        console.log(`Wrote ${out} (${spec.steps.length} steps, ${spec.status})`);
    } else {
        console.log(jsonOutput);
    }
    
    return 0;
}