/**
 * Prompts List Command
 * List registered prompts
 */

import type { Flags } from './sharedTypes.js';
import { getAllPrompts } from '@notention/core';

export async function runList(
    _flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const prompts = getAllPrompts();
    if (prompts.length === 0) {
        console.log('No prompts registered');
        return 0;
    }
    console.log('Registered Prompts:');
    console.log('===================');
    for (const prompt of prompts) {
        console.log(`  ${prompt.id}@${prompt.version}`);
        console.log(`    Template: ${prompt.template.slice(0, 80)}...`);
    }
    return 0;
}