/**
 * Canonical Configuration Loader
 * Loads and provides access to canonical.json mappings
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getNotentionProjectRoot } from './env.js';

// ============================================================================
// Canonical Loader
// ============================================================================

let canonicalCache: Record<string, string> | null = null;
let canonicalLoadAttempted = false;

// Lazy synchronous load (Node.js only)
function ensureCanonicalLoaded(): void {
    if (canonicalLoadAttempted) return;
    canonicalLoadAttempted = true;
    
    if (typeof process !== 'undefined' && process.versions?.node) {
        try {
            const canonicalText = readFileSync(join(getNotentionProjectRoot(), 'core/src/config/canonical.json'), 'utf-8');
            canonicalCache = JSON.parse(canonicalText);
        } catch {
            canonicalCache = {};
        }
    }
}

async function loadCanonical(): Promise<Record<string, string>> {
    if (canonicalCache) return canonicalCache;
    // In browser, use fetch
    const response = await fetch(`${getNotentionProjectRoot()}/core/src/config/canonical.json`);
    canonicalCache = await response.json() as Record<string, string>;
    return canonicalCache!;
}

export async function getCanonical(): Promise<Record<string, string>> {
    return loadCanonical();
}

// Synchronous accessor - returns cached data or empty object
export function getCanonicalSync(): Record<string, string> {
    ensureCanonicalLoaded();
    return canonicalCache ?? {};
}

// For backward compatibility - use getCanonicalSync() instead
export const CANONICAL: Record<string, string> = new Proxy({}, {
    get(_, prop) {
        ensureCanonicalLoaded();
        return canonicalCache?.[prop as string];
    },
    ownKeys() {
        ensureCanonicalLoaded();
        return Object.keys(canonicalCache ?? {});
    },
});