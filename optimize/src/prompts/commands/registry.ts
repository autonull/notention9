/**
 * Prompts Command Registry
 * Central registry for all Prompts subcommands
 */

import type { CommandDefinition } from './sharedTypes.js';
import { runEval } from './eval.js';
import { runList } from './list.js';
import { runAblation } from './ablation.js';
import { runCompare } from './compare.js';
import { runMatrix } from './matrix.js';

export const COMMANDS: CommandDefinition[] = [
    {
        name: 'eval',
        description: 'Evaluate prompt(s) against golden set',
        usage: '[--prompt <id@version>] [--quality] [--quality-limit <n>] [--few-shot <n>] [--provider <name>] [--model-path <path>] [--server-url <url>] [--model-name <name>] [--context-size <n>] [--gpu-layers <n>] [--dispose-between-cases]',
        run: runEval,
    },
    {
        name: 'list',
        description: 'List registered prompts',
        run: runList,
    },
    {
        name: 'ablation',
        description: 'Run E13 prompt ablation study across all variants',
        usage: '[--quality] [--repetitions <n>] [--output <file>] [--provider <name>] [--model-path <path>] [--server-url <url>] [--model-name <name>] [--context-size <n>] [--gpu-layers <n>] [--dispose-between-cases]',
        run: runAblation,
    },
    {
        name: 'compare',
        description: 'Compare 1-step vs 2-step extraction pipelines',
        usage: '[--model <path>] [--limit <n>] [--few-shot <n>] [--output <file>] [--context-size <n>] [--gpu-layers <n>] [--dispose-between-cases]',
        run: runCompare,
    },
    {
        name: 'matrix',
        description: 'Run model matrix evaluation across multiple GGUF models',
        usage: '[--models <paths>] [--quality-limit <n>] [--few-shot <n>] [--output <file>]',
        run: runMatrix,
    },
];

export function getCommand(name: string): CommandDefinition | undefined {
    return COMMANDS.find(c => c.name === name);
}

export function listCommands(): CommandDefinition[] {
    return COMMANDS;
}