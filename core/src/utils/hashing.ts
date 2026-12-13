/**
 * Hashing Utilities
 * Platform-agnostic helpers for hashing
 */

import { createHash } from 'node:crypto';

// ============================================================================
// Platform Detection
// ============================================================================

const isNode = typeof process !== 'undefined' && process.versions?.node;

// ============================================================================
// Hashing
// ============================================================================

/** Compute SHA256 hash of string content (async; the integrity-grade hash) */
export async function sha256(content: string): Promise<string> {
    if (isNode) return createHash('sha256').update(content).digest('hex');
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(content));
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Simple string hash (djb2-like, multiply-by-31) for deterministic bucketing
 * Used by split strategies for consistent case assignment
 */
export function hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash &= hash;
    }
    return Math.abs(hash);
}

/**
 * Short content fingerprint: 32-bit hashString as 8 hex chars.
 * Synchronous and isomorphic, but NOT cryptographic — use sha256() for integrity.
 * Values are a persisted contract (seam-definitions hash, sugg-/gen- IDs).
 */
export function shortContentHash(content: string): string {
    return hashString(content).toString(16).padStart(8, '0');
}

/** @deprecated Misnamed alias of shortContentHash (not SHA256); kept for API compatibility. */
export function sha256Sync(content: string): string {
    return shortContentHash(content);
}

/** @deprecated Misnamed alias of shortContentHash (not SHA256); kept for API compatibility. */
export function shortSha256(content: string): string {
    return shortContentHash(content);
}