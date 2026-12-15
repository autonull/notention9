import { describe, it, expect } from 'vitest';
import {
    sha256,
    sha256Sync,
    shortSha256,
    shortContentHash,
    canonicalize,
    computeContentHash,
    verifyContentHash,
    deepClone,
    isEmpty,
    sleep,
    retry,
    clamp,
    average,
    hashString,
    validateRatiosSumToOne,
    generateId,
    generatePatternId,
    generateDeterministicId,
    generateCandidateId,
    generateRevisionId,
    shuffleArray,
    createSeededRandom,
    readJsonFile,
    writeJsonFile,
    getProjectRoot,
    resolveProjectPath,
    getGeneratedDir,
    getCaseManifestPath,
    getSeamDefinitionsPath,
    isDefaultPoint,
    areStringArraysEqual,
    safeDivide,
} from './common.js';

import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { rmSync, existsSync } from 'node:fs';

describe('common utilities', () => {
    describe('hashing', () => {
        it('shortContentHash produces consistent 8-char output', () => {
            const input = 'hello world';
            const hash1 = shortContentHash(input);
            const hash2 = shortContentHash(input);
            expect(hash1).toBe(hash2);
            expect(hash1.length).toBe(8);
            expect(hash1).toBe(hashString(input).toString(16).padStart(8, '0'));
        });

        it('shortContentHash produces different output for different inputs', () => {
            expect(shortContentHash('a')).not.toBe(shortContentHash('b'));
        });

        it('deprecated sha256Sync/shortSha256 aliases match shortContentHash', () => {
            const input = 'test';
            expect(sha256Sync(input)).toBe(shortContentHash(input));
            expect(shortSha256(input)).toBe(shortContentHash(input));
        });

        it('sha256 (async) produces valid hex', async () => {
            const hash = await sha256('hello world');
            expect(hash).toMatch(/^[0-9a-f]{64}$/);
        });

        it('hashString produces numeric hash', () => {
            const hash = hashString('test');
            expect(typeof hash).toBe('number');
            expect(hash).toBe(hashString('test'));
        });
    });

    describe('canonicalization', () => {
        it('canonicalize sorts object keys', () => {
            const obj = { b: 1, a: 2 };
            const canonical = canonicalize(obj);
            expect(canonical).toBe('{"a":2,"b":1}');
        });

        it('canonicalize handles nested objects', () => {
            const obj = { b: { d: 1, c: 2 }, a: 3 };
            const canonical = canonicalize(obj);
            expect(canonical).toBe('{"a":3,"b":{"c":2,"d":1}}');
        });

        it('computeContentHash excludes hash field', () => {
            const obj = { value: 'test', hash: 'old' };
            const hash = computeContentHash(obj);
            expect(hash).not.toBe('old');
            expect(hash.length).toBe(8); // shortContentHash returns 8 chars
        });

        it('verifyContentHash returns true for matching hash', () => {
            const obj = { value: 'test', hash: '' };
            obj.hash = computeContentHash(obj);
            expect(verifyContentHash(obj)).toBe(true);
        });

        it('verifyContentHash returns false for mismatched hash', () => {
            const obj = { value: 'test', hash: 'wrong' };
            expect(verifyContentHash(obj)).toBe(false);
        });
    });

    describe('object/array utilities', () => {
        it('deepClone creates independent copy', () => {
            const original = { a: { b: 1 } };
            const cloned = deepClone(original);
            cloned.a.b = 2;
            expect(original.a.b).toBe(1);
        });

        it('isEmpty returns true for empty values', () => {
            expect(isEmpty(null)).toBe(true);
            expect(isEmpty(undefined)).toBe(true);
            expect(isEmpty([])).toBe(true);
            expect(isEmpty({})).toBe(true);
            // isEmpty returns false for strings (only checks null, undefined, array, object)
            expect(isEmpty('')).toBe(false);
        });

        it('isEmpty returns false for non-empty values', () => {
            expect(isEmpty([1])).toBe(false);
            expect(isEmpty({ a: 1 })).toBe(false);
            expect(isEmpty('text')).toBe(false);
            expect(isEmpty(0)).toBe(false);
        });

        it('areStringArraysEqual compares arrays as sets', () => {
            expect(areStringArraysEqual(['a', 'b'], ['a', 'b'])).toBe(true);
            expect(areStringArraysEqual(['a', 'b'], ['b', 'a'])).toBe(true); // order doesn't matter
            expect(areStringArraysEqual([], [])).toBe(true);
            expect(areStringArraysEqual(['a', 'b'], ['a', 'c'])).toBe(false);
        });

        it('shuffleArray shuffles array deterministically', () => {
            const arr = [1, 2, 3, 4, 5];
            const shuffled1 = shuffleArray([...arr], 42);
            const shuffled2 = shuffleArray([...arr], 42);
            const shuffled3 = shuffleArray([...arr], 43);
            expect(shuffled1).toEqual(shuffled2);
            expect(shuffled1).not.toEqual(shuffled3);
            expect(shuffled1.sort()).toEqual(arr);
        });

        it('createSeededRandom produces deterministic sequence', () => {
            const rand1 = createSeededRandom(42);
            const rand2 = createSeededRandom(42);
            for (let i = 0; i < 10; i++) {
                expect(rand1()).toBe(rand2());
            }
        });
    });

    describe('async utilities', () => {
        it('sleep resolves after specified time', async () => {
            const start = Date.now();
            await sleep(50);
            const elapsed = Date.now() - start;
            expect(elapsed).toBeGreaterThanOrEqual(40);
        });

        it('retry succeeds on first try', async () => {
            let attempts = 0;
            const result = await retry(async () => {
                attempts++;
                return 'success';
            }, { maxAttempts: 3 });
            expect(result).toBe('success');
            expect(attempts).toBe(1);
        });

        it('retry retries on failure', async () => {
            let attempts = 0;
            await expect(
                retry(async () => {
                    attempts++;
                    throw new Error('fail');
                }, { maxAttempts: 3 })
            ).rejects.toThrow('fail');
            expect(attempts).toBe(3);
        });
    });

    describe('math utilities', () => {
        it('clamp bounds value', () => {
            expect(clamp(5, 0, 10)).toBe(5);
            expect(clamp(-5, 0, 10)).toBe(0);
            expect(clamp(15, 0, 10)).toBe(10);
        });

        it('average calculates mean', () => {
            expect(average([1, 2, 3, 4])).toBe(2.5);
            expect(average([])).toBe(0);
        });

        it('safeDivide handles division by zero', () => {
            expect(safeDivide(10, 2)).toBe(5);
            expect(safeDivide(10, 0)).toBe(0);
            expect(safeDivide(10, 0, 42)).toBe(42);
        });

        it('validateRatiosSumToOne validates ratios', () => {
            const result = validateRatiosSumToOne(0.3, 0.3, 0.4);
            expect(result.valid).toBe(true);
            expect(result.errors).toHaveLength(0);

            const result2 = validateRatiosSumToOne(0.5, 0.5);
            expect(result2.valid).toBe(true); // 0.5 + 0.5 = 1.0
            expect(result2.errors).toHaveLength(0);

            const result3 = validateRatiosSumToOne(0.5, 0.3);
            expect(result3.valid).toBe(false);
            expect(result3.errors.length).toBeGreaterThan(0);
        });
    });

    describe('ID generation', () => {
        it('generateId produces unique ids', () => {
            const ids = new Set();
            for (let i = 0; i < 100; i++) {
                ids.add(generateId());
            }
            expect(ids.size).toBe(100);
        });

        it('generateId is fixed-length base36 (ts+rand)', () => {
            for (let i = 0; i < 1000; i++) {
                expect(generateId()).toMatch(/^[0-9A-Z]{20}$/);
            }
        });

        it('generateId with prefix', () => {
            const id = generateId('test');
            expect(id.startsWith('test')).toBe(true);
            expect(id.length).toBeGreaterThan('test'.length);
        });

        it('generatePatternId produces pattern ids', () => {
            const id = generatePatternId('pattern');
            expect(id.startsWith('pattern')).toBe(true);
            expect(id.length).toBeGreaterThan('pattern'.length);
        });

        it('generateDeterministicId produces same id for same seed', () => {
            const id1 = generateDeterministicId('test', 42);
            const id2 = generateDeterministicId('test', 42);
            expect(id1).toBe(id2);
        });

        it('generateCandidateId generates candidate ids', () => {
            const id = generateCandidateId('test', 'strat1', 42);
            expect(typeof id).toBe('string');
            expect(id.length).toBeGreaterThan(0);
        });

        it('generateRevisionId generates revision ids', () => {
            const id = generateRevisionId(42);
            expect(typeof id).toBe('string');
            expect(id.length).toBeGreaterThan(0);
        });
    });

    describe('file utilities', () => {
        const testDir = join(tmpdir(), 'notention-test-' + Date.now());

        it('writeJsonFile and readJsonFile work', () => {
            const filePath = join(testDir, 'test.json');
            const data = { a: 1, b: 'test' };
            writeJsonFile(filePath, data);
            const read = readJsonFile(filePath);
            expect(read).toEqual(data);
        });

        it('readJsonFile throws for missing file', () => {
            expect(() => readJsonFile('/nonexistent/path.json')).toThrow();
        });
    });

    describe('path utilities', () => {
        it('getProjectRoot returns project root', () => {
            const root = getProjectRoot(import.meta.url);
            expect(typeof root).toBe('string');
            expect(root.length).toBeGreaterThan(0);
        });

        it('resolveProjectPath resolves relative paths', () => {
            const path = resolveProjectPath(import.meta.url, 'src', 'utils');
            expect(path).toContain('src/utils');
        });

        it('getGeneratedDir returns generated directory', () => {
            const dir = getGeneratedDir(import.meta.url);
            expect(typeof dir).toBe('string');
        });

        it('getCaseManifestPath returns case manifest path', () => {
            const path = getCaseManifestPath(import.meta.url);
            expect(path).toContain('cases/manifest.json');
        });

        it('getSeamDefinitionsPath returns seam definitions path', () => {
            const path = getSeamDefinitionsPath(import.meta.url);
            expect(path).toContain('seam-definitions');
        });
    });

    describe('geometry utilities', () => {
        it('isDefaultPoint checks default point', () => {
            const paramSpec = { x: { default: 0 }, y: { default: 0 } };
            const defaultProps = { x: 0, y: 0 };
            expect(isDefaultPoint(paramSpec, defaultProps, { x: 0, y: 0 })).toBe(true);
            expect(isDefaultPoint(paramSpec, defaultProps, { x: 1, y: 0 })).toBe(false);
            expect(isDefaultPoint(paramSpec, defaultProps, { x: 0, y: 1 })).toBe(false);
        });
    });
});