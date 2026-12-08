#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getEvidenceDirSync } from '@notention/core/constants/paths';
import { SEAM_ROLES } from '@notention/core/constants/seams';
import { cpus } from 'node:os';
import '../journeys.js';
import { getAllJourneys, getJourney } from '../registry.js';
import { generateTestFile } from '../journeyFileGenerator.js';
import { createRunId, runOptimizeTest, runOptimizeTestAsync } from '../runner.js';
import type { EvidenceBundle } from '../evidence.js';
import type { JourneySpec } from '../journey.js';
import { collectFindings } from './analyze.js';
import { uiTestIds } from './cliUtils.js';
import { compareBundles } from './compare.js';
import { indexGraph, queryGraph } from './query.js';
import { flowToJourney } from './toJourney.js';
import { validateGraph } from './validate.js';
import { buildComponentRegistry, validateAgainstRegistry } from './registry.js';
import { emitManifest } from './manifest.js';
import { scanAll, scanSeams } from './scan.js';
import { syncGraphWithCode, syncReadmeCounts, validateGraphTruth, checkReadmeCounts } from './sync.js';
import { collectMetrics, loadMetrics } from './metrics.js';
import { rankItems, loadPriority } from './rank.js';
import { selectFeature, loadSelection } from './select.js';
import { ensureContextsFile, listProfiles, loadContexts } from './contexts.js';
import { adoptFlow } from './adopt.js';
import { canonicalize, graphHash, roundTripTest } from './canonicalize.js';
import { diffGraphsCommand, printDiff } from './diff.js';
import { appendRunRecord, loadRuns, loadFindings, markFindingFixed, verifyFinding } from './records.js';
import type { Baseline } from './decide.js';
import { loadRegressionCatalogue, runSeededRegressions } from './regressions.js';
import {
    buildSkeleton, emitSkeletonJourneyTest, skeletonJourneyFlows, skeletonJourneyId,
    skeletonOutputs, skeletonToJourney, type UisgSkeleton,
} from './skeleton.js';
import { simulateFlow } from './simulate.js';
import { flowToReducer, emitReducer } from './flowToReducer.js';
import { emitSeamProps, writeSeamProps } from './seamProps.js';
import { COMPOSITIONS, validateComposition } from './compose.js';
import { emitComponentMap, writeComponentMap } from './componentMap.js';
import { emitSelectionData, writeSelectionData } from './selectionData.js';
import { generateSurface, generateAllSurfaces, checkParity, checkAllParity, staleGeneratedSurfaces } from './codegen.js';
import { buildMatrixCells, runMatrix, writeMatrixReport, type MatrixConfig, type MatrixJourney } from './matrix.js';
import type { SurfaceVariantStatus, UisgGraph, UisgSurface } from './types.js';
import type { TemplateTarget } from './templates/render.js';
import { ROOT } from './paths.js';
const USAGE = `Usage: pnpm uisg <command> [args]

Commands:
  validate [--graph <file>]                 Schema + reference + reachability checks
  query [--type t] [--status s] [--text q] [--seam s] [--journey id] [--source path]
  analyze [--graph <file>] [--strict]       Actionable findings (issue/evidence/impact/change)
  to-journey <flowId> [--seed <file>] [--out <file>] [--conditions a,b] [--ready] [--emit-test [--force]]
  run <flowId> [same flags as to-journey]   Compile, emit the journey test if missing, run it
  skeleton [--write] [--check] [--json]      Emit the generated skeleton preview + preview journeys
  generate --target=<react|html|json> [--surface <id>] [--all] [--dry-run] [--changed]
                                            Generate surface component + test + props schema (target required)
  generate [--check] [--parity]             Verify generated React artifacts (no target)
  optimize [--changed] [--dry-run] [--json] [--context <id>]  Run full pipeline: types, scan, generate, check
  simulate <flowId> [--conditions a,b]        Walk the graph; report guards, effects, and blocked branches
  reducer <flowId> [--out <file>]           Generate flow reducer from graph
  matrix [--journeys a,b|all] [--contexts c|all] [--themes t|all] [--viewports v|all]
         [--variants v|all] [--profiles hand-built,generated] [--parallelism N] [--plan] [--no-build]
         [--max-cells N] [--allow-large] [--shard i/N] [--skip-cached] [--affected] [--no-playwright] [--quick]
                                            Run journeys across contexts x themes x viewports x variants; write matrix report
                                            --quick: minimal matrix (1 context, 1 theme, 1 viewport) for fast feedback
  decide --matrix <runId> [--baseline <runId>] [--policy <file>] [--evidence <file>]
                                            Evaluate variants against policy; no human evidence stays candidate
  auto-promote [--decision <runId>]        Promote PASS variants that carry human evidence
  auto-demote [--decision <runId>] [--dry-run]  Demote promoted variants that no longer pass decision criteria (drift detection)
  baselines <list|show|update> [journey] [variant] [--matrix <runId>]  Manage per-journey baselines (doc/uisg/baselines/)
  visual-diff --baseline=<runId> --compare=<runId> [--contexts c|all] [--themes t|all] [--threshold=0.99] [--update-baselines]
                                            Visual regression test with pixelmatch
  pr-bot --repo=owner/repo --pr=N --token=xxx  Post UISG status comment on PR
  compare <bundleA> <bundleB>               Diff two evidence bundles (run dirs or bundle.json files)
  inventory                                 Graph stats, journey links, seam coverage, variants
  scan [--out <file>]                       Scan codebase for surfaces, navigation, seams, journeys, strategies
  sync [--graph <file>] [--apply]           Compare graph with code; propose repairs (dry-run by default)
  metrics [--days N]                        Ingest friction, latency, probe, eval, drift -> doc/uisg/metrics.json
  rank [--profile <name>]                   Score nodes by (impact*confidence)/effort -> doc/uisg/priority.json
  select <feature> [--context <id>] [--modality <m>] [--theme <t>] [--viewport <v>] [--profile <p>]
                                            Check constraints, return selection + conflicts -> doc/uisg/selection.json
  contexts [--list]                         Manage context profiles (doc/uisg/contexts.json)
  themes <list|show|generate|check> [id]    Manage token themes (doc/uisg/themes.json)
  variants <list|create|promote|archive|rollback|diff|export>  Variant registry CRUD (doc/uisg/variants.json)
                                            promote requires --evidence <file>
  ai-generate <surfaceId> <variantId> --prompt <text> [--context <id>] [--from <variant>] [--target <t>] [--create]  AI-assisted variant generation
  predict <train|predict|rank|filter> [--journey <id>] [--variant <id>] [--theme <id>] [--viewport <id>] [--context <id>] [--max-task-time <ms>] [--max-bundle <kb>] [--min-f1 <val>]  Predictive quality model
  adopt <flowId> --baseline <runId> --variant <runId> --hypothesis <text> --metric <name> --actor <name>
                                            Compare bundles, update lifecycle, record decision
  canonicalize [--graph <file>] [--check-roundtrip]  Canonicalize graph; verify round-trip
  regressions [--graph <file>]              Apply seeded regressions; every expected finding must fire
  check [--graph <file>] [--compile]          Gate: validate, analyze --strict, sync, regressions, round-trip, types, schemas; --compile runs tsc --noEmit
  diff <baseline> <variant> [--semantic]    Semantic diff of two graphs (files, 'current', or 'hash:<id>')
  findings [--mark-fixed <id> --by <name> --run <runId>] [--verify <id> --run <runId>]  Findings repo
  runs [--repair]                            Show recent run records; resolve bundle paths in place
  types [--check]                            Generate seamProps.ts and componentMap.ts (or verify they match)
  seam-props [--check]                       Generate or verify ui/src/strategies/seamProps.ts
  component-map [--check]                    Generate or verify ui/src/strategies/componentMap.ts

Default graph: doc/uisg/graph.json`;

function parseArgs(argv: string[]) {
    const flags = new Map<string, string>();
    const positionals: string[] = [];
    for (let i = 0; i < argv.length; i++) {
        if (!argv[i]!.startsWith('--')) { positionals.push(argv[i]!); continue; }
        const raw = argv[i]!.slice(2);
        const equals = raw.indexOf('=');
        if (equals >= 0) { flags.set(raw.slice(0, equals), raw.slice(equals + 1)); continue; }
        const next = argv[i + 1];
        flags.set(raw, next && !next.startsWith('--') ? argv[++i]! : 'true');
    }
    return { flags, positionals };
}

// Simple in-memory cache for graph loading within a single process
let _cachedGraph: UisgGraph | null = null;
let _cachedGraphPath: string | null = null;
let _cachedGraphMtime: number = 0;

export function loadGraph(flags: Map<string, string>): UisgGraph {
    const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
    try {
        const stat = statSync(file);
        if (_cachedGraph && _cachedGraphPath === file && stat.mtimeMs <= _cachedGraphMtime) {
            return _cachedGraph;
        }
    } catch {
        // If we can't stat, don't use cache
    }
    const rawGraph = JSON.parse(readFileSync(file, 'utf8'));
    const result = validateGraph(rawGraph);
    if (!result.graph) {
        for (const { severity, code, message } of result.issues) console.error(`${severity.toUpperCase()} ${code}: ${message}`);
        throw new Error(`Graph ${file} failed schema validation`);
    }
    _cachedGraph = result.graph;
    _cachedGraphPath = file;
    try {
        _cachedGraphMtime = statSync(file).mtimeMs;
    } catch {
        _cachedGraphMtime = Date.now();
    }
    return _cachedGraph;
}

export function saveGraph(graph: UisgGraph, file?: string): void {
    const targetFile = resolve(ROOT, file ?? 'doc/uisg/graph.json');
    writeFileSync(targetFile, JSON.stringify(graph, null, 2) + '\n');
    // Invalidate graph cache
    if (targetFile === resolve(ROOT, 'doc/uisg/graph.json')) {
        _cachedGraph = null;
        _cachedGraphPath = null;
        _cachedGraphMtime = 0;
    }
}

function compileFlow(flowId: string, flags: Map<string, string>): JourneySpec {
    const graph = loadGraph(flags);
    const flow = graph.nodes.find(node => node.id === flowId);
    const linked = flow?.type === 'flow' && flow.journey ? getJourney(flow.journey) : undefined;
    const seedFile = flags.get('seed');
    const seed = seedFile ? JSON.parse(readFileSync(resolve(ROOT, seedFile), 'utf8')) : linked?.seed;
    if (!seed) throw new Error('No seed: pass --seed <file> or link a registered journey');
    const dimensions = {
        viewport: flags.get('viewport'),
        theme: flags.get('theme'),
        profile: flags.get('profile'),
        context: flags.get('context'),
    };
    const spec = flowToJourney(graph, flowId, {
        seed,
        conditions: flags.get('conditions')?.split(','),
        status: flags.has('ready') ? 'ready' : 'draft',
        dimensions: Object.values(dimensions).some(v => v) ? dimensions : undefined,
    });

    // Validate against registry
    const registry = buildComponentRegistry();
    const validation = validateAgainstRegistry(graph, registry);
    if (!validation.ok) {
        for (const err of validation.errors) console.error(`REGISTRY ERROR: ${err}`);
        throw new Error('Registry validation failed');
    }

    // Emit manifest
    emitManifest(flowId, spec, validation.errors);

    return spec;
}

function emitTest(spec: JourneySpec, flags: Map<string, string>): string {
    const file = resolve(ROOT, 'ui/test/optimize', `${spec.id}.journey.ts`);
    if (existsSync(file) && !flags.has('force')) throw new Error(`${file} exists; pass --force to overwrite`);
    writeFileSync(file, generateTestFile(spec));
    return file;
}

function buildOptimize(): number {
    console.log('Building @notention/optimize (Playwright resolves dist)...');
    return spawnSync('pnpm', ['--filter', '@notention/optimize', 'build'], { cwd: ROOT, stdio: 'inherit' }).status ?? 1;
}

function journeyTestFile(id: string): string {
    return resolve(ROOT, 'ui/test/optimize', `${id}.journey.ts`);
}

function grepFor(id: string): string {
    return `(?:^|\\s)${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`;
}

function dimensionEnv(flags: Map<string, string>): Record<string, string> {
    const env: Record<string, string> = {};
    const viewport = flags.get('viewport');
    const theme = flags.get('theme');
    if (viewport) env.NOTENTION_VIEWPORT = viewport;
    if (theme) env.NOTENTION_THEME = theme;
    return env;
}

function writeSkeletonOutputs(flags: Map<string, string>): { files: string[]; skeleton: UisgSkeleton } {
    const skeleton = buildSkeleton(loadGraph(flags), { flowIds: flags.get('flows')?.split(',') });
    const files = skeletonOutputs(skeleton).map(({ path, content }) => {
        writeFileSync(resolve(ROOT, path), content);
        return path;
    });
    return { files, skeleton };
}

function ensureSkeletonJourney(flowId: string, graph: UisgGraph): JourneySpec | undefined {
    const flow = buildSkeleton(graph, { flowIds: [flowId], statuses: ['implemented', 'partial', 'planned'] })
        .flows.find(node => node.id === flowId);
    if (!flow) return undefined;
    const journey = skeletonToJourney(flow);
    const file = resolve(ROOT, 'ui/test/optimize', `${journey.id}.journey.ts`);
    if (!existsSync(file)) writeFileSync(file, emitSkeletonJourneyTest(flow));
    return journey;
}

function generateAll(flags: Map<string, string>): { files: number; manifests: number } {
    const graph = loadGraph(flags);
    const { files } = writeSkeletonOutputs(flags);
    let manifests = 0;
    for (const node of graph.nodes) {
        if (node.type !== 'flow' || !node.journey) continue;
        const journey = getJourney(node.journey);
        if (!journey) continue;
        const conditions = [...new Set(graph.edges
            .filter(edge => edge.type === 'next' && edge.when)
            .map(edge => edge.when!))];
        const spec = flowToJourney(graph, node.id, { seed: journey.seed, conditions });
        emitManifest(node.id, spec);
        manifests++;
    }
    return { files: files.length, manifests };
}

async function main(): Promise<number> {
    const [command, ...rest] = process.argv.slice(2);
    const { flags, positionals } = parseArgs(rest);
    if (!command || flags.has('help')) { console.log(USAGE); return command ? 0 : 1; }

    switch (command) {
        case 'validate': {
            const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
            const result = validateGraph(JSON.parse(readFileSync(file, 'utf8')));
            for (const { severity, code, message, ref } of result.issues)
                console.log(`${severity.toUpperCase().padEnd(7)} ${code.padEnd(18)} ${message}${ref ? ` [${ref}]` : ''}`);
            const registryValidation = result.graph
                ? validateAgainstRegistry(result.graph, buildComponentRegistry())
                : { ok: true, errors: [] };
            for (const error of registryValidation.errors) console.log(`ERROR   registry          ${error}`);
            const ok = result.ok && registryValidation.ok;
            console.log(ok ? `OK ${file}` : `FAILED ${file}`);
            return ok ? 0 : 1;
        }
        case 'query': {
            const graph = loadGraph(flags);
            const matches = queryGraph(indexGraph(graph), {
                type: flags.get('type') as never, status: flags.get('status') as never,
                text: flags.get('text'), seam: flags.get('seam'),
                journey: flags.get('journey'), source: flags.get('source'),
            });
            for (const { id, type, status, name } of matches) console.log(`${type.padEnd(10)} ${status.padEnd(9)} ${id.padEnd(32)} ${name}`);
            console.log(`${matches.length} match(es)`);
            return 0;
        }
        case 'analyze': {
            const graph = loadGraph(flags);
            const findings = collectFindings(graph, getAllJourneys(), uiTestIds(), true);
            const highFindings = findings.filter(f => f.severity === 'high');
            for (const { severity, issue, evidence, impact, suggestedChange } of findings)
                console.log(`[${severity}] ${issue}\n  evidence: ${evidence.join(', ')}\n  impact: ${impact}\n  change: ${suggestedChange}`);
            console.log(`${findings.length} finding(s)${highFindings.length ? ` (${highFindings.length} high)` : ''}`);
            return flags.has('strict') && highFindings.length > 0 ? 1 : 0;
        }
        case 'to-journey': {
            const flowId = positionals[0];
            if (!flowId) { console.error('to-journey requires a flowId'); return 1; }
            const spec = compileFlow(flowId, flags);
            if (flags.has('emit-test')) console.log(`Emitted ${emitTest(spec, flags)}`);
            const json = JSON.stringify(spec, null, 2);
            const out = flags.get('out');
            out ? writeFileSync(resolve(ROOT, out), json + '\n') : console.log(json);
            if (out) console.log(`Wrote ${out} (${spec.steps.length} steps, ${spec.status})`);
            return 0;
        }
        case 'run': {
            const flowId = positionals[0];
            if (!flowId) { console.error('run requires a flowId'); return 1; }
            const graph = loadGraph(flags);
            const flow = graph.nodes.find(node => node.id === flowId);
            const registeredId = !flags.has('skeleton') && flow?.type === 'flow' && flow.journey
                && (!!getJourney(flow.journey) || existsSync(journeyTestFile(flow.journey)))
                ? flow.journey
                : undefined;
            const registered = registeredId ? getJourney(registeredId) : undefined;
            const preview = !registered && (flags.has('skeleton') || flow?.type === 'flow')
                ? ensureSkeletonJourney(flowId, graph)
                : undefined;
            if (registeredId) console.log(`Journey test ${registeredId}${registered ? ` (${registered.status})` : ''}`);
            if (registered && flow?.type === 'flow') {
                emitManifest(flowId, flowToJourney(graph, flowId, { seed: registered.seed }));
            }
            const spec = registeredId ? undefined : preview ?? compileFlow(flowId, flags);
            if (spec && !preview) {
                const file = resolve(ROOT, 'ui/test/optimize', `${spec.id}.journey.ts`);
                if (!existsSync(file)) console.log(`Emitted ${emitTest(spec, flags)}`);
            }
            const id = registeredId ?? spec!.id;
            if (!flags.has('no-build')) {
                const status = buildOptimize();
                if (status !== 0) return status;
            }
            const runId = createRunId();
            console.log(`Running ${id} — run ${runId}`);
            const { status } = runOptimizeTest({ runId, grep: grepFor(id), env: dimensionEnv(flags) });
            console.log(status === 0 ? `PASSED ${id}` : `FAILED ${id}`);

            // Record run
            const bundlePath = join(getEvidenceDirSync(), runId, 'bundle.json');
            appendRunRecord({
                flowId,
                runId,
                bundlePath,
                status: status === 0 ? 'passed' : 'failed',
                timestamp: new Date().toISOString(),
                dimensions: {
                    viewport: flags.get('viewport'),
                    theme: flags.get('theme'),
                    profile: flags.get('profile'),
                    context: flags.get('context'),
                },
            });

            return status ?? 1;
        }
        case 'skeleton': {
            const graph = loadGraph(flags);
            const skeleton = buildSkeleton(graph, { flowIds: flags.get('flows')?.split(',') });
            console.log(`Skeleton: ${skeleton.flows.length} flow(s), ${skeleton.flows.reduce((n, f) => n + f.steps.length, 0)} step(s), ${skeleton.flows.reduce((n, f) => n + f.guards.length, 0)} guard(s), ${skeleton.flows.reduce((n, f) => n + f.effects.length, 0)} effect(s)`);
            for (const flow of skeleton.flows) {
                console.log(`  ${flow.id}: ${flow.steps.length} steps, ${flow.guards.length} guards, ${flow.effects.length} effects`);
            }
            if (flags.has('json')) { console.log(JSON.stringify(skeleton, null, 2)); return 0; }
            const outputs = skeletonOutputs(skeleton);
            if (flags.has('check')) {
                const stale = outputs.filter(({ path, content }) => {
                    const file = resolve(ROOT, path);
                    return !existsSync(file) || readFileSync(file, 'utf8') !== content;
                });
                for (const { path } of stale) console.log(`  STALE ${path}`);
                console.log(stale.length ? `Skeleton artifacts stale (${stale.length})` : 'Skeleton artifacts current');
                return stale.length ? 1 : 0;
            }
            if (flags.has('write')) {
                const { files } = writeSkeletonOutputs(flags);
                for (const file of files) console.log(`Wrote ${file}`);
                return 0;
            }
            return 0;
        }
        case 'generate': {
            if (flags.has('check')) {
                const stale = skeletonOutputs(buildSkeleton(loadGraph(flags)))
                    .filter(({ path, content }) => {
                        const file = resolve(ROOT, path);
                        return !existsSync(file) || readFileSync(file, 'utf8') !== content;
                    });
                console.log(stale.length ? `${stale.length} stale generated artifact(s)` : 'Generated artifacts current');
                return stale.length ? 1 : 0;
            }
            if (flags.has('parity')) {
                const graph = loadGraph(flags);
                const surfaceId = flags.get('surface');
                const all = flags.has('all');
                const results = surfaceId 
                    ? [checkParity(graph.nodes.find(n => n.id === surfaceId && n.type === 'surface') as any, graph)]
                    : all
                        ? checkAllParity(graph)
                        : checkAllParity(graph);
                
                let failed = false;
                for (const r of results) {
                    console.log(`\n=== Parity Check: ${r.surfaceId} ===`);
                    console.log(`  Deterministic: ${r.deterministic ? 'YES' : 'NO'}`);
                    console.log(`  Has Original: ${r.hasOriginal ? 'YES' : 'NO'}`);
                    if (r.hasOriginal) {
                        console.log(`  Original Matches: ${r.originalMatches ? 'YES' : 'NO'}`);
                    }
                    if (r.differences.length > 0) {
                        console.log(`  Differences:`);
                        for (const d of r.differences) {
                            console.log(`    - ${d}`);
                        }
                    }
                    if (!r.deterministic) failed = true;
                }
                console.log(`\n${failed ? 'PARITY CHECK FAILED' : 'PARITY CHECK PASSED'}`);
                return failed ? 1 : 0;
            }
            const graph = loadGraph(flags);
            const surfaceId = flags.get('surface');
            const all = flags.has('all');
            const dryRun = flags.has('dry-run');
            const changed = flags.has('changed');
            const target = flags.get('target') as TemplateTarget | undefined;
            const variant = flags.get('variant');
            if (!target) {
                console.error('generate --surface/--all requires --target=react|html|json');
                return 1;
            }
            
            if (surfaceId) {
                const surface = graph.nodes.find(n => n.id === surfaceId && n.type === 'surface') as UisgSurface | undefined;
                if (!surface) {
                    console.error(`Surface ${surfaceId} not found`);
                    return 1;
                }
                if (surface.seam) {
                    console.error(`Surface ${surfaceId} has seam="${surface.seam}" - skipping (strategy-backed)`);
                    return 1;
                }
                if (variant && !surface.variants?.[variant]) {
                    console.error(`Surface ${surfaceId} does not have variant "${variant}"`);
                    return 1;
                }
                if (dryRun) {
                    const result = generateSurface(surface as any, graph, { target, dryRun: true, variant });
                    console.log(`DRY RUN - Would generate:`);
                    console.log(`  Component: ${result.path}`);
                    console.log(`  Test: ${result.testPath}`);
                    console.log(`  PropsSchema: ${result.propsSchemaPath}`);
                    if (variant) console.log(`  Variant: ${variant}`);
                    console.log(`\n--- Component preview (first 100 lines) ---`);
                    console.log(result.content.split('\n').slice(0, 100).join('\n'));
                    return 0;
                }
                const result = generateSurface(surface as any, graph, { target, variant });
                console.log(`Generated ${result.path}${variant ? ` (variant: ${variant})` : ''}`);
                console.log(`Generated ${result.testPath}`);
                console.log(`Generated ${result.propsSchemaPath}`);
                return 0;
            }
            
            if (all) {
                let targets = graph.nodes.filter(n => n.type === 'surface' && !n.seam && 
                    (n.status === 'implemented' || n.status === 'partial' || n.status === 'planned')) as any[];
                
                if (changed) {
                    const { checkAllParity } = await import('./codegen.js');
                    const parityResults = checkAllParity(graph, undefined, variant);
                    const changedSurfaceIds = parityResults
                        .filter(r => !r.deterministic)
                        .map(r => r.surfaceId);
                    targets = targets.filter(s => changedSurfaceIds.includes(s.id));
                    console.log(`Changed surfaces: ${changedSurfaceIds.join(', ') || 'none'}`);
                }
                
                const results = [];
                for (const surface of targets) {
                    if (variant && !surface.variants?.[variant]) continue;
                    try {
                        const result = dryRun
                            ? generateSurface(surface, graph, { target, dryRun: true, variant })
                            : generateSurface(surface, graph, { target, variant });
                        results.push(result);
                    } catch (e) {
                        console.error(`Failed to generate ${surface.id}: ${e}`);
                    }
                }
                console.log(`Generated ${results.length} surface(s)${variant ? ` (variant: ${variant})` : ''}`);
                for (const r of results) {
                    console.log(`  ${r.path}`);
                    console.log(`  ${r.testPath}`);
                    console.log(`  ${r.propsSchemaPath}`);
                }
                return 0;
            }
            
            const { files, manifests } = generateAll(flags);
            console.log(`Generated ${files} preview artifact(s) and ${manifests} manifest(s)`);
            return 0;
        }
        case 'simulate': {
            const flowId = positionals[0];
            if (!flowId) { console.error('simulate requires a flowId'); return 1; }
            const simulation = simulateFlow(loadGraph(flags), flowId, flags.get('conditions')?.split(',') ?? []);
            console.log(`Simulate ${flowId}: ${simulation.status}${simulation.reason ? ` (${simulation.reason})` : ''}`);
            for (const step of simulation.steps) {
                const guards = step.guards.map(({ id, satisfied }) => `${id}:${satisfied ? 'satisfied' : 'blocked'}`).join(' ');
                const effects = step.effects.map(({ id, risk, confirmationRequired }) => `${id}:${risk}${confirmationRequired ? '+confirm' : ''}`).join(' ');
                console.log(`  ${step.kind.padEnd(8)} ${step.id}${guards ? `  guards ${guards}` : ''}${effects ? `  effects ${effects}` : ''}`);
            }
            if (flags.has('json')) console.log(JSON.stringify(simulation, null, 2));
            return simulation.status === 'missing' ? 1 : 0;
        }
        case 'reducer': {
            const flowId = positionals[0];
            if (!flowId) { console.error('reducer requires a flowId'); return 1; }
            const graph = loadGraph(flags);
            const out = flags.get('out') ?? `ui/src/hooks/reducers/${flowId}.ts`;
            const reducer = flowToReducer(graph, flowId);
            const content = emitReducer(reducer);
            const { writeFileSync, mkdirSync } = await import('node:fs');
            const { dirname } = await import('node:path');
            const fullPath = resolve(ROOT, out);
            mkdirSync(dirname(fullPath), { recursive: true });
            writeFileSync(fullPath, content);
            console.log(`Generated ${out}`);
            if (flags.has('json')) console.log(JSON.stringify(reducer, null, 2));
            return 0;
        }
        case 'matrix': {
            const graph = loadGraph(flags);
            const skeleton = buildSkeleton(graph);
            const previewFlows = skeletonJourneyFlows(skeleton).map(({ id }) => id);
            const implemented = graph.nodes
                .filter(node => node.type === 'flow' && ['implemented', 'partial'].includes(node.status))
                .map(node => node.id);
            const allFlows = [...new Set([...implemented, ...previewFlows])];
            let flows: string[];
            const journeysFlag = flags.get('journeys');
            if (journeysFlag === 'all' || journeysFlag === undefined) {
                flows = allFlows;
            } else {
                flows = journeysFlag.split(',');
            }
            const flowsFlag = flags.get('flows');
            if (flowsFlag !== undefined) {
                flows = flowsFlag.split(',');
            }
            // Convert journey IDs to flow IDs if needed
            flows = flows.map(f => f.startsWith('flow.') ? f : `flow.${f}`);
            const profiles = flags.get('profiles')?.split(',');
            const { listThemes } = await import('./themes.js');
            const { listProfiles: listContextProfiles } = await import('./contexts.js');
            const { estimateMatrixDuration } = await import('./matrix.js');

            const isQuick = flags.has('quick');
            const defaultParallelism = Math.min(4, cpus().length);

            let contexts = flags.get('contexts')?.split(',') ?? [];
            let themes = flags.get('themes')?.split(',') ?? [];
            let viewports = flags.get('viewports')?.split(',') ?? [];
            const variants = flags.get('variants')?.split(',') ?? [];

            // Quick mode: minimal matrix for fast feedback
            if (isQuick) {
                contexts = ['desktop'];
                themes = ['default'];
                viewports = ['desktop-1440'];
            } else if (!contexts.length) {
                // Default: smoke subset (not all)
                contexts = ['desktop', 'mobile'];
            } else if (contexts.includes('all')) {
                contexts = listContextProfiles().map(({ id }) => id);
            }

            if (!isQuick && !themes.length) {
                themes = ['default', 'dark'];
            } else if (themes.includes('all')) {
                themes = [...new Set([...listThemes().map(({ id }) => id), 'dark', 'light'])];
            } else if (isQuick && !themes.length) {
                themes = ['default'];
            }

            if (!isQuick && !viewports.length) {
                viewports = ['desktop-1440', 'mobile-390'];
            } else if (viewports.includes('all')) {
                viewports = ['desktop-1440', 'tablet-834', 'mobile-390'];
            } else if (isQuick && !viewports.length) {
                viewports = ['desktop-1440'];
            }

            const config: MatrixConfig = {
                contexts,
                themes,
                viewports,
                variants: variants.includes('all') ? [] : variants,
                parallelism: Number(flags.get('parallelism') ?? defaultParallelism),
                maxCells: flags.has('max-cells') ? Number(flags.get('max-cells')) : undefined,
                allowLarge: flags.has('allow-large'),
                shard: flags.get('shard'),
                skipCached: flags.has('skip-cached'),
                noPlaywright: flags.has('no-playwright'),
            };

            const journeys: MatrixJourney[] = [];
            for (const flowId of flows) {
                const flow = graph.nodes.find(node => node.id === flowId);
                const flowJourney = (flow as any).journey;
                const handId = flow?.type === 'flow' && flowJourney
                    && (!!getJourney(flowJourney) || existsSync(journeyTestFile(flowJourney)))
                    ? flowJourney
                    : undefined;
                const journeyVariants: Array<{ id: string; profile: string }> = [];
                if (handId) journeyVariants.push({ id: handId, profile: 'hand-built' });
                // Generate skeleton journey for any flow without a hand-built journey
                if (!handId) {
                    const preview = ensureSkeletonJourney(flowId, graph);
                    if (preview) journeyVariants.push({ id: preview.id, profile: 'generated' });
                }
                if (!journeyVariants.length) { console.log(`SKIP ${flowId} (no registered journey)`); continue; }
                for (const variant of journeyVariants.filter(v => !profiles || profiles.includes(v.profile))) {
                    journeys.push({ flowId, journey: variant.id, profile: variant.profile });
                }
            }

            // Apply affected filter if requested
            if (flags.has('affected')) {
                const { getAffectedMatrixCells } = await import('./matrix.js');
                const affectedCells = await getAffectedMatrixCells(graph, journeys, config, { variant: flags.get('variant') });
                console.log(`Affected cells: ${affectedCells.length} (of ${buildMatrixCells(config, journeys).length} total)`);
                if (affectedCells.length === 0) {
                    console.log('No affected cells — skipping matrix run');
                    return 0;
                }
                // Convert affected cells back to journeys for runMatrix
                const affectedJourneys: MatrixJourney[] = [];
                for (const cell of affectedCells) {
                    if (!affectedJourneys.some(j => j.journey === cell.journey && j.profile === cell.profile)) {
                        affectedJourneys.push({ flowId: cell.flowId, journey: cell.journey, profile: cell.profile });
                    }
                }
                journeys.length = 0;
                journeys.push(...affectedJourneys);
            }

            if (flags.has('plan')) {
                const { estimatedMs, cellCount, eta } = estimateMatrixDuration(config, journeys);
                const cells = buildMatrixCells(config, journeys);
                for (const cell of cells) {
                    console.log(`${cell.journey} [${cell.profile}] ${cell.context ?? '-'} ${cell.theme}/${cell.viewport}${cell.variant ? ` variant=${cell.variant}` : ''}`);
                }
                console.log(`${cells.length} cell(s) (of ${cellCount} total)`);
                console.log(`Estimated duration: ${eta} (parallelism=${config.parallelism})`);
                return 0;
            }

            if (!flags.has('no-build')) {
                const status = buildOptimize();
                if (status !== 0) return status;
            }

            // Skip Playwright if only codegen/schema files changed
            if (flags.has('no-playwright')) {
                console.log('Skipping Playwright tests (--no-playwright)');
            }

            const skipPlaywright = flags.has('no-playwright');
            
            const result = await runMatrix(config, journeys, async cell => {
                const runId = createRunId();
                console.log(`Running ${cell.journey} ${cell.context ?? '-'} ${cell.theme}/${cell.viewport}${cell.variant ? ` variant=${cell.variant}` : ''} — ${runId}`);
                
                let status = 0;
                
                if (!skipPlaywright) {
                    // Run Playwright E2E tests
                    const { status: s } = await runOptimizeTestAsync({
                        runId,
                        grep: grepFor(cell.journey),
                        env: {
                            ...dimensionEnv(flags),
                            NOTENTION_VIEWPORT: cell.viewport,
                            NOTENTION_THEME: cell.theme,
                            ...(cell.context ? { NOTENTION_CONTEXT: cell.context } : {}),
                            ...(cell.variant ? { NOTENTION_UISG_VARIANT: cell.variant } : {}),
                        },
                    });
                    status = s ?? 1;
                }
                // When --no-playwright, we skip test execution entirely (smoke test = 0)
                // Don't record run records for smoke tests since no bundle is generated
                if (!skipPlaywright) {
                    const bundlePath = join(getEvidenceDirSync(), runId, 'bundle.json');
                    appendRunRecord({
                        flowId: cell.flowId,
                        runId,
                        bundlePath,
                        status: status === 0 ? 'passed' : 'failed',
                        timestamp: new Date().toISOString(),
                        dimensions: { viewport: cell.viewport, theme: cell.theme, profile: cell.profile, variant: cell.variant },
                    });
                }
                return { status: status === 0 ? 'passed' : 'failed', runId, bundlePath: skipPlaywright ? '' : join(getEvidenceDirSync(), runId, 'bundle.json') };
            });

            const { jsonPath, htmlPath } = writeMatrixReport(result);
            console.log(`Matrix: ${result.summary.passed}/${result.summary.total} passed (${result.summary.failed} failed, ${result.summary.skipped} skipped, ${result.summary.errors} errors)`);
            for (const cell of result.cells.filter(({ status }) => status !== 'passed')) {
                console.log(`  ${cell.status.toUpperCase()} ${cell.journey} ${cell.context ?? '-'} ${cell.theme}/${cell.viewport}${cell.variant ? ` variant=${cell.variant}` : ''} ${cell.runId}${cell.error ? ` — ${cell.error}` : ''}`);
            }
            console.log(`Report: ${jsonPath}`);
            console.log(`Report: ${htmlPath}`);
            return result.summary.failed + result.summary.errors ? 1 : 0;
        }
        case 'decide': {
            const matrixFile = flags.get('matrix');
            const baselineFile = flags.get('baseline');
            const policyFile = flags.get('policy');
            if (!matrixFile) { console.error('decide requires --matrix <file>'); return 1; }
            const { loadMatrixResult } = await import('./report.js');
            const { decide } = await import('./decide.js');
            const extractRunId = (file: string) => {
                const match = file.match(/matrix-([^/]+)\.json$/);
                return match ? match[1]! : file.replace(/^.*matrix-/, '').replace(/\.json$/, '');
            };
            const matrixRunId = extractRunId(matrixFile);
            const baselineRunId = baselineFile ? extractRunId(baselineFile) : null;
            const matrixResult = loadMatrixResult(matrixRunId);
            const baselineResult = baselineRunId ? loadMatrixResult(baselineRunId) : null;
            if (!matrixResult) { console.error(`Matrix file not found: ${matrixFile}`); return 1; }
            const evidenceFile = flags.get('evidence');
            const evidence = evidenceFile
                ? (await import('./evidenceGate.js')).readEvidenceManifest(evidenceFile)
                : {};
            const decision = decide(matrixResult, baselineResult, policyFile, evidence);
            console.log(`Decision: ${decision.runId}`);
            console.log(`Promoted: ${decision.promoted.join(', ') || 'none'}`);
            console.log(`Candidates: ${decision.candidates.join(', ') || 'none'}`);
            console.log(`Rejected: ${decision.rejected.join(', ') || 'none'}`);
            console.log(`Flagged: ${decision.flagged.join(', ') || 'none'}`);
            for (const d of decision.decisions) {
                console.log(`  ${d.surface}/${d.variant}: ${d.status} (score: ${d.softScore.toFixed(2)}, ${d.evidence.evidenceClass} n=${d.evidence.sampleCount})${d.hardGateFailures.length ? ` — ${d.hardGateFailures.join('; ')}` : ''}`);
            }
            return decision.rejected.length > 0 ? 1 : 0;
        }
        case 'auto-promote': {
            const decisionRunId = flags.get('decision');
            let decisionFile: string;
            if (decisionRunId) {
                decisionFile = resolve(ROOT, `doc/uisg/decision-${decisionRunId}.json`);
            } else {
                // Find latest decision file
                const { readdirSync } = await import('node:fs');
                const files = readdirSync(resolve(ROOT, 'doc/uisg'))
                    .filter(f => f.startsWith('decision-') && f.endsWith('.json'))
                    .sort()
                    .reverse();
                if (files.length === 0) {
                    console.error('No decision files found');
                    return 1;
                }
                decisionFile = resolve(ROOT, `doc/uisg/${files[0]}`);
            }
            const decision = JSON.parse(readFileSync(decisionFile, 'utf8'));
            console.log(`Using decision: ${decision.runId}`);
            console.log(`Promoting ${decision.promoted.length} variant(s)...`);
            
            // Load graph to resolve journey/flow -> surface
            const graph = loadGraph(flags);
            const { indexGraph, edgesFrom } = await import('./query.js');
            const index = indexGraph(graph);
            
            // Build map: journey/flow -> surface
            const journeyToSurface = new Map<string, string>();
            for (const node of graph.nodes) {
                if (node.type === 'flow') {
                    const contained = new Set(edgesFrom(index, node.id, 'contains').map(({ to }) => to));
                    for (const stepId of contained) {
                        const rendered = edgesFrom(index, stepId, 'renders').map(({ to }) => to);
                        for (const surfaceId of rendered) {
                            const surface = index.byId.get(surfaceId);
                            if (surface?.type === 'surface') {
                                journeyToSurface.set(node.id, surfaceId);
                                if (node.journey) journeyToSurface.set(node.journey, surfaceId);
                            }
                        }
                    }
                }
            }
            
            const { promoteVariant } = await import('./variants.js');
const { hasVariant } = await import('./resolve.js');
            let promotedCount = 0;
            for (const promo of decision.promoted) {
                const [journeyOrFlow, variant] = promo.split('/');
                if (!journeyOrFlow || !variant) {
                    console.warn(`Skipping invalid promotion: ${promo}`);
                    continue;
                }
                // Resolve journey/flow to surface (handle skeleton journey IDs)
                let surface = journeyToSurface.get(journeyOrFlow);
                if (!surface && journeyOrFlow.startsWith('uisg.skeleton.flow.')) {
                    const flowId = journeyOrFlow.slice('uisg.skeleton.flow.'.length);
                    surface = journeyToSurface.get(flowId) ?? journeyToSurface.get(`flow.${flowId}`);
                }
                if (!surface) {
                    console.warn(`  ⚠️ No surface found for ${journeyOrFlow}, skipping`);
                    continue;
                }
                // Check if surface has this variant
                if (!hasVariant(graph.nodes.find(n => n.id === surface) as any, variant)) {
                    console.warn(`  ⚠️ Surface ${surface} does not have variant ${variant}, skipping`);
                    continue;
                }
                // Find the decision entry for this surface/variant to get metrics and evidence
                const decisionEntry = decision.decisions.find((d: any) => d.surface === journeyOrFlow && d.variant === variant);
                const metrics = decisionEntry?.metrics;
                try {
                    const record = promoteVariant(surface, variant, { metrics, evidence: decisionEntry?.evidence });
                    console.log(`  ✅ Promoted ${surface}/${variant} (from ${journeyOrFlow})`);
                    promotedCount++;
                } catch (e) {
                    console.error(`  ❌ Failed to promote ${surface}/${variant} (from ${journeyOrFlow}): ${e}`);
                }
            }
            console.log(`Auto-promotion complete: ${promotedCount}/${decision.promoted.length} promoted`);
            return promotedCount === decision.promoted.length ? 0 : 1;
        }
        case 'auto-demote': {
            const { runAutoDemote } = await import('./commands/autoDemote.js');
            return runAutoDemote(flags, positionals, flags.has('dry-run'), flags.has('json'));
        }
        case 'baselines': {
            const [action, journey, variant] = positionals;
            const { loadBaselines, updateBaseline } = await import('./decide.js');
            switch (action) {
                case 'list': {
                    const baselines = loadBaselines();
                    if (!baselines.size) { console.log('No baselines'); return 0; }
                    for (const [key, baseline] of baselines) {
                        console.log(`${key}: ${baseline.sampleCount} samples, updated ${baseline.updatedAt}`);
                    }
                    return 0;
                }
                case 'show': {
                    if (!journey) { console.error('baselines show requires <journey> [variant]'); return 1; }
                    const baselines = loadBaselines();
                    const key = variant ? `${journey}/${variant}` : journey;
                    const baseline = baselines.get(key);
                    if (!baseline) { console.error(`Baseline not found: ${key}`); return 1; }
                    console.log(JSON.stringify(baseline, null, 2));
                    return 0;
                }
                case 'update': {
                    if (!journey) { console.error('baselines update requires <journey> [variant] --matrix <runId>'); return 1; }
                    const matrixFile = flags.get('matrix');
                    if (!matrixFile) { console.error('baselines update requires --matrix <runId>'); return 1; }
                    const { loadMatrixResult } = await import('./report.js');
                    const extractRunId = (file: string) => {
                        const match = file.match(/matrix-([^/]+)\.json$/);
                        return match ? match[1]! : file.replace(/^.*matrix-/, '').replace(/\.json$/, '');
                    };
                    const matrixResult = loadMatrixResult(extractRunId(matrixFile));
                    if (!matrixResult) { console.error(`Matrix file not found: ${matrixFile}`); return 1; }
                    const cell = matrixResult.cells.find(c => c.journey === journey && c.variant === variant);
                    if (!cell) { console.error(`Cell not found: ${journey}/${variant ?? 'default'}`); return 1; }
                    const baseline = updateBaseline(journey, variant, cell.metrics, cell.visualPass);
                    console.log(`Updated baseline for ${journey}/${variant ?? 'default'}: ${baseline.sampleCount} samples`);
                    return 0;
                }
                default:
                    console.error(`Unknown baselines action: ${action ?? '(none)'}`);
                    return 1;
            }
        }
        case 'visual-diff': {
            const { spawnSync } = await import('node:child_process');
            const baseline = flags.get('baseline');
            const compare = flags.get('compare');
            const contexts = flags.get('contexts')?.split(',') ?? [];
            const themes = flags.get('themes')?.split(',') ?? [];
            const threshold = parseFloat(flags.get('threshold') ?? '0.99');
            const updateBaselines = flags.has('update-baselines');

            if (!baseline || !compare) {
                console.error('visual-diff requires --baseline and --compare');
                return 1;
            }

            console.log(`Visual diff: ${baseline} -> ${compare}`);
            console.log(`Contexts: ${contexts.length ? contexts.join(', ') : 'all'}`);
            console.log(`Themes: ${themes.length ? themes.join(', ') : 'all'}`);
            console.log(`Threshold: ${threshold}`);

            const result = spawnSync('tsx', ['scripts/visual-diff.ts', '--baseline', baseline, '--compare', compare,
                ...(contexts.length ? ['--contexts', contexts.join(',')] : []),
                ...(themes.length ? ['--themes', themes.join(',')] : []),
                '--threshold', String(threshold),
                ...(updateBaselines ? ['--update-baselines'] : []),
            ], { cwd: ROOT, stdio: 'inherit', encoding: 'utf8' });

            return result.status ?? 1;
        }
        case 'pr-bot': {
            const { spawnSync } = await import('node:child_process');
            const repo = flags.get('repo');
            const pr = flags.get('pr');
            const token = flags.get('token');
            const matrix = flags.get('matrix');
            const visual = flags.get('visual');

            if (!repo || !pr || !token) {
                console.error('pr-bot requires --repo, --pr, and --token');
                return 1;
            }

            const result = spawnSync('tsx', ['scripts/pr-bot.ts', '--repo', repo, '--pr', pr, '--token', token,
                ...(matrix ? ['--matrix', matrix] : []),
                ...(visual ? ['--visual', visual] : []),
            ], { cwd: ROOT, stdio: 'inherit', encoding: 'utf8' });

            return result.status ?? 1;
        }
        case 'compare': {
            const [pathA, pathB] = positionals;
            if (!pathA || !pathB) { console.error('compare requires two bundle paths'); return 1; }
            const load = (path: string): EvidenceBundle => {
                const file = resolve(ROOT, path);
                return JSON.parse(readFileSync(file.endsWith('.json') ? file : join(file, 'bundle.json'), 'utf8'));
            };
            const comparison = compareBundles(load(pathA), load(pathB));
            for (const side of [comparison.a, comparison.b])
                console.log(`${side.journeyId} (${side.runId}): ${side.status}, ${side.steps} steps, ${side.durationMs}ms, failed: ${side.failedAssertions.join(', ') || 'none'}`);
            console.log(`delta(b-a): ${comparison.durationDeltaMs}ms${comparison.kindMismatch ? ' — step kinds differ, not directly comparable' : ''}`);
            for (const { index, kindA, kindB, deltaMs } of comparison.stepDeltas)
                console.log(`  ${index}: ${kindA ?? '-'} -> ${kindB ?? '-'} ${deltaMs >= 0 ? '+' : ''}${deltaMs}ms`);
            return 0;
        }
        case 'scan': {
            const result = scanAll();
            const json = JSON.stringify(result, null, 2);
            const out = flags.get('out');
            out ? writeFileSync(resolve(ROOT, out), json + '\n') : console.log(json);
            if (out) console.log(`Wrote scan results to ${out}`);
            console.log(`surfaces: ${result.surfaces.length}, navigation: ${result.navigation.length}, seams: ${result.seams.length}, journeys: ${result.journeys.length}, strategies: ${result.strategies.length}, components: ${result.components.length}, taxonomy: ${result.taxonomy.length}, goldenCases: ${result.goldenCases.length}, loopRuns: ${result.loopRuns.length}`);
            return 0;
        }
        case 'sync': {
            const graph = loadGraph(flags);
            const apply = flags.has('apply');
            const result = syncGraphWithCode(graph, apply);
            console.log(`Graph vs Code Sync Report`);
            console.log(`========================`);
            console.log(`Surfaces:  graph=${result.stats.graphSurfaces} scan=${result.stats.scanSurfaces}`);
            console.log(`Navigation: graph=${result.stats.graphNavigation} scan=${result.stats.scanNavigation}`);
            console.log(`Seams:     graph=${result.stats.graphSeams} scan=${result.stats.scanSeams}`);
            console.log(`Journeys:  graph=${result.stats.graphJourneys} scan=${result.stats.scanJourneys}`);
            console.log(`Strategies: graph=${result.stats.graphStrategies} scan=${result.stats.scanStrategies}`);
            console.log();
            console.log(`Proposals: ${result.proposals.length}`);
            for (const p of result.proposals) {
                console.log(`  [${p.severity.toUpperCase()}] ${p.type}: ${p.description}`);
                console.log(`    Fix: ${p.suggestedChange}`);
            }
            if (apply) {
                saveGraph(graph);
                syncReadmeCounts(graph);
                console.log(`Applied proposals; graph and README counts saved`);
            }
            return result.proposals.some(p => p.severity === 'error') ? 1 : 0;
        }
        case 'inventory': {
            const graph = loadGraph(flags);
            const count = (key: 'type' | 'status') => {
                const totals = new Map<string, number>();
                for (const node of graph.nodes) totals.set(node[key], (totals.get(node[key]) ?? 0) + 1);
                return [...totals].map(([k, n]) => `${k}:${n}`).join(' ');
            };
            console.log(`nodes ${graph.nodes.length} (${count('type')})\nedges ${graph.edges.length}\nstatus ${count('status')}`);
            const journeys = getAllJourneys();
            const linked = new Set(graph.nodes.flatMap(node => node.type === 'flow' && node.journey ? [node.journey] : []));
            console.log(`journeys registered: ${journeys.length}, linked: ${linked.size}`);
            for (const { id, status, intent } of journeys) console.log(`  ${linked.has(id) ? 'x' : ' '} ${id} (${status}) — ${intent}`);
            const seams = new Set(graph.nodes.flatMap(node => 'seam' in node && node.seam ? [node.seam] : []));
            console.log(`seams covered: ${[...seams].join(', ') || 'none'}; available: ${Object.values(SEAM_ROLES).join(', ')}`);
            const variants = graph.nodes.filter(({ status }) => status === 'planned' || status === 'candidate');
            for (const { id, status, name } of variants) console.log(`variant ${status}: ${id} — ${name}`);

            // Show top 3 priority items
            const priority = loadPriority();
            if (priority?.items.length) {
                console.log('\nTop priority:');
                for (const item of priority.items.slice(0, 3)) {
                    console.log(`  ${item.nodeId} (${item.type}) score=${item.score} [${item.reasons.join(', ')}]`);
                }
            }
            return 0;
        }
        case 'metrics': {
            const days = parseInt(flags.get('days') ?? '7', 10);
            const metrics = collectMetrics(days);
            console.log(`Metrics collected (last ${days} days):`);
            console.log(`  friction entries: ${metrics.friction.length}`);
            console.log(`  loop latency runs: ${metrics.loopLatency.length}`);
            console.log(`  probe entries: ${metrics.probe.length}`);
            console.log(`  eval:match entries: ${metrics.evalMatch.length}`);
            console.log(`  ux-evaluate entries: ${metrics.uxEvaluate.length}`);
            console.log(`  drift findings: ${metrics.driftFindings.length}`);
            console.log(`  failing assertions: ${metrics.failingAssertions.length}`);
            console.log(`Written to doc/uisg/metrics.json`);
            return 0;
        }
        case 'rank': {
            const profile = (flags.get('profile') as any) ?? 'default';
            const priority = rankItems(profile);
            console.log(`Ranked ${priority.items.length} items (profile: ${profile}):`);
            for (const item of priority.items.slice(0, 10)) {
                console.log(`  ${item.score.toFixed(2)} ${item.nodeId} (${item.type}) impact=${item.impact} conf=${item.confidence} effort=${item.effort} [${item.reasons.join(', ')}]`);
            }
            console.log(`Written to doc/uisg/priority.json`);
            return 0;
        }
        case 'select': {
            const feature = positionals[0];
            if (!feature) { console.error('select requires a feature query'); return 1; }
            const request = {
                feature,
                context: flags.get('context'),
                profile: flags.get('profile'),
                modality: flags.get('modality'),
                theme: flags.get('theme'),
                viewport: flags.get('viewport'),
                connectivity: flags.get('connectivity'),
                locale: flags.get('locale'),
                expertise: flags.get('expertise'),
            };
            const result = selectFeature(request);
            console.log(`Selection for "${feature}":`);
            console.log(`  Selected: ${result.selected.join(', ') || 'none'}`);
            console.log(`  Satisfied: ${result.satisfied}`);
            console.log(`  Explanation: ${result.explanation}`);
            if (result.conflicts.length > 0) {
                console.log(`  Conflicts:`);
                for (const c of result.conflicts) {
                    console.log(`    [${c.type}] ${c.message} (nodes: ${c.nodes.join(', ')})`);
                }
            }
            console.log(`Written to doc/uisg/selection.json`);
            return result.satisfied ? 0 : 1;
        }
        case 'contexts': {
            if (flags.has('list')) {
                const profiles = listProfiles();
                console.log(`Context profiles:`);
                for (const p of profiles) {
                    console.log(`  ${p.id}: ${p.name} (${p.expertise}, ${p.device}, ${p.connectivity}, ${p.locale})`);
                    console.log(`    viewport=${p.viewport} density=${p.density} theme=${p.theme} modality=${p.modality} profile=${p.profile}`);
                    console.log(`    a11y: ${p.a11yConstraints.join(', ') || 'none'} flags: ${p.featureFlags.join(', ') || 'none'}`);
                    if (p.extends) console.log(`    extends: ${p.extends}`);
                }
                return 0;
            }
            ensureContextsFile();
            console.log(`Contexts file ensured at doc/uisg/contexts.json`);
            return 0;
        }
        case 'themes': {
            const [action, id] = positionals;
            const { listThemes, getTheme, writeThemeCss, emitThemeCss, themeCssPath } = await import('./themes.js');
            if (!action || action === 'list') {
                for (const theme of listThemes()) {
                    console.log(`${theme.id}: accent=${theme.accent} radius=${theme.radius} font=${theme.font}`);
                }
                return 0;
            }
            if (action === 'check') {
                const stale = listThemes()
                    .filter(theme => theme.id !== 'default')
                    .filter(theme => {
                        const path = themeCssPath(theme.id);
                        return !existsSync(path) || readFileSync(path, 'utf8') !== emitThemeCss(theme.id, theme);
                    });
                for (const theme of stale) console.log(`stale: ${themeCssPath(theme.id)}`);
                console.log(stale.length ? `${stale.length} stale theme file(s)` : 'Theme CSS current');
                return stale.length ? 1 : 0;
            }
            if (!id) { console.error(`themes ${action} requires a theme id`); return 1; }
            if (action === 'show') {
                console.log(JSON.stringify(getTheme(id), null, 2));
                return 0;
            }
            if (action === 'generate') {
                console.log(`Generated ${writeThemeCss(id)}`);
                return 0;
            }
            console.error(`Unknown themes action: ${action}`);
            return 1;
        }
        case 'adopt': {
            const flowId = positionals[0];
            if (!flowId) { console.error('adopt requires a flowId'); return 1; }
            const baselineRunId = flags.get('baseline');
            const variantRunId = flags.get('variant');
            const hypothesis = flags.get('hypothesis');
            const metric = flags.get('metric');
            const actor = flags.get('actor');
            if (!baselineRunId || !variantRunId || !hypothesis || !metric || !actor) {
                console.error('adopt requires --baseline, --variant, --hypothesis, --metric, --actor');
                return 1;
            }
            const result = await adoptFlow({
                flowId,
                baselineRunId,
                variantRunId,
                hypothesis,
                metric,
                expectedEffect: flags.get('expected') ?? '',
                actor,
                evidence: {
                    source: 'test-derived',
                    refs: [baselineRunId, variantRunId],
                    date: new Date().toISOString(),
                    confidence: 'high',
                },
            });
            console.log(`Adopt ${flowId}: ${result.decision.toUpperCase()}`);
            console.log(`  Graph updated: ${result.graphUpdated}`);
            console.log(`  Comparison: delta=${result.comparison.durationDeltaMs}ms kindMismatch=${result.comparison.kindMismatch}`);
            if (result.error) console.log(`  Error: ${result.error}`);
            return result.success && result.decision === 'adopt' ? 0 : 1;
        }
        case 'ai-generate': {
            const surfaceId = positionals[0];
            const variantId = positionals[1];
            const prompt = flags.get('prompt');
            if (!surfaceId || !variantId || !prompt) {
                console.error('ai-generate requires <surfaceId> <variantId> --prompt <text>');
                return 1;
            }
            const { aiGenerateVariant, aiGenerateAndCreate } = await import('./ai-generate.js');
            const options = {
                surfaceId,
                prompt,
                variantId,
                contextId: flags.get('context'),
                fromVariant: flags.get('from'),
                target: flags.get('target') as TemplateTarget | undefined,
                maxCandidates: flags.has('max-candidates') ? Number(flags.get('max-candidates')) : undefined,
            };
            if (flags.has('create')) {
                const { variantId: createdId, result } = await aiGenerateAndCreate(options);
                console.log(`Created variant: ${createdId}`);
                console.log(`Confidence: ${result.selected?.confidence ?? 0}`);
                console.log(`Reasoning: ${result.selected?.reasoning ?? ''}`);
                for (const check of result.selected?.staticChecks ?? []) {
                    console.log(`  ${check.check}: ${check.passed ? 'PASS' : 'FAIL'} ${check.errors.join(', ')}`);
                }
                return result.selected?.staticChecks.every(c => c.passed) ? 0 : 1;
            } else {
                const result = await aiGenerateVariant(options);
                console.log(`Generated ${result.candidates.length} candidates for ${surfaceId}`);
                for (let i = 0; i < result.candidates.length; i++) {
                    const c = result.candidates[i]!;
                    console.log(`\n[${i + 1}]! confidence=${c.confidence.toFixed(2)}`);
                    console.log(`    template: ${c.variant.template ?? 'inherit'}`);
                    console.log(`    description: ${c.variant.description}`);
                    console.log(`    reasoning: ${c.reasoning}`);
                    for (const check of c.staticChecks) {
                        console.log(`    ${check.check}: ${check.passed ? 'PASS' : 'FAIL'} ${check.errors.join(', ')}`);
                    }
                }
                if (result.selected) {
                    console.log(`\nSelected: ${result.selected.variant.description} (confidence=${result.selected.confidence.toFixed(2)})`);
                }
                return 0;
            }
        }
        case 'predict': {
            const action = positionals[0];
            const { trainModel, loadModel, predictMetrics, rankVariantsByPrediction, filterVariantsByThreshold } = await import('./predict.js');
            
            switch (action) {
                case 'train': {
                    console.log('Training predictive model...');
                    try {
                        const model = trainModel();
                        console.log(`Model trained: ${model.trainingSamples} samples`);
                        console.log(`MAE: taskTimeMs=${model.mae.taskTimeMs.toFixed(0)}ms bundleSizeKb=${model.mae.bundleSizeKb.toFixed(1)}kb matchF1=${model.mae.matchF1.toFixed(3)} interactionCount=${model.mae.interactionCount.toFixed(1)} errorCount=${model.mae.errorCount.toFixed(1)}`);
                        console.log(`Features: ${model.featureNames.length}`);
                    } catch (e) {
                        console.error('Training failed:', (e as Error).message);
                        return 1;
                    }
                    return 0;
                }
                case 'predict': {
                    const journey = flags.get('journey');
                    const variant = flags.get('variant');
                    const theme = flags.get('theme') ?? 'default';
                    const viewport = flags.get('viewport') ?? 'desktop-1440';
                    const context = flags.get('context');
                    
                    if (!journey) {
                        console.error('predict requires --journey <id>');
                        return 1;
                    }
                    
                    const model = loadModel();
                    if (!model) {
                        console.error('No trained model found. Run `uisg predict train` first.');
                        return 1;
                    }
                    
                    const prediction = predictMetrics({ journey, variant, theme, viewport, context }, model);
                    console.log(`Prediction for ${journey}${variant ? `/${variant}` : ''} (${theme}/${viewport}):`);
                    console.log(`  taskTimeMs: ${prediction.taskTimeMs.toFixed(0)}ms`);
                    console.log(`  bundleSizeKb: ${prediction.bundleSizeKb.toFixed(1)}kb`);
                    console.log(`  matchF1: ${prediction.matchF1.toFixed(3)}`);
                    console.log(`  interactionCount: ${prediction.interactionCount}`);
                    console.log(`  errorCount: ${prediction.errorCount}`);
                    console.log(`  confidence: ${(prediction.confidence * 100).toFixed(1)}%`);
                    return 0;
                }
                case 'rank': {
                    const journey = flags.get('journey');
                    const theme = flags.get('theme') ?? 'default';
                    const viewport = flags.get('viewport') ?? 'desktop-1440';
                    const context = flags.get('context');
                    const variantList = flags.get('variants')?.split(',') ?? ['dense', 'compact', 'default'];
                    
                    if (!journey) {
                        console.error('rank requires --journey <id>');
                        return 1;
                    }
                    
                    const model = loadModel();
                    if (!model) {
                        console.error('No trained model found. Run `uisg predict train` first.');
                        return 1;
                    }
                    
                    const ranked = rankVariantsByPrediction(variantList, { journey, theme, viewport, context }, model);
                    console.log(`Ranked variants for ${journey} (${theme}/${viewport}):`);
                    for (let i = 0; i < ranked.length; i++) {
                        const { variant, prediction } = ranked[i]!;
                        console.log(`  ${i + 1}. ${variant}: taskTimeMs=${prediction.taskTimeMs.toFixed(0)}ms bundleSizeKb=${prediction.bundleSizeKb.toFixed(1)}kb matchF1=${prediction.matchF1.toFixed(3)} confidence=${(prediction.confidence * 100).toFixed(1)}%`);
                    }
                    return 0;
                }
                case 'filter': {
                    const journey = flags.get('journey');
                    const theme = flags.get('theme') ?? 'default';
                    const viewport = flags.get('viewport') ?? 'desktop-1440';
                    const context = flags.get('context');
                    const variantList = flags.get('variants')?.split(',') ?? ['dense', 'compact', 'default'];
                    const maxTaskTime = flags.has('max-task-time') ? Number(flags.get('max-task-time')) : undefined;
                    const maxBundle = flags.has('max-bundle') ? Number(flags.get('max-bundle')) : undefined;
                    const minF1 = flags.has('min-f1') ? parseFloat(flags.get('max-bundle')!) : undefined;
                    
                    if (!journey) {
                        console.error('filter requires --journey <id>');
                        return 1;
                    }
                    
                    const model = loadModel();
                    if (!model) {
                        console.error('No trained model found. Run `uisg predict train` first.');
                        return 1;
                    }
                    
                    const filtered = filterVariantsByThreshold(variantList, { journey, theme, viewport, context }, {
                        maxTaskTimeMs: maxTaskTime,
                        maxBundleSizeKb: maxBundle,
                        minMatchF1: minF1,
                    }, model);
                    
                    console.log(`Filtered variants for ${journey} (${theme}/${viewport}):`);
                    for (const variant of filtered) {
                        console.log(`  ${variant}`);
                    }
                    if (filtered.length === 0) {
                        console.log('  (none pass thresholds)');
                    }
                    return 0;
                }
                default:
                    console.error(`Unknown predict action: ${action ?? '(none)'}. Use: train, predict, rank, filter`);
                    return 1;
            }
        }
        case 'variants': {
            const [action, surfaceId, variantId, otherId] = positionals;
            const { listVariants, createVariant, promoteVariant, archiveVariant, diffVariants, exportVariants, rollbackVariant } =
                await import('./variants.js');
            switch (action) {
                case 'list': {
                    const variants = listVariants({ surface: flags.get('surface'), status: flags.get('status') as SurfaceVariantStatus | undefined });
                    if (!variants.length) { console.log('No variants'); return 0; }
                    for (const variant of variants) {
                        console.log(`${variant.surface}/${variant.id} [${variant.status}] ${variant.description}`);
                    }
                    return 0;
                }
                case 'create': {
                    if (!surfaceId || !variantId) { console.error('variants create requires <surfaceId> <variantId>'); return 1; }
                    const patch = flags.get('patch') ? JSON.parse(flags.get('patch')!) : {};
                    const record = createVariant(surfaceId, variantId, patch, flags.get('from'));
                    console.log(`Created ${record.surface}/${record.id}`);
                    return 0;
                }
                case 'promote': {
                    if (!surfaceId || !variantId) { console.error('variants promote requires <surfaceId> <variantId>'); return 1; }
                    const evidenceFile = flags.get('evidence');
                    if (!evidenceFile) { console.error('variants promote requires --evidence <file>'); return 1; }
                    const { readVariantEvidence } = await import('./evidenceGate.js');
                    const evidence = readVariantEvidence(evidenceFile);
                    const metrics = flags.get('metrics') ? JSON.parse(flags.get('metrics')!) : undefined;
                    const record = promoteVariant(surfaceId, variantId, { metrics, evidence });
                    console.log(`Promoted ${record.surface}/${record.id}`);
                    return 0;
                }
                case 'archive': {
                    if (!surfaceId || !variantId) { console.error('variants archive requires <surfaceId> <variantId>'); return 1; }
                    const record = archiveVariant(surfaceId, variantId);
                    console.log(`Archived ${record.surface}/${record.id}`);
                    return 0;
                }
                case 'rollback': {
                    if (!surfaceId || !variantId) { console.error('variants rollback requires <surfaceId> <variantId>'); return 1; }
                    const record = rollbackVariant(surfaceId, variantId);
                    console.log(`Rolled back ${record.surface}/${record.id}`);
                    return 0;
                }
                case 'diff': {
                    if (!surfaceId || !variantId || !otherId) { console.error('variants diff requires <surfaceId> <variantA> <variantB>'); return 1; }
                    const diff = diffVariants(surfaceId, variantId, otherId);
                    console.log(`Diff ${diff.surface}: ${diff.from} -> ${diff.to}`);
                    for (const change of diff.changes) {
                        console.log(`  ${change.field}: ${JSON.stringify(change.before)} -> ${JSON.stringify(change.after)}`);
                    }
                    return diff.changes.length ? 1 : 0;
                }
                case 'export': {
                    if (!surfaceId) { console.error('variants export requires <surfaceId>'); return 1; }
                    console.log(exportVariants(surfaceId, (flags.get('format') as 'md' | 'json') ?? 'md'));
                    return 0;
                }
                default:
                    console.error(`Unknown variants action: ${action ?? '(none)'}`);
                    return 1;
            }
        }
        case 'canonicalize': {
            const graph = loadGraph(flags);
            const canon = canonicalize(graph);
            const hash = graphHash(canon);
            console.log(`Canonical hash: ${hash}`);
            if (flags.has('check-roundtrip')) {
                const ok = roundTripTest(graph);
                console.log(`Round-trip test: ${ok ? 'PASS' : 'FAIL'}`);
                return ok ? 0 : 1;
            }
            const out = flags.get('out');
            if (out) {
                writeFileSync(resolve(ROOT, out), JSON.stringify(canon, null, 2) + '\n');
                console.log(`Written to ${out}`);
            } else {
                console.log(JSON.stringify(canon, null, 2));
            }
            return 0;
        }
        case 'check': {
            const graph = loadGraph(flags);
            const registryValidation = validateAgainstRegistry(graph, buildComponentRegistry());
            const graphTruthErrors = validateGraphTruth(graph);
            const readmeErrors = checkReadmeCounts(graph);
            const compositionErrors = COMPOSITIONS.flatMap(({ name, composition }) =>
                validateComposition(composition).map(error => `${name}: ${error}`)
            );
            const journeyIds = new Set(getAllJourneys().map(({ id }) => id));
            const findings = collectFindings(graph, getAllJourneys(), uiTestIds(), true);
            const sync = syncGraphWithCode(graph);
            // Run seeded regressions against the legacy graph fixture (same as test)
            const legacyGraphFile = resolve(ROOT, 'optimize/src/uisg/__fixtures__/legacy-graph.json');
            const legacyGraph = validateGraph(JSON.parse(readFileSync(legacyGraphFile, 'utf8'))).graph!;
            const regressions = runSeededRegressions(legacyGraph, loadRegressionCatalogue(), journeyIds);
            const roundtrip = roundTripTest(graph);
            const staleSkeleton = skeletonOutputs(buildSkeleton(graph)).filter(({ path, content }) => {
                const file = resolve(ROOT, path);
                return !existsSync(file) || readFileSync(file, 'utf8') !== content;
            }).map(({ path }) => path);
            const blocked = sync.proposals.filter(({ severity }) => severity !== 'info');
            const missed = regressions.filter(({ detected }) => !detected);
            const evidenceDir = getEvidenceDirSync();
            const unresolved = loadRuns().filter(
                run => !existsSync(resolve(ROOT, run.bundlePath)) && !existsSync(join(evidenceDir, run.runId, 'bundle.json'))
            );
            // Check generated types
            const currentSeamProps = existsSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'))
                ? readFileSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'), 'utf8')
                : '';
            const currentComponentMap = existsSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'))
                ? readFileSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'), 'utf8')
                : '';
            const currentSelectionData = existsSync(resolve(ROOT, 'ui/src/strategies/selectionData.ts'))
                ? readFileSync(resolve(ROOT, 'ui/src/strategies/selectionData.ts'), 'utf8')
                : '';
            const expectedSeamProps = emitSeamProps();
            const expectedComponentMap = emitComponentMap();
            const typesOutOfDate = currentSeamProps !== expectedSeamProps || currentComponentMap !== expectedComponentMap || currentSelectionData !== emitSelectionData();
            // Check generated surfaces parity (only flag non-deterministic as stale)
            const { checkAllParity } = await import('./codegen.js');
            const parityResults = checkAllParity(graph);
            const staleGenerated = parityResults
                .filter(r => !r.deterministic)
                .map(r => r.surfaceId);
            for (const stale of staleGeneratedSurfaces(graph)) {
                staleGenerated.push(stale.surfaceId);
                console.log(`  ⚠️ Stale generated artifacts: ${stale.surfaceId} (${stale.paths.join(', ')})`);
            }
            if (staleGenerated.length > 0) {
                console.log(`  ⚠️ Non-deterministic surfaces: ${staleGenerated.join(', ')}`);
            }
            const { listThemes, emitThemeCss, themeCssPath } = await import('./themes.js');
            const staleThemes = listThemes()
                .filter(theme => theme.id !== 'default')
                .filter(theme => {
                    const path = themeCssPath(theme.id);
                    return !existsSync(path) || readFileSync(path, 'utf8') !== emitThemeCss(theme.id, theme);
                })
                .map(theme => themeCssPath(theme.id));

            // Schema validation for doc/uisg/*.json
            const { validateContextProfiles, validateThemes, validateVariants, validatePolicy, validateMatrix } = await import('./validate.js');
            const schemaResults = [];
            for (const [file, validator] of [
                ['contexts.json', validateContextProfiles],
                ['themes.json', validateThemes],
                ['variants.json', validateVariants],
                ['policy.json', validatePolicy],
            ] as const) {
                try {
                    const content = JSON.parse(readFileSync(resolve(ROOT, `doc/uisg/${file}`), 'utf8'));
                    const result = validator(content);
                    if (!result.ok) {
                        schemaResults.push({ file, issues: result.issues });
                    }
                } catch (e) {
                    schemaResults.push({ file, issues: [{ severity: 'error' as const, code: 'read', message: String(e), ref: file }] });
                }
            }
            // Validate latest matrix file
            try {
                const { readdirSync } = await import('node:fs');
                const matrixFiles = readdirSync(resolve(ROOT, 'doc/uisg'))
                    .filter(f => f.startsWith('matrix-') && f.endsWith('.json') && !f.includes('cache'))
                    .sort()
                    .reverse();
                if (matrixFiles.length > 0) {
                    const content = JSON.parse(readFileSync(resolve(ROOT, `doc/uisg/${matrixFiles[0]}`), 'utf8'));
                    const result = validateMatrix(content);
                    if (!result.ok) {
                        schemaResults.push({ file: matrixFiles[0], issues: result.issues });
                    }
                }
            } catch {
                // ignore
            }

            // Compile check: typecheck the optimize and UI programs (see
            // commands/check.ts — `tsc` at the repo root checks nothing).
            let compileErrors: string[] = [];
            let compileErrorCount = 0;
            if (flags.has('compile')) {
                const { spawnSync } = await import('node:child_process');
                for (const pkg of ['@notention/optimize', '@notention/ui']) {
                    const result = spawnSync('pnpm', ['--filter', pkg, 'exec', 'tsc', '--noEmit', '--pretty', 'false'], { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' });
                    const lines = `${result.stdout ?? ''}\n${result.stderr ?? ''}`.split('\n').filter(l => l.includes('error TS'));
                    compileErrors.push(...lines.map(l => `[${pkg}] ${l.trim()}`));
                }
                compileErrorCount = compileErrors.length;
                compileErrors = compileErrors.slice(0, 20);
            }

            console.log(`  findings: ${findings.length}`);
            console.log(`  registry: ${registryValidation.ok ? 'consistent' : `${registryValidation.errors.length} errors`}`);
            for (const error of registryValidation.errors) console.log(`    ${error}`);
            console.log(`  graph truth: ${graphTruthErrors.length ? `${graphTruthErrors.length} errors` : 'consistent'}`);
            for (const error of graphTruthErrors) console.log(`    ${error}`);
            console.log(`  README counts: ${readmeErrors.length ? `${readmeErrors.length} errors` : 'current'}`);
            for (const error of readmeErrors) console.log(`    ${error}`);
            console.log(`  compositions: ${compositionErrors.length ? `${compositionErrors.length} errors` : 'valid'}`);
            for (const error of compositionErrors) console.log(`    ${error}`);
            console.log(`  sync warnings: ${blocked.length}`);
            console.log(`  seeded regressions: ${regressions.length - missed.length}/${regressions.length}`);
            console.log(`  unresolved run records: ${unresolved.length}`);
            console.log(`  skeleton artifacts: ${staleSkeleton.length ? `${staleSkeleton.length} stale` : 'current'}`);
            console.log(`  generated surfaces: ${staleGenerated.length ? `${staleGenerated.length} stale` : 'current'}`);
            console.log(`  theme css: ${staleThemes.length ? `${staleThemes.length} stale` : 'current'}`);
            console.log(`  round-trip: ${roundtrip ? 'PASS' : 'FAIL'}`);
            console.log(`  types: ${typesOutOfDate ? 'OUT OF DATE' : 'current'}`);
            console.log(`  schemas: ${schemaResults.length ? `${schemaResults.length} invalid` : 'valid'}`);
            for (const { file, issues } of schemaResults) {
                for (const iss of issues) console.log(`    ${file}: ${iss.code} - ${iss.message}`);
            }
            if (flags.has('compile')) {
                console.log(`  compile: ${compileErrorCount ? `${compileErrorCount} errors` : 'OK'}`);
                for (const err of compileErrors) console.log(`    ${err.trim()}`);
            }
            const failed = findings.length > 0 || !registryValidation.ok || graphTruthErrors.length > 0 || readmeErrors.length > 0 || compositionErrors.length > 0 || blocked.length > 0 || missed.length > 0 || unresolved.length > 0 || staleSkeleton.length > 0 || staleGenerated.length > 0 || staleThemes.length > 0 || !roundtrip || typesOutOfDate || schemaResults.length > 0 || compileErrors.length > 0;
            console.log(failed ? 'CHECK FAILED' : 'CHECK OK');
            return failed ? 1 : 0;
        }
        case 'regressions': {
            const graph = loadGraph(flags);
            const catalogue = loadRegressionCatalogue();
            const outcomes = runSeededRegressions(graph, catalogue, new Set(getAllJourneys().map(({ id }) => id)));
            for (const outcome of outcomes) {
                console.log(`  [${outcome.detected ? 'OK' : 'MISS'}] ${outcome.seedId} (${outcome.family}) -> ${outcome.expectedCode}`);
            }
            const missed = outcomes.filter(outcome => !outcome.detected);
            console.log(`Seeded regressions: ${outcomes.length - missed.length}/${outcomes.length} detected`);
            return missed.length ? 1 : 0;
        }
        case 'diff': {
            const [baseline, variant] = positionals;
            if (!baseline || !variant) { console.error('diff requires baseline and variant'); return 1; }
            const result = diffGraphsCommand({ baseline, variant, semanticOnly: flags.has('semantic') });
            printDiff(result);
            return result.semanticChanges.length > 0 ? 1 : 0;
        }
        case 'findings': {
            const markFixed = flags.get('mark-fixed');
            const by = flags.get('by');
            const run = flags.get('run');
            const verify = flags.get('verify');
            if (markFixed) {
                if (!by || !run) { console.error('--mark-fixed requires --by and --run'); return 1; }
                const finding = markFindingFixed(markFixed, by, run);
                if (finding) console.log(`Marked ${markFixed} as fixed`);
                else console.error(`Finding ${markFixed} not found`);
                return finding ? 0 : 1;
            }
            if (verify) {
                if (!run) { console.error('--verify requires --run'); return 1; }
                const finding = verifyFinding(verify, run);
                if (finding) console.log(`Verified ${verify}`);
                else console.error(`Finding ${verify} not found`);
                return finding ? 0 : 1;
            }
            const findings = loadFindings();
            console.log(`Findings (${findings.length}):`);
            for (const f of findings) {
                console.log(`  [${f.severity}] ${f.id} ${f.issue} (${f.status})`);
            }
            return 0;
        }
        case 'runs': {
            const runs = loadRuns();
            if (flags.has('repair')) {
                const evidenceDir = getEvidenceDirSync();
                let repaired = 0;
                const resolved = [];
                const unresolved = [];
                for (const run of runs) {
                    if (existsSync(resolve(ROOT, run.bundlePath))) { resolved.push(run); continue; }
                    const candidate = join(evidenceDir, run.runId, 'bundle.json');
                    if (existsSync(candidate)) {
                        repaired += 1;
                        resolved.push({ ...run, bundlePath: candidate });
                    } else {
                        unresolved.push(run);
                    }
                }
                const unresolvedFile = resolve(ROOT, 'doc/uisg/runs.unresolved.jsonl');
                const previous = existsSync(unresolvedFile)
                    ? readFileSync(unresolvedFile, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line))
                    : [];
                const quarantined = [...new Map([...previous, ...unresolved].map((run: { runId: string }) => [run.runId, run])).values()];
                writeFileSync(resolve(ROOT, 'doc/uisg/runs.jsonl'), resolved.map(run => JSON.stringify(run)).join('\n') + '\n');
                writeFileSync(unresolvedFile, quarantined.map(run => JSON.stringify(run)).join('\n') + '\n');
                console.log(`Repaired ${repaired}/${runs.length} run bundle paths; quarantined ${unresolved.length}`);
                return 0;
            }
            console.log(`Recent runs (${runs.length}):`);
            for (const r of runs.slice(-10).reverse()) {
                console.log(`  ${r.runId} ${r.flowId} ${r.status} ${r.timestamp}`);
            }
            return 0;
        }
        case 'types': {
            if (flags.has('check')) {
                const currentSeamProps = existsSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'))
                    ? readFileSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'), 'utf8')
                    : '';
                const currentComponentMap = existsSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'))
                    ? readFileSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'), 'utf8')
                    : '';
                const currentSelectionData = existsSync(resolve(ROOT, 'ui/src/strategies/selectionData.ts'))
                    ? readFileSync(resolve(ROOT, 'ui/src/strategies/selectionData.ts'), 'utf8')
                    : '';
                const expectedSeamProps = emitSeamProps();
                const expectedComponentMap = emitComponentMap();
                const expectedSelectionData = emitSelectionData();
                let failed = false;
                if (currentSeamProps !== expectedSeamProps) {
                    console.error('seamProps.ts is out of date');
                    failed = true;
                }
                if (currentComponentMap !== expectedComponentMap) {
                    console.error('componentMap.ts is out of date');
                    failed = true;
                }
                if (currentSelectionData !== expectedSelectionData) {
                    console.error('selectionData.ts is out of date');
                    failed = true;
                }
                if (failed) {
                    console.log('Run "pnpm uisg types" to regenerate');
                    return 1;
                }
                console.log('seamProps.ts, componentMap.ts and selectionData.ts are up to date');
                return 0;
            }
            writeSeamProps();
            writeComponentMap();
            writeSelectionData();
            console.log('Generated seamProps.ts, componentMap.ts and selectionData.ts');
            return 0;
        }
        case 'seam-props': {
            if (flags.has('check')) {
                const current = existsSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'))
                    ? readFileSync(resolve(ROOT, 'ui/src/strategies/seamProps.ts'), 'utf8')
                    : '';
                const expected = emitSeamProps();
                if (current !== expected) {
                    console.error('seamProps.ts is out of date');
                    return 1;
                }
                console.log('seamProps.ts is up to date');
                return 0;
            }
            writeSeamProps();
            console.log('Generated seamProps.ts');
            return 0;
        }
        case 'component-map': {
            if (flags.has('check')) {
                const current = existsSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'))
                    ? readFileSync(resolve(ROOT, 'ui/src/strategies/componentMap.ts'), 'utf8')
                    : '';
                const expected = emitComponentMap();
                if (current !== expected) {
                    console.error('componentMap.ts is out of date');
                    return 1;
                }
                console.log('componentMap.ts is up to date');
                return 0;
            }
            writeComponentMap();
            console.log('Generated componentMap.ts');
            return 0;
        }
        case 'optimize': {
            return runOptimizePipeline(flags);
        }
        default:
            console.error(`Unknown command: ${command}\n${USAGE}`);
            return 1;
    }
}

interface StageResult {
    status: 'ok' | 'error';
    durationMs: number;
    error?: string | undefined;
    surfaces?: number | undefined;
    strategies?: number | undefined;
    generated?: number | undefined;
    totalTargets?: number | undefined;
}

interface PipelineResults {
    timestamp: string;
    stages: Record<string, StageResult>;
    totalDurationMs: number;
    context?: string | undefined;
}

async function runOptimizePipeline(flags: Map<string, string>): Promise<number> {
    const dryRun = flags.has('dry-run');
    const changed = flags.has('changed');
    const json = flags.has('json');
    const contextId = flags.get('context');
    
    let contextProfile = null;
    if (contextId) {
        const { getProfile } = await import('./contexts.js');
        contextProfile = getProfile(contextId);
        if (!contextProfile) {
            console.error(`Context profile "${contextId}" not found`);
            return 1;
        }
        console.log(`Using context profile: ${contextProfile.name} (${contextProfile.id})`);
    }
    
    console.log('=== UISG Optimize Pipeline ===');
    const startTime = Date.now();
    
    const results: PipelineResults = {
        timestamp: new Date().toISOString(),
        stages: {},
        totalDurationMs: 0,
        context: contextProfile?.id ?? 'default',
    };
    
    // Stage 1: Types
    console.log('\n[1/4] Generating types (seamProps + componentMap)...');
    const typesStart = Date.now();
    try {
        writeSeamProps();
        writeComponentMap();
        results.stages.types = { status: 'ok', durationMs: Date.now() - typesStart };
        console.log('  ✓ seamProps.ts');
        console.log('  ✓ componentMap.ts');
    } catch (e) {
        results.stages.types = { status: 'error', error: String(e), durationMs: Date.now() - typesStart };
        console.error('  ✗ Types generation failed:', e);
        return 1;
    }
    
    // Stage 2: Scan
    console.log('\n[2/4] Scanning codebase...');
    const scanStart = Date.now();
    try {
        const scanResult = scanAll();
        if (!dryRun) {
            const { writeFileSync } = await import('node:fs');
            writeFileSync(resolve(ROOT, 'doc/uisg/scan.json'), JSON.stringify(scanResult, null, 2));
        }
        results.stages.scan = { 
            status: 'ok', 
            durationMs: Date.now() - scanStart,
            surfaces: scanResult.surfaces.length,
            strategies: scanResult.strategies.length,
        };
        console.log(`  ✓ ${scanResult.surfaces.length} surfaces, ${scanResult.strategies.length} strategies`);
    } catch (e) {
        results.stages.scan = { status: 'error', error: String(e), durationMs: Date.now() - scanStart };
        console.error('  ✗ Scan failed:', e);
        return 1;
    }
    
    // Stage 3: Generate
    console.log('\n[3/4] Generating surfaces...');
    const genStart = Date.now();
    try {
        const graph = loadGraph(flags);
        const surfaces = graph.nodes.filter(n => n.type === 'surface' && !n.seam) as any[];
        
        let targets = surfaces.filter(s => s.status === 'implemented' || s.status === 'partial' || s.status === 'planned');
        
        if (changed) {
            // Only generate surfaces where source has changed since last generation
            const { checkAllParity } = await import('./codegen.js');
            const parityResults = checkAllParity(graph);
            const changedSurfaceIds = parityResults
                .filter(r => !r.deterministic)
                .map(r => r.surfaceId);
            targets = targets.filter(s => changedSurfaceIds.includes(s.id));
            console.log(`  Changed surfaces: ${changedSurfaceIds.join(', ') || 'none'}`);
        }
        
        // Apply context profile filtering
        if (contextProfile) {
            const profileStrategies = new Set<string>();
            // In a real implementation, this would filter by strategy compatibility with the context
            // For now, we just log the context dimensions
            console.log(`  Context: ${contextProfile.viewport} / ${contextProfile.theme} / ${contextProfile.modality} / profile=${contextProfile.profile}`);
            console.log(`  A11y constraints: ${contextProfile.a11yConstraints.join(', ') || 'none'}`);
        }
        
        let generated = 0;
        if (!dryRun) {
            for (const surface of targets) {
                try {
                    generateSurface(surface, graph, { target: 'react' });
                    generated++;
                } catch (e) {
                    console.error(`  ✗ ${surface.id}: ${e}`);
                }
            }
        } else {
            generated = targets.length;
            console.log(`  Would generate ${targets.length} surface(s)`);
        }
        
        results.stages.generate = { 
            status: 'ok', 
            durationMs: Date.now() - genStart,
            generated,
            totalTargets: targets.length,
        };
        console.log(`  ✓ ${generated} surface(s) generated`);
    } catch (e) {
        results.stages.generate = { status: 'error', error: String(e), durationMs: Date.now() - genStart };
        console.error('  ✗ Generation failed:', e);
        return 1;
    }
    
    // Stage 4: Check
    console.log('\n[4/4] Running verification checks...');
    const checkStart = Date.now();
    try {
        const { spawnSync } = await import('node:child_process');
        const checkResult = spawnSync('pnpm', ['uisg:check'], { cwd: ROOT, stdio: 'inherit', encoding: 'utf8' });
        if (checkResult.status !== 0) {
            throw new Error(`uisg:check failed with exit code ${checkResult.status}`);
        }
        results.stages.check = { status: 'ok', durationMs: Date.now() - checkStart };
        console.log('  ✓ uisg:check passed');
    } catch (e) {
        results.stages.check = { status: 'error', error: String(e), durationMs: Date.now() - checkStart };
        console.error('  ✗ Check failed:', e);
        return 1;
    }
    
    const totalDuration = Date.now() - startTime;
    results.totalDurationMs = totalDuration;
    
    if (!dryRun) {
        const { writeFileSync } = await import('node:fs');
        writeFileSync(resolve(ROOT, 'doc/uisg/optimize-summary.json'), JSON.stringify(results, null, 2));
        console.log('\n📄 Summary written to doc/uisg/optimize-summary.json');
    }
    
    if (json) {
        console.log('\n' + JSON.stringify(results, null, 2));
    }
    
    console.log(`\n✅ Pipeline completed in ${totalDuration}ms`);
    return 0;
}

main().then(code => {
    process.exitCode = code;
}).catch(e => {
    console.error(`Fatal: ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
});