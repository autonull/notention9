/**
 * Common Utilities (Unified)
 * Platform-agnostic helpers for hashing, canonicalization, ID generation, etc.
 * Node.js and Browser implementations are provided via conditional exports.
 */

import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { StorageError, StorageCorruptionError } from './errors/index.js';

// ============================================================================
// Platform Detection
// ============================================================================

const isNode = typeof process !== 'undefined' && process.versions?.node;
const isBrowser = typeof window !== 'undefined' || typeof self !== 'undefined';

// ============================================================================
// Hashing
// ============================================================================

/** Compute SHA256 hash of string content */
export async function sha256(content: string): Promise<string> {
    if (isNode) {
        return createHash('sha256').update(content).digest('hex');
    }
    // Browser: use Web Crypto API
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/** Compute SHA256 hash synchronously (fallback, not cryptographically secure) */
export function sha256Sync(content: string): string {
    // Simple hash for platform-agnostic sync use
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
        const char = content.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(8, '0');
}

/** Compute short SHA256 hash (first 16 chars) */
export function shortSha256(content: string): string {
    return sha256Sync(content).slice(0, 16);
}

// ============================================================================
// Canonicalization
// ============================================================================

/** Canonicalize object by sorting keys recursively */
export function canonicalize(obj: unknown): string {
    return JSON.stringify(obj, (key, value) => {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            return Object.keys(value)
                .sort()
                .reduce((acc, k) => ({ ...acc, [k]: value[k] }), {});
        }
        return value;
    });
}

/** Compute content hash for an object (excludes 'hash' field) */
export function computeContentHash<T extends { hash?: string }>(obj: T): string {
    const { hash, ...rest } = obj;
    return shortSha256(canonicalize(rest));
}

/** Verify content hash matches */
export function verifyContentHash<T extends { hash: string }>(obj: T): boolean {
    return obj.hash === computeContentHash(obj);
}

// ============================================================================
// Object/Array Utilities
// ============================================================================

/** Deep clone object */
export function deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
}

/** Check if object is empty */
export function isEmpty(obj: unknown): boolean {
    if (obj === null || obj === undefined) return true;
    if (Array.isArray(obj)) return obj.length === 0;
    if (typeof obj === 'object') return Object.keys(obj).length === 0;
    return false;
}

// ============================================================================
// Async Utilities
// ============================================================================

/** Sleep utility for async operations */
export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/** Retry options */
export interface RetryOptions {
    maxAttempts?: number;
    baseDelay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, error: unknown) => void;
}

/** Retry async function with exponential backoff */
export async function retry<T>(
    fn: (attempt: number) => Promise<T>,
    options: RetryOptions = {}
): Promise<T> {
    const { maxAttempts = 3, baseDelay = 100, maxDelay = 5000, onRetry } = options;
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await fn(attempt);
        } catch (error) {
            lastError = error as Error;
            if (attempt < maxAttempts) {
                onRetry?.(attempt, error);
                const delay = Math.min(baseDelay * Math.pow(2, attempt - 1), maxDelay);
                await sleep(delay);
            }
        }
    }

    throw lastError;
}

// ============================================================================
// Math Utilities
// ============================================================================

/** Safe division with default for divide by zero */
export function safeDivide(numerator: number, denominator: number, defaultValue = 0): number {
    return denominator !== 0 ? numerator / denominator : defaultValue;
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
}

/** Calculate average of numbers */
export function average(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Check if two string arrays are equal (order-independent) */
export function areStringArraysEqual(a: string[], b: string[]): boolean {
    if (a.length !== b.length) return false;
    const setA = new Set(a);
    const setB = new Set(b);
    return setA.size === setB.size && [...setA].every(x => setB.has(x));
}

// ============================================================================
// String Hashing (deterministic)
// ============================================================================

/**
 * Simple string hash (djb2-like) for deterministic bucketing
 * Used by split strategies for consistent case assignment
 */
export function hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

/**
 * Validate that ratios sum to 1.0 (within epsilon)
 */
export function validateRatiosSumToOne(...ratios: number[]): { valid: boolean; errors: string[] } {
    const sum = ratios.reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 1.0) > 0.001) {
        return { valid: false, errors: ['Ratios must sum to 1.0'] };
    }
    return { valid: true, errors: [] };
}

/**
 * Ensure minimum array sizes by borrowing from source array
 */
export function ensureMinimums<T>(
    source: T[],
    ...targets: Array<{ array: T[]; minSize: number }>
): void {
    for (const { array, minSize } of targets) {
        if (array.length < minSize && source.length > minSize) {
            const borrowed = source.splice(source.length - (array.length + minSize), array.length + minSize - array.length);
            array.push(...borrowed);
        }
    }
}

/**
 * Deterministic shuffle using seeded random
 */
export function shuffleArray<T>(array: T[], seed: number): T[] {
    const result = [...array];
    let random = seed;
    
    for (let i = result.length - 1; i > 0; i--) {
        random = (random * 1664525 + 1013904223) >>> 0;
        const j = Math.floor((random / 0x100000000) * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    
    return result;
}

/**
 * Create seeded random function (LCG)
 * Uses Park-Miller LCG for deterministic randomness
 */
export function createSeededRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 0x100000000;
    };
}

// ============================================================================
// ID Generation
// ============================================================================

/** ID generation options */
export interface IdOptions {
    /** Prefix for the ID */
    prefix?: string;
    /** Use seeded random for reproducibility */
    seeded?: boolean;
    /** Seed for deterministic generation */
    seed?: number;
    /** Custom timestamp (for testing) */
    timestamp?: number;
    /** Custom random string (for testing) */
    randomPart?: string;
}

/**
 * Generate a unique ID with configurable options
 * Consolidates generateId, generatePatternId, generateDeterministicId, generateCandidateId, generateRevisionId
 * Supports both new options object and legacy string prefix for backward compatibility
 */
export function generateId(prefixOrOptions: string | IdOptions = ''): string {
    // Handle legacy string prefix for backward compatibility
    const options: IdOptions = typeof prefixOrOptions === 'string' 
        ? { prefix: prefixOrOptions, seeded: false } 
        : prefixOrOptions;

    const {
        prefix = '',
        seeded = false,
        seed = Date.now(),
        timestamp = Date.now(),
        randomPart
    } = options;

    const ts = timestamp.toString(36).toUpperCase().padStart(10, '0');
    
    let rand: string;
    if (randomPart !== undefined) {
        rand = randomPart;
    } else if (seeded) {
        const random = createSeededRandom(seed);
        rand = Math.floor(random() * 0x100000000).toString(36).toUpperCase().padStart(8, '0');
    } else {
        rand = Math.random().toString(36).substring(2, 12).toUpperCase();
    }
    
    return `${prefix}${ts}${rand}`;
}

/**
 * Generate a pattern ID with prefix and timestamp+random suffix
 * @deprecated Use generateId({ prefix, seeded: false }) instead
 */
export function generatePatternId(prefix: string): string {
    return generateId({ prefix, seeded: false });
}

/**
 * Generate a deterministic ID using seeded random
 * @deprecated Use generateId({ prefix, seeded: true, seed }) instead
 */
export function generateDeterministicId(prefix: string, seed: number): string {
    return generateId({ prefix, seeded: true, seed });
}

/**
 * Generate candidate ID with strategy context
 * @deprecated Use generateId({ prefix: `cand_${role}_${id}_`, seeded: true, seed }) instead
 */
export function generateCandidateId(
    strategyRole: string,
    strategyId: string,
    seed: number
): string {
    return generateId({ prefix: `cand_${strategyRole}_${strategyId}_`, seeded: true, seed });
}

/**
 * Generate revision ID
 * @deprecated Use generateId({ prefix: 'rev_', seeded: true, seed }) instead
 */
export function generateRevisionId(seed: number): string {
    return generateId({ prefix: 'rev_', seeded: true, seed });
}

/**
 * Check if a parameter point equals the default values
 * Used by candidate generators to skip default configurations
 */
export function isDefaultPoint(
    paramSpec: Record<string, { default?: unknown }>,
    defaultProps: Record<string, unknown>,
    point: Record<string, unknown>
): boolean {
    return Object.entries(point).every(([key, value]) => {
        const defaultVal = defaultProps[key] ?? paramSpec[key]?.default;
        return value === defaultVal;
    });
}

// ============================================================================
// Node.js-only Utilities
// ============================================================================

/** Get project root directory - finds the workspace root by looking for pnpm-workspace.yaml */
export function getProjectRoot(importMetaUrl: string): string {
    if (!isNode) throw new Error('getProjectRoot only available in Node.js');
    const startDir = dirname(fileURLToPath(importMetaUrl));
    let currentDir = startDir;
    
    while (currentDir !== dirname(currentDir)) {
        try {
            if (existsSync(join(currentDir, 'pnpm-workspace.yaml'))) {
                return currentDir;
            }
        } catch {}
        currentDir = dirname(currentDir);
    }
    
    // Fallback: go up two levels from core/src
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
    if (!existsSync(filePath)) {
        throw new StorageCorruptionError(`File not found: ${filePath}`, filePath);
    }
    const content = readFileSync(filePath, 'utf-8');
    try {
        return JSON.parse(content) as T;
    } catch (e) {
        throw new StorageCorruptionError(`Failed to parse JSON: ${filePath}`, filePath, { cause: e });
    }
}

/** Write JSON file with directory creation */
export function writeJsonFile(filePath: string, data: unknown): void {
    if (!isNode) throw new Error('writeJsonFile only available in Node.js');
    const dir = dirname(filePath);
    if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
    }
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// ============================================================================
// Cache Utilities
// ============================================================================

/**
 * Simple key-value cache with optional TTL.
 */
export class Cache<K, V> {
    private readonly map = new Map<K, { value: V; expiresAt: number }>();
    private readonly defaultTtl: number;

    constructor(defaultTtl = 0) {
        this.defaultTtl = defaultTtl;
    }

    get(key: K): V | undefined {
        const entry = this.map.get(key);
        if (!entry) return undefined;
        if (entry.expiresAt && Date.now() > entry.expiresAt) {
            this.map.delete(key);
            return undefined;
        }
        return entry.value;
    }

    set(key: K, value: V, ttl?: number): void {
        const expiresAt = (ttl ?? this.defaultTtl) > 0 ? Date.now() + (ttl ?? this.defaultTtl) : 0;
        this.map.set(key, { value, expiresAt });
    }

    has(key: K): boolean {
        return this.get(key) !== undefined;
    }

    delete(key: K): boolean {
        return this.map.delete(key);
    }

    clear(): void {
        this.map.clear();
    }

    get size(): number {
        return this.map.size;
    }
}

/**
 * Memoize a function with a custom key generator.
 * Returns a cached version of the function.
 */
export function memoize<TArgs extends unknown[], TReturn>(
    fn: (...args: TArgs) => TReturn,
    getKey: (...args: TArgs) => string,
    ttl = 0
): (...args: TArgs) => TReturn {
    const cache = new Cache<string, TReturn>(ttl);
    return (...args: TArgs): TReturn => {
        const key = getKey(...args);
        const cached = cache.get(key);
        if (cached !== undefined) return cached;
        const result = fn(...args);
        cache.set(key, result);
        return result;
    };
}

/**
 * Memoize a function with a single argument.
 */
export function memoize1<T, R>(fn: (arg: T) => R, ttl = 0): (arg: T) => R {
    const cache = new Cache<T, R>(ttl);
    return (arg: T): R => {
        const cached = cache.get(arg);
        if (cached !== undefined) return cached;
        const result = fn(arg);
        cache.set(arg, result);
        return result;
    };
}

/**
 * Memoize a function with two arguments.
 */
export function memoize2<T1, T2, R>(fn: (arg1: T1, arg2: T2) => R, ttl = 0): (arg1: T1, arg2: T2) => R {
    const cache = new Cache<string, R>(ttl);
    return (arg1: T1, arg2: T2): R => {
        const key = `${arg1}:${arg2}`;
        const cached = cache.get(key);
        if (cached !== undefined) return cached;
        const result = fn(arg1, arg2);
        cache.set(key, result);
        return result;
    };
}