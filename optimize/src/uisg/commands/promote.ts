/**
 * UISG Promote Command (TODO46 U5): one-command promotion.
 * `uisg promote <surfaceId>/<variantId> [--decision <ts>]` wraps
 * promoteVariant + types/skeleton regeneration + check, so forgetting a
 * regen fails inside the command instead of at the next `uisg check`.
 */

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ROOT } from '../paths.js';
import { loadGraph } from '../cliUtils.js';
import { decisionFileFor, latestDecisionFile, type DecisionResult } from '../decide.js';
import { promoteVariant } from '../variants.js';
import { writeSeamProps } from '../seamProps.js';
import { writeComponentMap } from '../componentMap.js';
import { writeSelectionData } from '../selectionData.js';
import { writeSkeletonOutputs } from '../skeleton.js';
import { runCheck } from './check.js';
import type { EffectRisk } from '../evidenceGate.js';
import type { Flags } from './sharedTypes.js';

export async function runPromote(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const target = positionals[0];
    const [surface, variant] = target?.split('/') ?? [];
    if (!surface || !variant) {
        console.error('promote requires <surfaceId>/<variantId>');
        return 1;
    }
    const file = flags.get('decision')
        ? decisionFileFor(flags.get('decision')!)
        : latestDecisionFile()
            ? resolve(ROOT, 'doc/uisg', latestDecisionFile()!)
            : undefined;
    if (!file || !existsSync(file)) {
        console.error(`Decision file not found: ${file ?? '(none)'}`);
        return 1;
    }
    const decision = JSON.parse(readFileSync(file, 'utf8')) as DecisionResult;
    const entry = decision.decisions.find(d => d.surface === surface && d.variant === variant);
    if (!entry) {
        console.error(`${surface}/${variant} has no entry in ${file} (decision ${decision.runId})`);
        return 1;
    }
    if (entry.status !== 'PASS') {
        console.error(`${surface}/${variant} is ${entry.status}, not PASS: ${[...entry.hardGateFailures, ...entry.evidenceReasons].join('; ')}`);
        return 1;
    }
    if (dry) {
        console.log(`Dry run: would promote ${surface}/${variant} from decision ${decision.runId}, regen types+skeleton, then check`);
        return 0;
    }

    // Same risk resolution as decide/auto-promote: graph `risk`, else the
    // reversible presentation default.
    const graph = loadGraph(flags);
    const risk = (graph.nodes.find(n => n.id === surface) as { risk?: string } | undefined)?.risk;
    const effectRisk: EffectRisk = (risk === 'normal' || risk === 'caution'
        || risk === 'destructive' || risk === 'consequential') ? risk : 'normal';

    try {
        promoteVariant(surface, variant, {
            metrics: entry.metrics ? {
                bundleKb: entry.metrics.bundleSizeKb,
                f1: entry.metrics.matchF1,
                taskTimeMs: entry.metrics.taskTimeMs,
            } : undefined,
            evidence: entry.evidence,
            effectRisk,
        });
    } catch (e) {
        console.error(`Promotion denied for ${surface}/${variant}: ${e instanceof Error ? e.message : String(e)}`);
        return 1;
    }
    console.log(`Promoted ${surface}/${variant} (decision ${decision.runId})`);

    writeSeamProps();
    writeComponentMap();
    writeSelectionData();
    const { files } = writeSkeletonOutputs(flags);
    console.log(`Regenerated types + ${files.length} skeleton output(s); running check...`);
    return runCheck(flags, [], dry, json);
}
