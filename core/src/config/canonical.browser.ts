/**
 * Browser-safe twin of ./canonical.ts
 * The canonical mapping ships as bundled JSON instead of a Node fs read.
 */

import canonicalData from './canonical.json';

const canonicalCache: Record<string, string> = canonicalData as Record<string, string>;

export async function getCanonical(): Promise<Record<string, string>> {
    return canonicalCache;
}

export function getCanonicalSync(): Record<string, string> {
    return canonicalCache;
}

// For backward compatibility - use getCanonicalSync() instead
export const CANONICAL: Record<string, string> = new Proxy({}, {
    get(_, prop) {
        return canonicalCache[prop as string];
    },
    ownKeys() {
        return Object.keys(canonicalCache);
    },
});
