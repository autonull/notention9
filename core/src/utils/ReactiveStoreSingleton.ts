/**
 * Reactive Store - Singleton
 * 
 * Global singleton instance management.
 */

import type { ReactiveStore } from './ReactiveStoreTypes.js';
import { createReactiveStore } from './ReactiveStoreFactory.js';

// ============================================================================
// Singleton
// ============================================================================

let globalStore: ReactiveStore | null = null;

/** Get or create the global reactive store */
export function getReactiveStore(): ReactiveStore {
    if (!globalStore) {
        globalStore = createReactiveStore();
    }
    return globalStore;
}

/** Set the global reactive store (for testing) */
export function setReactiveStore(store: ReactiveStore): void {
    globalStore = store;
}

/** Reset the global reactive store (for testing) */
export function resetReactiveStore(): void {
    globalStore = null;
}