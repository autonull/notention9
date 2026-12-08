/**
 * String utilities - consolidated from various modules
 */

export const levenshteinDistance = (a: string, b: string): number => {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    if (a.length > b.length) [a, b] = [b, a];

    const previousRow = new Array(a.length + 1).fill(0).map((_, i) => i);
    let currentRowValue = 0;
    let previousDiagonal = 0;

    for (let i = 1; i <= b.length; i++) {
        previousDiagonal = i - 1;
        currentRowValue = i;
        for (let j = 1; j <= a.length; j++) {
            const temp = previousRow[j]!;
            if (b[i - 1] === a[j - 1]) currentRowValue = previousDiagonal;
            else currentRowValue = Math.min(previousDiagonal + 1, previousRow[j]! + 1, currentRowValue + 1);
            previousRow[j] = currentRowValue;
            previousDiagonal = temp;
        }
    }
    return currentRowValue;
};

export const escapeAttribute = (value: string): string =>
    value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

/** Truncate string with ellipsis */
export function truncate(str: string, maxLength: number, ellipsis = '…'): string {
    return str.length > maxLength ? str.slice(0, maxLength - ellipsis.length) + ellipsis : str;
}

/** Capitalize first letter of each word */
export function titleCase(str: string): string {
    return str.replace(/\b\w/g, c => c.toUpperCase());
}

/** Convert camelCase to kebab-case */
export function kebabCase(str: string): string {
    return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

/** Convert kebab-case to camelCase */
export function camelCase(str: string): string {
    return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

/** Check if string is empty or whitespace */
export function isBlank(str: string | null | undefined): boolean {
    return !str || str.trim().length === 0;
}

/** Truncate string to word boundary */
export function truncateWords(str: string, maxWords: number, suffix = '…'): string {
    const words = str.trim().split(/\s+/);
    return words.length > maxWords ? words.slice(0, maxWords).join(' ') + suffix : str;
}

/**
 * Normalize a term for comparison (lowercase, trim, canonical mapping)
 */
export function normalizeTerm(term: string, canonicalMap?: Record<string, string>): string {
    if (!term) return '';
    const normalized = term.toLowerCase().trim();
    return canonicalMap?.[normalized] ?? normalized;
}

/** Check if two normalized strings match exactly */
export function exactMatch(normalizedA: string, normalizedB: string): boolean {
    return normalizedA === normalizedB;
}

/** Check if one string contains another (case-insensitive by default) */
export function containsMatch(haystack: string, needle: string, caseSensitive = false): boolean {
    const normalizedHaystack = caseSensitive ? haystack : haystack.toLowerCase();
    const normalizedNeedle = caseSensitive ? needle : needle.toLowerCase();
    return normalizedHaystack.includes(normalizedNeedle);
}

/** Check if a comma-separated list contains an exact value (for tags) */
export function hasMatch(haystack: string, needle: string, caseSensitive = false): boolean {
    const normalizedHaystack = caseSensitive ? haystack : haystack.toLowerCase();
    const normalizedNeedle = caseSensitive ? needle : needle.toLowerCase();
    return normalizedHaystack.split(',').map(t => t.trim()).includes(normalizedNeedle);
}

/** Calculate fuzzy match score between two strings using Levenshtein distance */
export function fuzzyMatchScore(
    a: string,
    b: string,
    options?: { maxAllowedDist?: ((maxLen: number) => number) | undefined }
): { score: number; distance: number; maxLen: number } {
    const dist = levenshteinDistance(a, b);
    const maxLen = Math.max(a.length, b.length);
    const maxAllowed = options?.maxAllowedDist?.(maxLen) ?? (maxLen > 7 ? 2 : maxLen > 3 ? 1 : 0);
    if (dist === 0) return { score: 1, distance: 0, maxLen };
    if (dist > maxAllowed) return { score: 0, distance: dist, maxLen };
    return { score: 1 - dist / maxLen, distance: dist, maxLen };
}

/** Check if strings fuzzy match within allowed distance */
export function fuzzyMatch(a: string, b: string, maxAllowedDist?: (maxLen: number) => number): boolean {
    return fuzzyMatchScore(a, b, { maxAllowedDist }).score > 0;
}

/** Match a single value against an array of values (supports 'ANY' wildcard and substring matching) */
export function matchValues(propValue: string, conditionValue: string, caseSensitive = false): boolean {
    if (conditionValue === 'ANY') return true;
    const normalizedProp = caseSensitive ? propValue : propValue.toLowerCase();
    const normalizedCondition = caseSensitive ? conditionValue : conditionValue.toLowerCase();
    return normalizedProp.includes(normalizedCondition) || normalizedCondition.includes(normalizedProp);
}

/** Calculate Jaccard similarity between two sets (optimized to avoid creating intermediate Sets) */
export function jaccardSimilarity<T>(setA: Set<T>, setB: Set<T>): number {
    if (setA.size === 0 || setB.size === 0) return 0;
    let intersectionSize = 0;
    for (const x of setA) if (setB.has(x)) intersectionSize++;
    return intersectionSize / (setA.size + setB.size - intersectionSize);
}

/** Calculate semantic overlap between two notes based on shared property keys */
export function calculateSemanticOverlap(
    noteA: { properties: { key: string }[]; priority?: number },
    noteB: { properties: { key: string }[]; priority?: number }
): number {
    const keysA = noteA.properties.map(p => p.key);
    const keysB = noteB.properties.map(p => p.key);
    if (keysA.length === 0 || keysB.length === 0) return 0;
    const setB = new Set(keysB);
    let intersectionSize = 0;
    for (const key of keysA) if (setB.has(key)) intersectionSize++;
    const baseScore = intersectionSize / (keysA.length + keysB.length - intersectionSize);
    return baseScore * ((noteA.priority ?? 1) + (noteB.priority ?? 1)) / 2;
}