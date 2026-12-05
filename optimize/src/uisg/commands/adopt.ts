/**
 * UISG Adopt Command
 * Compare bundles, update lifecycle, record decision
 */

import { ROOT } from '../paths.js';
import { adoptFlow } from '../adopt.js';
import type { Flags } from './sharedTypes.js';

export async function runAdopt(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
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