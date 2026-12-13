/**
 * Canonicalization Utilities
 * Object canonicalization and content hashing
 */

import { shortContentHash } from './hashing.js';

// ============================================================================
// Canonicalization
// ============================================================================

/** Canonicalize object by sorting keys recursively */
export function canonicalize(obj: unknown): string {
    return JSON.stringify(obj, (key, value) => {
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            return Object.keys(value).sort().reduce((acc, k) => ({ ...acc, [k]: value[k] }), {});
        }
        return value;
    });
}

/** Compute content hash for an object (excludes 'hash' field) */
export function computeContentHash<T extends { hash?: string }>(obj: T): string {
    const { hash, ...rest } = obj;
    return shortContentHash(canonicalize(rest));
}

/** Verify content hash matches */
export function verifyContentHash<T extends { hash: string }>(obj: T): boolean {
    return obj.hash === computeContentHash(obj);
}