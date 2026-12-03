/**
 * Singleton Utility
 * 
 * Standardized singleton pattern used across core systems.
 * Eliminates duplicated getInstance/resetForTesting boilerplate.
 * 
 * @example
 * ```typescript
 * // Class-based singleton (recommended)
 * class MyService {
 *     static getInstance(): MyService {
 *         return getSingleton(this, () => new MyService());
 *     }
 *     
 *     static resetForTesting(): void {
 *         resetSingleton(this);
 *     }
 * }
 * 
 * // Factory-based singleton
 * const { get, reset } = createSingleton(() => new MyService());
 * ```
 */

/** Singleton holder for a class */
interface SingletonHolder<T> {
    instance: T | null;
    factory: () => T;
}

/** Map of class constructors to their singleton holders */
const singletonMap = new WeakMap<Function, SingletonHolder<any>>();

/**
 * Get or create a singleton instance using class constructor as key.
 * 
 * @param ctor - The class constructor (used as key)
 * @param factory - Factory function to create the instance
 * @returns The singleton instance
 */
export function getSingleton<T>(ctor: { new (...args: any[]): T } | Function, factory: () => T): T {
    let holder = singletonMap.get(ctor);
    if (!holder) {
        holder = { instance: null, factory };
        singletonMap.set(ctor, holder);
    }
    if (!holder.instance) {
        holder.instance = factory();
    }
    return holder.instance;
}

/**
 * Reset a singleton instance (for testing).
 * 
 * @param ctor - The class constructor (used as key)
 */
export function resetSingleton<T>(ctor: { new (...args: any[]): T } | Function): void {
    const holder = singletonMap.get(ctor);
    if (holder) {
        holder.instance = null;
    }
}

/**
 * Create a singleton getter/resetter pair from a factory function.
 * Useful when not using a class constructor as the key.
 * 
 * @example
 * ```typescript
 * const { get, reset } = createSingleton(() => new MyService());
 * const instance = get();
 * ```
 */
export function createSingleton<T>(factory: () => T): { get: () => T; reset: () => void } {
    let instance: T | null = null;
    return {
        get: () => { if (!instance) instance = factory(); return instance; },
        reset: () => { instance = null; },
    };
}