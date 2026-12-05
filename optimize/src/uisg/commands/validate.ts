/**
 * UISG Validate Command
 * Schema + reference + reachability checks
 */

import { ROOT } from '../paths.js';
import { loadGraph, saveGraph, type UisgGraph } from '../cliUtils.js';
import { buildComponentRegistry, validateAgainstRegistry } from '../registry.js';
import { validateGraph } from '../validate.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Flags } from './sharedTypes.js';

export async function runValidate(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
    const rawGraph = JSON.parse(readFileSync(file, 'utf8'));
    const result = validateGraph(rawGraph);
    
    for (const { severity, code, message, ref } of result.issues) {
        console.log(`${severity.toUpperCase().padEnd(7)} ${code.padEnd(18)} ${message}${ref ? ` [${ref}]` : ''}`);
    }
    
    const registryValidation = result.graph
        ? validateAgainstRegistry(result.graph, buildComponentRegistry())
        : { ok: true, errors: [] };
    
    for (const error of registryValidation.errors) {
        console.log(`ERROR   registry          ${error}`);
    }
    
    const ok = result.ok && registryValidation.ok;
    console.log(ok ? `OK ${file}` : `FAILED ${file}`);
    
    return ok ? 0 : 1;
}