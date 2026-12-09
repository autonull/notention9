/**
 * UISG Matrix Command
 * Run journeys across contexts x themes x viewports x variants; write matrix report
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { buildSkeleton, skeletonJourneyFlows, ensureSkeletonJourney } from '../skeleton.js';
import { getJourney } from '../../registry.js';
import { listThemes } from '../themes.js';
import { listProfiles as listContextProfiles } from '../contexts.js';
import { buildMatrixCells, runMatrix, writeMatrixReport, type MatrixConfig, type MatrixJourney, estimateMatrixDuration, getAffectedMatrixCells } from '../matrix.js';
import { createRunId, appendRunRecord, grepFor, dimensionEnv, buildOptimize, journeyTestFile, runOptimizeTestAsync, emitTest } from '../commandHelpers.js';
import { collectBundleMetrics, collectRuntimeMetrics } from '../metrics.js';
import { getEvidenceDirSync } from '@notention/core/constants/paths';
import { join } from 'node:path';
import { cpus } from 'node:os';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

export async function runMatrixCmd(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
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
        // Check if journey test file exists in optimize project (ui/test/optimize/)
        const journeyTestExists = flowJourney && existsSync(journeyTestFile(flowJourney));
        const handId = journeyTestExists ? flowJourney : undefined;
        const journeyVariants: Array<{ id: string; profile: string }> = [];
        if (handId) journeyVariants.push({ id: handId, profile: 'hand-built' });
        // Generate skeleton journey for any flow without a hand-built journey test file
        if (!handId) {
            const preview = ensureSkeletonJourney(flowId, graph);
            if (preview) {
                // Emit skeleton journey test file to disk if not exists
                const testFile = journeyTestFile(preview.id);
                if (!existsSync(testFile)) {
                    emitTest(preview, new Map());
                }
                journeyVariants.push({ id: preview.id, profile: 'generated' });
            }
        }
        if (!journeyVariants.length) { console.log(`SKIP ${flowId} (no registered journey)`); continue; }
        for (const variant of journeyVariants.filter(v => !profiles || profiles.includes(v.profile))) {
            journeys.push({ flowId, journey: variant.id, profile: variant.profile });
        }
    }

    // Apply affected filter if requested
    if (flags.has('affected')) {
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
        const status = await buildOptimize();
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
            // Run Playwright E2E tests - select project based on viewport
            // Desktop viewports use 'optimize' project (journey tests in ui/test/optimize/)
            // Mobile viewports use 'mobile' project (journey tests in ui/test/journeys/*.mobile.spec.ts)
            const project = cell.viewport.startsWith('mobile') ? 'mobile' : 'optimize';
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
                project,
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
        const bundlePath = skipPlaywright ? '' : join(getEvidenceDirSync(), runId, 'bundle.json');
        // Populate cell metrics from the run bundle (bundle-size / load-time /
        // settings-task-time graph metrics read these via collectGraphMetrics).
        let metrics: Record<string, number> | undefined;
        if (bundlePath && existsSync(bundlePath)) {
            const [bundle, runtime] = await Promise.all([
                collectBundleMetrics(bundlePath),
                collectRuntimeMetrics(bundlePath),
            ]);
            metrics = {...bundle, ...runtime};
        }
        return { status: status === 0 ? 'passed' : 'failed', runId, bundlePath, metrics };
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