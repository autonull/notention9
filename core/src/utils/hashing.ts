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

/** Compute SHA256 hash of string content */
export async function sha256(content: string): Promise<string> {
    if (isNode) return createHash('sha256').update(content).digest('hex');
    const encoder = new TextEncoder();
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(content));
    return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

/** Compute SHA256 hash synchronously (fallback, not cryptographically secure) */
export function sha256Sync(content: string): string {
    let hash = 0;
    for (let i = 0; i < content.length; i++) {
        const char = content.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash &= hash;
    }
    return Math.abs(hash).toString(16).padStart(8, '0');
}

/** Compute short SHA256 hash (first 16 chars) */
export function shortSha256(content: string): string {
    return sha256Sync(content).slice(0, 16);
}

/**
 * Simple string hash (djb2-like) for deterministic bucketing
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