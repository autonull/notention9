#!/usr/bin/env node
/**
 * Prompts CLI v2 - Uses command registry pattern
 * Gradually replacing the monolithic cli.ts
 */

import { COMMANDS, getCommand, listCommands } from './commands/registry.js';
import type { Flags } from './commands/sharedTypes.js';
import { parseArgs } from './commands/sharedTypes.js';

const USAGE = `Usage: pnpm prompts:eval <command> [args]

Commands:
${listCommands().map(c => `  ${c.name.padEnd(18)} ${c.description}${c.usage ? ` ${c.usage}` : ''}`).join('\n')}

Providers: deterministic | registry | webllm | llamacpp | llama-cpp-embedded | llama-cpp-server`;

async function main(): Promise<number> {
    const argv = process.argv.slice(2);
    const hasHelpFlag = argv.includes('--help') || argv.includes('-h');
    const filtered = argv.filter(arg => !arg.startsWith('--') || arg === '--');
    const [command, ...rest] = filtered;
    const { flags, positionals } = parseArgs(rest);
    const dry = flags.has('dry');
    const json = flags.has('json');

    if (!command || hasHelpFlag || flags.has('help')) { 
        console.log(USAGE); 
        return hasHelpFlag || flags.has('help') ? 0 : (command ? 0 : 1); 
    }

    const cmd = getCommand(command);
    if (!cmd) {
        console.error(`Unknown command: ${command}`);
        console.log(USAGE);
        return 1;
    }

    try {
        return await cmd.run(flags, positionals, dry, json);
    } catch (e) {
        console.error(`Error: ${e instanceof Error ? e.message : String(e)}`);
        return 1;
    }
}

main()
    .then(exitCode => { process.exitCode = exitCode; })
    .catch(e => {
    console.error(`Fatal: ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
});