/**
 * Random Utilities
 * Deterministic random and shuffling
 */

// ============================================================================
// Random Utilities
// ============================================================================

/** Deterministic shuffle using seeded random */
export function shuffleArray<T>(array: T[], seed: number): T[] {
    const result = [...array];
    let random = seed;
    for (let i = result.length - 1; i > 0; i--) {
        random = (random * 1664525 + 1013904223) >>> 0;
        const j = Math.floor((random / 0x100000000) * (i + 1));
        const tmp = result[i]!;
        result[i] = result[j]!;
        result[j] = tmp;
    }
    return result;
}

/** Create seeded random function (LCG) */
export function createSeededRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 0x100000000; };
}