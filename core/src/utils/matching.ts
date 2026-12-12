import type { OntologyAttribute } from '../types/index.js';

/**
 * Calculate fuzzy match score between input and attribute key.
 * Key-relation only: a word appearing in an attribute's *description*
 * (e.g. "budget" inside batteryLife's description) must not manufacture
 * a match for that attribute — that produced spurious properties
 * (batteryLife contains Budget) from ordinary prose (#64).
 */
export const calculateFuzzyMatchScore = (
    input: string,
    key: string,
    _attr: OntologyAttribute,
): number => {
    const lower = input.toLowerCase();
    const keyLower = key.toLowerCase();
    if (keyLower === lower) return 100;
    if (keyLower.startsWith(lower)) return 80;
    if (keyLower.includes(lower)) return 60;
    return 0;
};

/** Fuzzy matching for ontology attribute keys */
export class FuzzyMatcher {
    private cache = new Map<string, string[]>();

    /** Fuzzy match attribute keys, returns keys sorted by relevance */
    match(input: string, attributeIndex: Map<string, OntologyAttribute>, limit = 5, minScore = 0): string[] {
        const cacheKey = `${input}_${limit}_${minScore}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

        const result = Array.from(attributeIndex.entries())
            .map(([key, attr]) => ({ key, score: calculateFuzzyMatchScore(input, key, attr) }))
            .filter(m => m.score > 0 && m.score >= minScore)
            .sort((a, b) => (b.score - a.score) || a.key.localeCompare(b.key))
            .slice(0, limit)
            .map(m => m.key);

        this.cache.set(cacheKey, result);
        return result;
    }

    clear(): void { this.cache.clear(); }
}