/**
 * Object & Array Utilities
 * Common object and array manipulation helpers
 */

// ============================================================================
// Object/Array Utilities
// ============================================================================

/** Deep clone object */
export function deepClone<T>(obj: T): T {
    return JSON.parse(JSON.stringify(obj));
}

/** Check if object is empty */
export function isEmpty(obj: unknown): boolean {
    if (obj == null) return true;
    if (Array.isArray(obj)) return obj.length === 0;
    if (typeof obj === 'object') return Object.keys(obj).length === 0;
    return false;
}

/** Safe get nested property */
export function get<T>(obj: unknown, path: string, defaultValue?: T): T | undefined {
    return path.split('.').reduce((o: any, k) => o?.[k], obj) ?? defaultValue;
}

/** Safe set nested property */
export function set(obj: Record<string, unknown>, path: string, value: unknown): void {
    const keys = path.split('.');
    let current: any = obj;
    for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i]!;
        current[key] ??= {};
        current = current[key];
    }
    current[keys[keys.length - 1]!] = value;
}

/** Check if two string arrays are equal (order-independent) */
export function areStringArraysEqual(a: string[], b: string[]): boolean {
    if (a.length !== b.length) return false;
    const setA = new Set(a);
    const setB = new Set(b);
    return setA.size === setB.size && [...setA].every(x => setB.has(x));
}

/** Validate that ratios sum to 1.0 (within epsilon) */
export function validateRatiosSumToOne(...ratios: number[]): { valid: boolean; errors: string[] } {
    const sum = ratios.reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 1.0) > 0.001) return { valid: false, errors: ['Ratios must sum to 1.0'] };
    return { valid: true, errors: [] };
}

/** Ensure minimum array sizes by borrowing from source array */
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