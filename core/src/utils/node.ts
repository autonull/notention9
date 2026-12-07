/**
 * Node.js-only Utilities
 * File system and path helpers (Node.js only)
 */

import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { StorageError, StorageCorruptionError } from './errors/index.js';

// ============================================================================
// Node.js-only Utilities
// ============================================================================

const isNode = typeof process !== 'undefined' && process.versions?.node;

/** Get project root directory - finds the workspace root by looking for pnpm-workspace.yaml */
export function getProjectRoot(importMetaUrl: string): string {
    if (!isNode) throw new Error('getProjectRoot only available in Node.js');
    const startDir = dirname(fileURLToPath(importMetaUrl));
    let currentDir = startDir;
    while (currentDir !== dirname(currentDir)) {
        try { if (existsSync(join(currentDir, 'pnpm-workspace.yaml'))) return currentDir; } catch {}
        currentDir = dirname(currentDir);
    }
    return resolve(dirname(fileURLToPath(importMetaUrl)), '..', '..');
}

/** Resolve path relative to project root */
export function resolveProjectPath(importMetaUrl: string, ...segments: string[]): string {
    if (!isNode) throw new Error('resolveProjectPath only available in Node.js');
    return join(getProjectRoot(importMetaUrl), ...segments);
}

/** Standard generated directory path */
export function getGeneratedDir(importMetaUrl: string): string {
    if (!isNode) throw new Error('getGeneratedDir only available in Node.js');
    return resolveProjectPath(importMetaUrl, 'core', 'src', 'schemas', 'generated');
}

/** Standard seam definitions file path */
export function getSeamDefinitionsPath(importMetaUrl: string): string {
    if (!isNode) throw new Error('getSeamDefinitionsPath only available in Node.js');
    return join(getGeneratedDir(importMetaUrl), 'seam-definitions.json');
}

/** Standard case manifest file path */
export function getCaseManifestPath(importMetaUrl: string): string {
    if (!isNode) throw new Error('getCaseManifestPath only available in Node.js');
    return resolveProjectPath(importMetaUrl, 'data', 'eval', 'cases', 'manifest.json');
}

/** Read and parse JSON file */
export function readJsonFile<T>(filePath: string): T {
    if (!isNode) throw new Error('readJsonFile only available in Node.js');
    if (!existsSync(filePath)) throw new StorageCorruptionError(`File not found: ${filePath}`, filePath);
    const content = readFileSync(filePath, 'utf-8');
    try { return JSON.parse(content) as T; }
    catch (e) { throw new StorageCorruptionError(`Failed to parse JSON: ${filePath}`, filePath, { cause: e }); }
}

/** Write JSON file with directory creation */
export function writeJsonFile(filePath: string, data: unknown): void {
    if (!isNode) throw new Error('writeJsonFile only available in Node.js');
    const dir = dirname(filePath);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}