/**
 * UISG Command Helpers
 * Shared functions extracted from cli.ts for use by extracted commands
 */

import { ROOT } from './paths.js';
import { loadGraph, type UisgGraph } from './cliUtils.js';
import { flowToJourney } from './toJourney.js';
import { buildComponentRegistry, validateAgainstRegistry } from './registry.js';
import { emitManifest } from './manifest.js';
import { generateTestFile } from '../journeyFileGenerator.js';
import { getJourney } from '../registry.js';
import { createRunId, runOptimizeTest, runOptimizeTestAsync, type RunOptions } from '../runner.js';
import { appendRunRecord } from './records.js';
import { getEvidenceDirSync } from '@notention/core/constants/paths.js';
import { join } from 'node:path';
import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { JourneySpec } from '../journey.js';

export { createRunId, runOptimizeTest, runOptimizeTestAsync, appendRunRecord };
export type { RunOptions };

let _cachedTestIds: Set<string> | null = null;

export function uiTestIdsCached(): Set<string> {
    if (_cachedTestIds) return _cachedTestIds;
    
    const ids = new Set<string>();
    const walk = (dir: string) => {
        for (const entry of require('node:fs').readdirSync(dir, { withFileTypes: true })) {
            const path = require('node:path').join(dir, entry.name);
            if (entry.isDirectory()) walk(path);
            else if (/\.tsx?$/.test(entry.name)) {
                const source = readFileSync(path, 'utf8');
                for (const [, id] of source.matchAll(/data-testid="([^"]+)"/g)) ids.add(id);
                for (const [, id] of source.matchAll(/\btestId="([^"]+)"/g)) ids.add(id);
            }
        }
    };
    walk(resolve(ROOT, 'ui/src'));
    _cachedTestIds = ids;
    return ids;
}

export function compileFlow(flowId: string, flags: Map<string, string>): JourneySpec {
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

export function emitTest(spec: JourneySpec, flags: Map<string, string>): string {
    const file = resolve(ROOT, 'ui/test/optimize', `${spec.id}.journey.ts`);
    if (existsSync(file) && !flags.has('force')) throw new Error(`${file} exists; pass --force to overwrite`);
    writeFileSync(file, generateTestFile(spec));
    return file;
}

export function buildOptimize(): number {
    console.log('Building @notention/optimize (Playwright resolves dist)...');
    const { spawnSync } = require('node:child_process');
    return spawnSync('pnpm', ['--filter', '@notention/optimize', 'build'], { cwd: ROOT, stdio: 'inherit' }).status ?? 1;
}

export function journeyTestFile(id: string): string {
    return resolve(ROOT, 'ui/test/optimize', `${id}.journey.ts`);
}

export function grepFor(id: string): string {
    return `(?:^|\\s)${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`;
}

export function dimensionEnv(flags: Map<string, string>): Record<string, string> {
    const env: Record<string, string> = {};
    const viewport = flags.get('viewport');
    const theme = flags.get('theme');
    if (viewport) env.NOTENTION_VIEWPORT = viewport;
    if (theme) env.NOTENTION_THEME = theme;
    return env;
}