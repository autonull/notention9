#!/usr/bin/env node
/**
 * UISG CLI v2 - Uses command registry pattern
 * Gradually replacing the monolithic cli.ts
 */

import { getCommand, listCommands } from './commands/registry.js';
import '../journeys.js'; // Register journeys
import type { Flags } from './commands/sharedTypes.js';
import { parseArgs } from './commands/sharedTypes.js';
import { ROOT } from './paths.js';

const USAGE = `Usage: pnpm uisg <command> [args]

Commands:
${listCommands().map(c => `  ${c.name.padEnd(18)} ${c.description}${c.usage ? ` ${c.usage}` : ''}`).join('\n')}

Default graph: doc/uisg/graph.json`;

async function main(): Promise<number> {
    const argv = process.argv.slice(2);
    // Handle --help as a flag, not a command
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