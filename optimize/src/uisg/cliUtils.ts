/**
 * UISG CLI - Shared Utilities
 * 
 * Common utilities used across CLI commands.
 */

import { existsSync, readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getEvidenceDirSync } from '@notention/core/constants/paths';
import { SEAM_ROLES } from '@notention/core/constants/seams';
import type { ParsedArgs, GraphCache, TestIdsCache } from './cliTypes.js';
import type { UisgGraph, UisgSurface, UisgFlow } from './types.js';
export type { UisgGraph, UisgSurface, UisgFlow } from './types.js';
import { ROOT } from './paths.js';
import { generateId } from '@notention/core';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ============================================================================
// Argument Parsing
// ============================================================================

/** Parse command line arguments into flags and positionals */
export function parseArgs(argv: string[]): ParsedArgs {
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

// ============================================================================
// Graph Loading with Caching
// ============================================================================

const _graphCache: GraphCache = { graph: null, path: null, mtime: 0 };

/** Load UISG graph from file with caching */
export function loadGraph(flags: Map<string, string>): UisgGraph {
    const file = resolve(ROOT, flags.get('graph') ?? 'doc/uisg/graph.json');
    try {
        const stat = statSync(file);
        if (_graphCache.graph && _graphCache.path === file && stat.mtimeMs <= _graphCache.mtime) {
            return _graphCache.graph;
        }
    } catch {
        // If we can't stat, don't use cache
    }
    const rawGraph = JSON.parse(readFileSync(file, 'utf8'));
    // Validation would be done by the caller if needed
    _graphCache.graph = rawGraph as UisgGraph;
    _graphCache.path = file;
    try {
        _graphCache.mtime = statSync(file).mtimeMs;
    } catch {
        _graphCache.mtime = Date.now();
    }
    return _graphCache.graph;
}

/** Save graph to file and invalidate cache */
export function saveGraph(graph: UisgGraph, file?: string): void {
    const targetFile = resolve(ROOT, file ?? 'doc/uisg/graph.json');
    writeFileSync(targetFile, JSON.stringify(graph, null, 2) + '\n');
    if (targetFile === resolve(ROOT, 'doc/uisg/graph.json')) {
        _graphCache.graph = null;
        _graphCache.path = null;
        _graphCache.mtime = 0;
    }
}

// ============================================================================
// Test ID Collection
// ============================================================================

const _testIdsCache: TestIdsCache = { ids: null };

/**
 * Collect all data-testid and testId values from UI source files.
 * The single scanner for every command (the cli.ts and commandHelpers
 * copies that used to disagree with this one are gone).
 *
 * Covers the shapes the UI actually writes:
 * - literals: `data-testid="x"`, `testId="x"`
 * - expressions: `data-testid={cond ? 'a' : 'b'}`, `data-testid={'x'}`
 * - templates: `` data-testid={`prefix-${id}`} `` — stored as `prefix*`
 *   (a template-family marker; journeyTargetDrift matches by prefix).
 */
export function uiTestIds(): Set<string> {
    if (_testIdsCache.ids) return _testIdsCache.ids;

    const ids = new Set<string>();
    const addExpression = (expr: string) => {
        for (const [, tpl] of expr.matchAll(/`([^`]*)`/g)) {
            const prefix = tpl!.split('${')[0];
            if (prefix) ids.add(tpl!.includes('${') ? `${prefix}*` : tpl!);
        }
        for (const m of expr.matchAll(/'([^']+)'|"([^"]+)"/g)) ids.add(m[1]! ?? m[2]!);
    };
    const walk = (dir: string) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const path = join(dir, entry.name);
            if (entry.isDirectory()) walk(path);
            else if (/\.tsx?$/.test(entry.name)) {
                const source = readFileSync(path, 'utf8');
                for (const [, id] of source.matchAll(/(?:data-testid|testId)="([^"]+)"/g)) ids.add(id!);
                for (const [, expr] of source.matchAll(/(?:data-testid|testId)=\{((?:[^{}]|\{[^{}]*\})*)\}/g)) addExpression(expr!);
            }
        }
    };
    walk(resolve(ROOT, 'ui/src'));
    _testIdsCache.ids = ids;
    return ids;
}

// ============================================================================
// Dimension Environment
// ============================================================================

/** Build environment object for dimension flags */
export function dimensionEnv(flags: Map<string, string>): Record<string, string> {
    const env: Record<string, string> = {};
    if (flags.has('viewport')) env.NOTENTION_VIEWPORT = flags.get('viewport')!;
    if (flags.has('theme')) env.NOTENTION_THEME = flags.get('theme')!;
    if (flags.has('profile')) env.NOTENTION_PROFILE = flags.get('profile')!;
    if (flags.has('context')) env.NOTENTION_CONTEXT = flags.get('context')!;
    return env;
}

/** Build grep pattern for journey test */
export function grepFor(journeyId: string): string {
    return journeyId.replace(/[:.]/g, '\\$&');
}

// ============================================================================
// Journey Test File Helpers
// ============================================================================

/** Get journey test file path */
export function journeyTestFile(journeyId: string): string {
    return resolve(ROOT, 'ui/test/optimize', `${journeyId}.journey.ts`);
}

/** Build optimize project */
export function buildOptimize(): number {
    const result = spawnSync('pnpm', ['build:optimize'], { cwd: ROOT, stdio: 'inherit', encoding: 'utf8' });
    return result.status ?? 1;
}

// ============================================================================
// Run Records
// ============================================================================

export function createRunId(): string {
    return generateId('run_');
}

export function appendRunRecord(record: any): void {
    const file = resolve(ROOT, 'doc/uisg/runs.jsonl');
    writeFileSync(file, JSON.stringify(record) + '\n', { flag: 'a' });
}

export function loadRuns(): any[] {
    const file = resolve(ROOT, 'doc/uisg/runs.jsonl');
    if (!existsSync(file)) return [];
    return readFileSync(file, 'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
}

export function loadFindings(): any[] {
    const file = resolve(ROOT, 'doc/uisg/findings.json');
    if (!existsSync(file)) return [];
    return JSON.parse(readFileSync(file, 'utf8'));
}

export function markFindingFixed(id: string, by: string, run: string): any | null {
    const findings = loadFindings();
    const finding = findings.find(f => f.id === id);
    if (!finding) return null;
    finding.status = 'fixed';
    finding.fixedBy = by;
    finding.fixedAt = new Date().toISOString();
    finding.fixedRun = run;
    writeFileSync(resolve(ROOT, 'doc/uisg/findings.json'), JSON.stringify(findings, null, 2));
    return finding;
}

export function verifyFinding(id: string, run: string): any | null {
    const findings = loadFindings();
    const finding = findings.find(f => f.id === id);
    if (!finding) return null;
    finding.status = 'verified';
    finding.verifiedBy = run;
    finding.verifiedAt = new Date().toISOString();
    writeFileSync(resolve(ROOT, 'doc/uisg/findings.json'), JSON.stringify(findings, null, 2));
    return finding;
}

// ============================================================================
// Common Imports Re-export
// ============================================================================

export { ROOT };
export { getEvidenceDirSync };
export { SEAM_ROLES };