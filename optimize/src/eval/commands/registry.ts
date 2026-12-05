/**
 * Eval Command Registry
 * Central registry for all Eval subcommands
 */

import type { CommandDefinition } from './sharedTypes.js';
import { runManifestGenerate } from './manifestGenerate.js';
import { runManifestVerify } from './manifestVerify.js';
import { runQuality } from './quality.js';
import { runRun } from './run.js';
import { runLedgerShow } from './ledgerShow.js';
import { runLedgerExport } from './ledgerExport.js';
import { runRevisionCreate } from './revisionCreate.js';
import { runRevisionList } from './revisionList.js';
import { runRevisionActivate } from './revisionActivate.js';
import { runRevisionConsent } from './revisionConsent.js';

export const COMMANDS: CommandDefinition[] = [
    {
        name: 'manifest:generate',
        description: 'Generate case manifest from case files',
        run: runManifestGenerate,
    },
    {
        name: 'manifest:verify',
        description: 'Verify manifest integrity',
        run: runManifestVerify,
    },
    {
        name: 'quality',
        description: 'Run quality evaluation suite',
        usage: '[--family <family>] [--repetitions <n>] [--output <dir>]',
        run: runQuality,
    },
    {
        name: 'run',
        description: 'Run full evaluation (quality + intent)',
        usage: '--revision <id> [--baseline <id>] [--repetitions <n>] [--output <dir>]',
        run: runRun,
    },
    {
        name: 'ledger:show',
        description: 'Show ledger events for a run',
        usage: '<runId>',
        run: runLedgerShow,
    },
    {
        name: 'ledger:export',
        description: 'Export run events as JSON',
        usage: '<runId> [--output <file>]',
        run: runLedgerExport,
    },
    {
        name: 'revision:create',
        description: 'Create a new revision',
        usage: '[--seam <role>] [--author <type>] [--model <id>] [--params <json>] [--tags <tags>]',
        run: runRevisionCreate,
    },
    {
        name: 'revision:list',
        description: 'List revisions',
        usage: '[--seam <role>] [--status <status>] [--limit <n>]',
        run: runRevisionList,
    },
    {
        name: 'revision:activate',
        description: 'Activate a revision',
        usage: '<id> [--user <id>]',
        run: runRevisionActivate,
    },
    {
        name: 'revision:consent',
        description: 'Grant/deny consent for a revision',
        usage: '<id> <grant|deny> [--user <id>] [--reason <text>]',
        run: runRevisionConsent,
    },
];

export function getCommand(name: string): CommandDefinition | undefined {
    return COMMANDS.find(c => c.name === name);
}

export function listCommands(): CommandDefinition[] {
    return COMMANDS;
}