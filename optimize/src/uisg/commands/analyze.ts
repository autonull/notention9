/**
 * UISG Analyze Command
 * Actionable findings (issue/evidence/impact/change)
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph, uiTestIds } from '../cliUtils.js';
import { analyzeGraph, journeyTargetDrift } from '../analyze.js';
import { getAllJourneys } from '../../registry.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

export async function runAnalyze(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
    const rawGraph = JSON.parse(readFileSync(file, 'utf8'));
    const graph = rawGraph as UisgGraph;
    const journeys = getAllJourneys();
    const journeyIds = new Set<string>(journeys.map(({ id }: { id: string }) => id));
    const findings = [...analyzeGraph(graph, { journeyIds }), ...journeyTargetDrift(journeys, uiTestIds())];
    const highFindings = findings.filter(f => f.severity === 'high');
    
    if (json) {
        console.log(JSON.stringify({ findings, highCount: highFindings.length }, null, 2));
    } else {
        for (const { severity, issue, evidence, impact, suggestedChange } of findings) {
            console.log(`[${severity}] ${issue}\n  evidence: ${evidence.join(', ')}\n  impact: ${impact}\n  change: ${suggestedChange}`);
        }
        console.log(`${findings.length} finding(s)${highFindings.length ? ` (${highFindings.length} high)` : ''}`);
    }
    
    return flags.has('strict') && highFindings.length > 0 ? 1 : 0;
}