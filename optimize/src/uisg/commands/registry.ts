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
import { runGenerate } from './generate.js';
import { runRun } from './run.js';
import { runMatrixCmd } from './matrix.js';
import { runDecide } from './decide.js';
import { runAutoPromote } from './autoPromote.js';
import { runAutoDemote } from './autoDemote.js';
import { runBaselines } from './baselines.js';
import { runVisualDiff } from './visualDiff.js';
import { runPrBot } from './prBot.js';
import { runCompare } from './compare.js';
import { runSync } from './sync.js';
import { runMetrics } from './metrics.js';
import { runRank } from './rank.js';
import { runSelect } from './select.js';
import { runContexts } from './contexts.js';
import { runThemes } from './themes.js';
import { runAdopt } from './adopt.js';
import { runAiGenerate } from './aiGenerate.js';
import { runPredict } from './predict.js';
import { runVariants } from './variants.js';
import { runCanonicalize } from './canonicalize.js';
import { runRegressions } from './regressions.js';
import { runCheck } from './check.js';
import { runDiff } from './diff.js';
import { runFindings } from './findings.js';
import { runRuns } from './runs.js';
import { runTypes } from './types.js';
import { runSeamProps } from './seamProps.js';
import { runComponentMap } from './componentMap.js';
import { runOptimize } from './optimize.js';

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
        name: 'run',
        description: 'Compile, emit journey test if missing, run it',
        usage: '<flowId> [same flags as to-journey]',
        run: runRun,
    },
    {
        name: 'skeleton',
        description: 'Emit the generated skeleton preview + preview journeys',
        usage: '[--write] [--check] [--json] [--flows <ids>]',
        run: runSkeleton,
    },
    {
        name: 'generate',
        description: 'Generate surface component + test + props schema (target required)',
        usage: '--target=<react|html|json> [--surface <id>] [--all] [--dry-run] [--changed]',
        run: runGenerate,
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
    {
        name: 'matrix',
        description: 'Run journeys across contexts x themes x viewports x variants; write matrix report',
        usage: '[--journeys a,b|all] [--contexts c|all] [--themes t|all] [--viewports v|all] [--variants v|all] [--profiles hand-built,generated] [--parallelism N] [--plan] [--no-build] [--max-cells N] [--allow-large] [--shard i/N] [--skip-cached] [--affected] [--no-playwright] [--quick]',
        run: runMatrixCmd,
    },
    {
        name: 'decide',
        description: 'Evaluate variants against policy; no human evidence stays candidate',
        usage: '--matrix <file> [--baseline <file>] [--policy <file>] [--evidence <file>]',
        run: runDecide,
    },
    {
        name: 'auto-promote',
        description: 'Promote PASS variants that carry human evidence',
        usage: '[--decision <runId>]',
        run: runAutoPromote,
    },
    {
        name: 'auto-demote',
        description: 'Demote promoted variants that no longer pass decision criteria (drift detection)',
        usage: '[--decision <runId>] [--dry-run]',
        run: runAutoDemote,
    },
    {
        name: 'baselines',
        description: 'Manage per-journey baselines (doc/uisg/baselines/)',
        usage: '<list|show|update> [journey] [variant] [--matrix <runId>]',
        run: runBaselines,
    },
    {
        name: 'visual-diff',
        description: 'Visual regression test with pixelmatch',
        usage: '--baseline=<runId> --compare=<runId> [--contexts c|all] [--themes t|all] [--threshold=0.99] [--update-baselines]',
        run: runVisualDiff,
    },
    {
        name: 'pr-bot',
        description: 'Post UISG status comment on PR',
        usage: '--repo=owner/repo --pr=N --token=xxx [--matrix <runId>] [--visual <runId>]',
        run: runPrBot,
    },
    {
        name: 'compare',
        description: 'Diff two evidence bundles (run dirs or bundle.json files)',
        usage: '<bundleA> <bundleB>',
        run: runCompare,
    },
    {
        name: 'sync',
        description: 'Compare graph with code; propose repairs (dry-run by default)',
        usage: '[--graph <file>] [--apply]',
        run: runSync,
    },
    {
        name: 'metrics',
        description: 'Ingest friction, latency, probe, eval, drift -> doc/uisg/metrics.json',
        usage: '[--days N]',
        run: runMetrics,
    },
    {
        name: 'rank',
        description: 'Score nodes by (impact*confidence)/effort -> doc/uisg/priority.json',
        usage: '[--profile <name>]',
        run: runRank,
    },
    {
        name: 'select',
        description: 'Check constraints, return selection + conflicts -> doc/uisg/selection.json',
        usage: '<feature> [--context <id>] [--modality <m>] [--theme <t>] [--viewport <v>] [--profile <p>]',
        run: runSelect,
    },
    {
        name: 'contexts',
        description: 'Manage context profiles (doc/uisg/contexts.json)',
        usage: '[--list]',
        run: runContexts,
    },
    {
        name: 'themes',
        description: 'Manage token themes (doc/uisg/themes.json)',
        usage: '<list|show|generate|check> [id]',
        run: runThemes,
    },
    {
        name: 'variants',
        description: 'Variant registry CRUD (doc/uisg/variants.json)',
        usage: '<list|create|promote|archive|rollback|diff|export> [surfaceId] [variantId] [otherId] [--patch] [--from] [--evidence <file>] [--metrics] [--format md|json]',
        run: runVariants,
    },
    {
        name: 'adopt',
        description: 'Compare bundles, update lifecycle, record decision',
        usage: '<flowId> --baseline <runId> --variant <runId> --hypothesis <text> --metric <name> --actor <name> [--expected <text>]',
        run: runAdopt,
    },
    {
        name: 'ai-generate',
        description: 'AI-assisted variant generation',
        usage: '<surfaceId> <variantId> --prompt <text> [--context <id>] [--from <variant>] [--target <t>] [--create]',
        run: runAiGenerate,
    },
    {
        name: 'predict',
        description: 'Predictive quality model',
        usage: '<train|predict|rank|filter> [--journey <id>] [--variant <id>] [--theme <id>] [--viewport <id>] [--context <id>] [--max-task-time <ms>] [--max-bundle <kb>] [--min-f1 <val>]',
        run: runPredict,
    },
    {
        name: 'canonicalize',
        description: 'Canonicalize graph; verify round-trip',
        usage: '[--graph <file>] [--check-roundtrip] [--out <file>]',
        run: runCanonicalize,
    },
    {
        name: 'regressions',
        description: 'Apply seeded regressions; every expected finding must fire',
        usage: '[--graph <file>]',
        run: runRegressions,
    },
    {
        name: 'check',
        description: 'Gate: validate, analyze --strict, sync, regressions, round-trip, types, schemas; --compile runs tsc --noEmit',
        usage: '[--graph <file>] [--compile]',
        run: runCheck,
    },
    {
        name: 'diff',
        description: 'Semantic diff of two graphs (files, current, or hash:<id>)',
        usage: '<baseline> <variant> [--semantic]',
        run: runDiff,
    },
    {
        name: 'findings',
        description: 'Findings repo',
        usage: '[--mark-fixed <id> --by <name> --run <runId>] [--verify <id> --run <runId>]',
        run: runFindings,
    },
    {
        name: 'runs',
        description: 'Show recent run records; resolve bundle paths in place',
        usage: '[--repair]',
        run: runRuns,
    },
    {
        name: 'types',
        description: 'Generate seamProps.ts and componentMap.ts (or verify they match)',
        usage: '[--check]',
        run: runTypes,
    },
    {
        name: 'seam-props',
        description: 'Generate or verify ui/src/strategies/seamProps.ts',
        usage: '[--check]',
        run: runSeamProps,
    },
    {
        name: 'component-map',
        description: 'Generate or verify ui/src/strategies/componentMap.ts',
        usage: '[--check]',
        run: runComponentMap,
    },
    {
        name: 'optimize',
        description: 'Run full pipeline: types, scan, generate, check',
        usage: '[--changed] [--dry-run] [--json] [--context <id>]',
        run: runOptimize,
    },
];

export function getCommand(name: string): CommandDefinition | undefined {
    return COMMANDS.find(c => c.name === name);
}

export function listCommands(): CommandDefinition[] {
    return COMMANDS;
}