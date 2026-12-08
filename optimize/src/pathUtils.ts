export function resolvePath(obj: unknown, path: string): unknown {
    if (obj == null) return undefined;
    return path.split('.').reduce((acc: unknown, part) => {
        if (acc == null) return undefined;
        const match = part.match(/^(.+)\[(\d+)\]$/);
        const key = match?.[1];
        const index = match?.[2];
        if (key !== undefined && index !== undefined) {
            const arr = (acc as Record<string, unknown>)[key] as unknown[] | undefined;
            return arr?.[parseInt(index, 10)];
        }
        return (acc as Record<string, unknown>)[part];
    }, obj);
}

export function getNestedValue<T>(obj: unknown, path: string): T | undefined {
    return resolvePath(obj, path) as T | undefined;
}

export function deepEqual(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (a == null || b == null) return false;
    if (typeof a !== 'object' || typeof b !== 'object') return false;
    if (Array.isArray(a) && Array.isArray(b)) {
        if (a.length !== b.length) return false;
        return a.every((val, i) => deepEqual(val, b[i]));
    }
    const keysA = Object.keys(a as object);
    const keysB = Object.keys(b as object);
    if (keysA.length !== keysB.length) return false;
    return keysA.every(key => deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}