/**
 * Singleton Utility
 * Standardized singleton pattern used across core systems.
 * Eliminates duplicated getInstance/resetForTesting boilerplate.
 */

interface SingletonHolder<T> { instance: T | null; factory: () => T; }
const singletonMap = new WeakMap<Function, SingletonHolder<any>>();

/** Get or create a singleton instance using class constructor as key. */
export function getSingleton<T>(ctor: { new (...args: any[]): T } | Function, factory: () => T): T {
    let holder = singletonMap.get(ctor);
    if (!holder) { holder = { instance: null, factory }; singletonMap.set(ctor, holder); }
    if (!holder.instance) holder.instance = factory();
    return holder.instance;
}

/** Reset a singleton instance (for testing). */
export function resetSingleton<T>(ctor: { new (...args: any[]): T } | Function): void {
    const holder = singletonMap.get(ctor);
    if (holder) holder.instance = null;
}

/** Create a singleton getter/resetter pair from a factory function. */
export function createSingleton<T>(factory: () => T): { get: () => T; reset: () => void } {
    let instance: T | null = null;
    return { get: () => { if (!instance) instance = factory(); return instance; }, reset: () => { instance = null; } };
}