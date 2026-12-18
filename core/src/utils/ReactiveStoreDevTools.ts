/**
 * Reactive Store - DevTools
 * 
 * DevTools integration for the reactive store.
 */

import { createDevTools, type DevToolsState } from './signals.js';
import type { ReactiveStore } from './ReactiveStoreTypes.js';

// ============================================================================
// DevTools
// ============================================================================

/** Create DevTools for the reactive store */
export function createReactiveDevTools(store: ReactiveStore) {
    return createDevTools(store, 100);
}