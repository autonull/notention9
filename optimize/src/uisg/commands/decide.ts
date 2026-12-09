/**
 * UISG Decide Command
 * Evaluate variants against policy; no human evidence stays candidate
 */

import { ROOT } from '../paths.js';
import { loadGraph, type UisgGraph } from '../cliUtils.js';
import { loadMatrixResult } from '../report.js';
import { decide } from '../decide.js';
import type { EffectRisk } from '../evidenceGate.js';
import type { Flags } from './sharedTypes.js';
import { resolve } from 'node:path';
import { readFileSync, existsSync } from 'node:fs';

export async function runDecide(
    flags: Flags,
    positionals: string[],
    dry: boolean,
    json: boolean
): Promise<number> {
    const matrixFile = flags.get('matrix');
    const baselineFile = flags.get('baseline');
    const policyFile = flags.get('policy');
    if (!matrixFile) { console.error('decide requires --matrix <file>'); return 1; }
    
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
        ? (await import('../evidenceGate.js')).readEvidenceManifest(evidenceFile)
        : {};
    // Surface-variant decisions need graph risk/default metadata (P1.4).
    const graph = loadGraph(flags);
    const surfaceRisks: Record<string, EffectRisk> = {};
    const surfaceDefaults: Record<string, string> = {};
    for (const node of graph.nodes) {
        if (node.type !== 'surface') continue;
        const risk = (node as { risk?: string }).risk;
        if (risk === 'normal' || risk === 'caution' || risk === 'destructive' || risk === 'consequential') {
            surfaceRisks[node.id] = risk;
        }
        const dflt = (node as { defaultVariant?: string }).defaultVariant;
        if (dflt) surfaceDefaults[node.id] = dflt;
    }
    const decision = decide(matrixResult, baselineResult, policyFile, evidence, { surfaceRisks, surfaceDefaults });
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