/**
 * Reactive Store - React Integration
 * 
 * React hooks for integrating with the reactive store.
 */

import { createSignal, createEffect, type Store } from './signals.js';
import type { ReactiveStore, ReactiveStoreState } from './ReactiveStoreTypes.js';

// ============================================================================
// React Integration
// ============================================================================

/** React hook to access reactive store */
export function createReactiveStoreHook<T extends object>(store: Store<T>) {
    return function useReactiveStore(): T & { actions?: any } {
        // Use a signal to trigger re-renders on store changes
        const [, forceUpdate] = createSignal(0);
        
        // Subscribe to store changes
        createEffect(() => {
            store.get(); // Track all
            forceUpdate(n => n + 1);
        });
        
        return store.get() as T & { actions?: any };
    };
}

/** Hook for fine-grained subscriptions */
export function createSelectorHook<T extends object>(store: Store<T>) {
    return function useSelector<U>(selector: (state: T) => U): U {
        const [, forceUpdate] = createSignal(0);
        
        // Create computed for the selector
        const computed = store.select(selector);
        
        createEffect(() => {
            computed(); // Track computed
            forceUpdate(n => n + 1);
        });
        
        return computed();
    };
}