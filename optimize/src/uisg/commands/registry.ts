/**
 * UISG Command Registry
 * Central registry for all UISG subcommands
 */

import type { CommandDefinition } from './sharedTypes.js';
import { runValidate } from './validate.js';
import { runInventory } from './inventory.js';
import { runScan } from './scan.js';
import { runSkeleton } from './skeleton.js';
import { runQuery } from './query.js';
import { runAnalyze } from './analyze.js';
import { runToJourney } from './toJourney.js';
import { runSimulate } from './simulate.js';
import { runReducer } from './reducer.js';

export const COMMANDS: CommandDefinition[] = [
    {
        name: 'validate',
        description: 'Schema + reference + reachability checks',
        usage: '[--graph <file>]',
        run: runValidate,
    },
    {
        name: 'inventory',
        description: 'Graph stats, journey links, seam coverage, variants',
        run: runInventory,
    },
    {
        name: 'scan',
        description: 'Scan codebase for surfaces, navigation, seams, journeys, strategies',
        usage: '[--out <file>]',
        run: runScan,
    },
    {
        name: 'skeleton',
        description: 'Emit the generated skeleton preview + preview journeys',
        usage: '[--write] [--check] [--json] [--flows <ids>]',
        run: runSkeleton,
    },
    {
        name: 'query',
        description: 'Query graph nodes by type, status, text, seam, journey, source',
        usage: '[--type t] [--status s] [--text q] [--seam s] [--journey id] [--source path] [--graph <file>]',
        run: runQuery,
    },
    {
        name: 'analyze',
        description: 'Actionable findings (issue/evidence/impact/change)',
        usage: '[--graph <file>] [--strict]',
        run: runAnalyze,
    },
    {
        name: 'to-journey',
        description: 'Compile flow to journey spec',
        usage: '<flowId> [--seed <file>] [--out <file>] [--conditions a,b] [--ready] [--emit-test [--force]]',
        run: runToJourney,
    },
    {
        name: 'simulate',
        description: 'Walk the graph; report guards, effects, and blocked branches',
        usage: '<flowId> [--conditions a,b] [--json] [--graph <file>]',
        run: runSimulate,
    },
    {
        name: 'reducer',
        description: 'Generate flow reducer from graph',
        usage: '<flowId> [--out <file>] [--json] [--graph <file>]',
        run: runReducer,
    },
];

export function getCommand(name: string): CommandDefinition | undefined {
    return COMMANDS.find(c => c.name === name);
}

export function listCommands(): CommandDefinition[] {
    return COMMANDS;
}