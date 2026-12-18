/**
 * UISG Check Command
 * Gate: validate, analyze --strict, sync, regressions, round-trip, types, schemas; --compile runs tsc --noEmit
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph, uiTestIds, type UisgFlow } from '../cliUtils.js';
import { validateAgainstRegistry, buildComponentRegistry } from '../registry.js';
import { validateGraph } from '../validate.js';
import { validateGraphTruth, checkReadmeCounts } from '../sync.js';
import { collectFindings } from '../analyze.js';
import { journeyLinkIds } from '../journeyLinks.js';
import { syncGraphWithCode } from '../sync.js';
import { buildSkeleton, skeletonOutputs } from '../skeleton.js';
import { staleGeneratedSurfaces } from '../codegen.js';
import { COMPOSITIONS, validateComposition } from '../compose.js';
import { loadRuns, loadFindings, variantPromotionKeys } from '../records.js';
import { getEvidenceDirSync } from '@notention/core/constants/paths';
import { getAllJourneys } from '../../registry.js';
import { getAllJourneyIds } from '../../journeyRegistry.js';
import { loadRegressionCatalogue, runSeededRegressions } from '../regressions.js';
import { roundTripTest } from '../canonicalize.js';
import { emitSeamProps, loadGeneratedDefinitions } from '../seamProps.js';
import { emitComponentMap } from '../componentMap.js';
import { emitSelectionData } from '../selectionData.js';
import { checkAllParity } from '../codegen.js';
import { listThemes, emitThemeCss, themeCssPath } from '../themes.js';
import { validateContextProfiles, validateThemes, validateVariants, validatePolicy, validateMatrix } from '../validate.js';
import { findDeadModules } from '../deadModules.js';
import { variantsExportStale } from '../variants.js';
import { validateSeamRefs } from '../seamRefs.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export async function runCheck(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const graph = loadGraph(flags);
    const registryValidation = validateAgainstRegistry(graph, buildComponentRegistry());
    
    // Check for orphan journeys: journey IDs in registry not linked to any flow in UISG graph
    const allJourneyIds = getAllJourneyIds();
    const uisgJourneyIds = new Set(
        graph.nodes
            .filter((n): n is UisgFlow => n.type === 'flow' && 'journey' in n && !!n.journey)
            .map(n => n.journey!)
    );
    const orphanJourneys = allJourneyIds.filter(id => !uisgJourneyIds.has(id));
    if (orphanJourneys.length > 0) {
        console.log(`  ⚠️ Orphan journeys (in registry but not linked to UISG flow): ${orphanJourneys.join(', ')}`);
    }
    
    const graphTruthErrors = validateGraphTruth(graph);
    const readmeErrors = checkReadmeCounts(graph);
    const compositionErrors = COMPOSITIONS.flatMap(({ name, composition }) =>
        validateComposition(composition).map(error => `${name}: ${error}`)
    );
    const journeyIds = journeyLinkIds();
    const decisionRecords = variantPromotionKeys();
    const findings = collectFindings(graph, getAllJourneys(), uiTestIds(), true, decisionRecords);
    const variantAuditIssues = findings.filter(f => f.issue === 'variant-cap-exceeded' || f.issue === 'promoted-without-decision');
    const sync = syncGraphWithCode(graph);
    
    // Run seeded regressions against the legacy graph fixture
    const legacyGraphFile = resolve(ROOT, 'optimize/src/uisg/__fixtures__/legacy-graph.json');
    const legacyGraph = validateGraph(JSON.parse(readFileSync(legacyGraphFile, 'utf8'))).graph!;
    const regressions = runSeededRegressions(legacyGraph, loadRegressionCatalogue(), journeyIds, decisionRecords);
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
    
    // Check generated surfaces parity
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
    
    const staleThemes = listThemes()
        .filter(theme => theme.id !== 'default')
        .filter(theme => {
            const path = themeCssPath(theme.id);
            return !existsSync(path) || readFileSync(path, 'utf8') !== emitThemeCss(theme.id, theme);
        })
        .map(theme => themeCssPath(theme.id));

    // Dead-module audit (TODO46 U1) + generated variants export freshness (U2).
    const deadModules = findDeadModules(resolve(ROOT, 'optimize/src/uisg'),
        [resolve(ROOT, 'optimize/src'), resolve(ROOT, 'scripts')]);
    let variantsStale = false;
    try {
        variantsStale = variantsExportStale();
    } catch {
        variantsStale = true;
    }
    if (variantsStale) console.log('  ⚠️ variants.json export is stale (regenerate: any variants mutation, or syncVariants)');

    // Seam-layer registry of record (§3.6): seam/strategy refs must resolve.
    let seamIssues: string[] = [];
    try {
        const { seams, strategies } = loadGeneratedDefinitions();
        seamIssues = validateSeamRefs(graph, seams, strategies);
    } catch (e) {
        seamIssues = [`failed to load seam definitions: ${e instanceof Error ? e.message : String(e)}`];
    }

    // Variant bundle budget check: compare generated vs hand-built bundle sizes
    // from latest matrix run (P2.1: VariantMetrics.bundleKb budgets)
    let variantBudgetWarnings: string[] = [];
    try {
        const matrixFiles = readdirSync(resolve(ROOT, 'doc/uisg'))
            .filter(f => f.startsWith('matrix-') && f.endsWith('.json') && !f.includes('cache'))
            .map(f => ({ path: resolve(ROOT, 'doc/uisg', f), mtime: statSync(resolve(ROOT, 'doc/uisg', f)).mtimeMs }))
            .sort((a, b) => b.mtime - a.mtime);
        if (matrixFiles[0]) {
            const matrix = JSON.parse(readFileSync(matrixFiles[0].path, 'utf8'));
            const cells = matrix.cells ?? [];
            // Group by surface, compare generated vs hand-built
            const surfaceBudgets = new Map<string, { generated: number[]; handBuilt: number[] }>();
            for (const cell of cells) {
                const surfaceId = cell.surfaceId;
                if (!surfaceId) continue;
                const bundleKb = cell.metrics?.bundleSizeKb ?? 0;
                if (!bundleKb) continue;
                const entry = surfaceBudgets.get(surfaceId) ?? { generated: [], handBuilt: [] };
                // Heuristic: if journeyId contains 'generated' or surface is generated
                const isGenerated = cell.journeyId?.includes('generated') || cell.variant?.includes('generated');
                if (isGenerated) entry.generated.push(bundleKb);
                else entry.handBuilt.push(bundleKb);
                surfaceBudgets.set(surfaceId, entry);
            }
            for (const [surfaceId, budgets] of surfaceBudgets) {
                if (budgets.generated.length && budgets.handBuilt.length) {
                    const maxGen = Math.max(...budgets.generated);
                    const maxHb = Math.max(...budgets.handBuilt);
                    const ratio = maxGen / maxHb;
                    // Warn if generated is >2x hand-built
                    if (ratio > 2) {
                        variantBudgetWarnings.push(`${surfaceId}: generated ${maxGen}KB vs hand-built ${maxHb}KB (ratio ${ratio.toFixed(1)}x)`);
                    }
                }
            }
        }
    } catch {
        // ignore
    }

    // Schema validation for doc/uisg/*.json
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

    // Compile check: typecheck the optimize and UI programs (UI program
    // includes core/src via tsconfig paths). Run inside each package —
    // `tsc` at the repo root has no tsconfig and silently checks nothing.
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
    console.log(`  dead modules: ${deadModules.length ? `${deadModules.length} (${deadModules.join(', ')})` : '0'}`);
    console.log(`  seam refs: ${seamIssues.length ? `${seamIssues.length} issues` : 'OK'}`);
    for (const issue of seamIssues) console.log(`    ${issue}`);
    console.log(`  variant audit: ${variantAuditIssues.length ? `${variantAuditIssues.length} issues` : 'OK (cap 4, promoted-with-record)'}`);
    for (const f of variantAuditIssues) console.log(`    ${f.issue}: ${f.evidence.join(' ')}`);
    console.log(`  variants export: ${variantsStale ? 'STALE' : 'current'}`);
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
    if (variantBudgetWarnings.length > 0) {
        console.log(`  variant budgets: ${variantBudgetWarnings.length} warnings`);
        for (const w of variantBudgetWarnings) console.log(`    ${w}`);
    }
    const failed = findings.length > 0 || !registryValidation.ok || graphTruthErrors.length > 0 || readmeErrors.length > 0 || compositionErrors.length > 0 || blocked.length > 0 || missed.length > 0 || unresolved.length > 0 || staleSkeleton.length > 0 || staleGenerated.length > 0 || staleThemes.length > 0 || deadModules.length > 0 || variantsStale || seamIssues.length > 0 || !roundtrip || typesOutOfDate || schemaResults.length > 0 || compileErrors.length > 0;
    console.log(failed ? 'CHECK FAILED' : 'CHECK OK');
    return failed ? 1 : 0;
}