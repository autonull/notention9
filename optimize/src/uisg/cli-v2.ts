#!/usr/bin/env node
/**
 * UISG CLI v2 - Command Registry Pattern
 * Dispatches to subcommand modules (following loop pattern)
 */

import { parseArgs } from './commands/types.js';

// Import subcommands
import { runValidate } from './commands/validate.js';
import { runInventory } from './commands/inventory.js';
import { runScan } from './commands/scan.js';
import { runSkeleton } from './commands/skeleton.js';

const USAGE = `Usage: pnpm uisg <command> [args]

Commands:
  validate [--graph <file>]                 Schema + reference + reachability checks
  inventory                                 Graph stats, journey links, seam coverage, variants
  scan [--out <file>]                       Scan codebase for surfaces, navigation, seams, journeys, strategies
  skeleton [--write] [--check] [--flows a,b] [--json]  Emit the generated skeleton preview + preview journeys

Options:
  --json                   Output as JSON
  --dry                    Dry run (no file writes)
  --graph <file>           Graph file to use (default: doc/uisg/graph.json)
  --help                   Show this help
`;

async function main(): Promise<number> {
    const rawArgs = process.argv.slice(2);

    if (rawArgs.includes('--help') || rawArgs.includes('-h')) {
        console.log(USAGE);
        return 0;
    }

    const { flags, positionals } = parseArgs(rawArgs);

    if (positionals.length === 0) {
        console.log(USAGE);
        return 0;
    }

    const [subcommand, ...rest] = positionals;
    const dry = flags.has('dry');
    const json = flags.has('json');

    try {
        switch (subcommand) {
            case 'validate': {
                return runValidate(flags, rest, dry, json);
            }
            case 'inventory': {
                return runInventory(flags, rest, dry, json);
            }
            case 'scan': {
                return runScan(flags, rest, dry, json);
            }
            case 'skeleton': {
                return runSkeleton(flags, rest, dry, json);
            }
            case 'help': {
                console.log(USAGE);
                return 0;
            }
            default:
                throw new Error(`Unknown subcommand: ${subcommand}. Use: validate, inventory, scan, skeleton, help`);
        }
    } catch (e) {
        console.error(`Error: ${e instanceof Error ? e.message : String(e)}`);
        return 1;
    }
}

const isMainModule = import.meta.url === `file://${process.argv[1]}`;

if (isMainModule) {
    main()
        .then(exitCode => {
            process.exitCode = exitCode;
        })
        .catch(e => {
            console.error(`Fatal: ${e instanceof Error ? e.message : String(e)}`);
            process.exitCode = 1;
        });
}