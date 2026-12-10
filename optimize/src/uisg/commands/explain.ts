/**
 * UISG Explain + Changelog Commands (TODO46 §3.8)
 * Answer from committed artifacts alone: graph.json + decision-*.json + decisions.jsonl.
 */

import { ROOT } from '../paths.js';
import { loadGraph } from '../cliUtils.js';
import { buildChangelog, explainSurface, formatExplanation, loadDecisionResults } from '../explain.js';
import { loadDecisions, loadVariantPromotionRecords } from '../records.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

export async function runExplain(
    flags: Flags,
    positionals: string[],
    _dry: boolean,
    json: boolean
): Promise<number> {
    const [surfaceId] = positionals;
    if (!surfaceId) { console.error('explain requires <surfaceId>'); return 1; }
    const graph = loadGraph(flags);
    const explanation = explainSurface(graph, surfaceId, loadDecisionResults(), loadVariantPromotionRecords());
    console.log(json ? JSON.stringify(explanation, null, 2) : formatExplanation(explanation));
    return 0;
}

export async function runChangelog(
    flags: Flags,
    _positionals: string[],
    _dry: boolean,
    _json: boolean
): Promise<number> {
    const markdown = buildChangelog(loadDecisions() as unknown as Array<Record<string, unknown>>);
    const out = flags.get('out');
    if (out) {
        writeFileSync(resolve(ROOT, out), markdown);
        console.log(`Wrote ${out}`);
    } else {
        console.log(markdown);
    }
    return 0;
}
