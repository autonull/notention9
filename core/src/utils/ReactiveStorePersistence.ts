/**
 * Reactive Store - Persistence
 * 
 * Persistence utilities for the reactive store.
 */

import { persistStore, type Store } from './signals.js';
import type { ReactiveStore, ReactiveStoreState } from './ReactiveStoreTypes.js';
import { STORAGE_KEYS } from '../constants/storageKeys.js';

// ============================================================================
// Persistence
// ============================================================================

/** Persist navigation state to localStorage */
export function persistNavigation(store: ReactiveStore): () => void {
    return persistStore(
        store as Store<ReactiveStoreState>,
        'notention:navigation',
        {
            getItem(key) {
                try {
                    const stored = localStorage.getItem(key);
                    return stored ? JSON.parse(stored) : null;
                } catch { return null; }
            },
            setItem(key, value) {
                try { localStorage.setItem(key, value); } catch {}
            },
        } as Storage
    );
}

/** Persist settings to localStorage */
export function persistSettings(store: ReactiveStore): () => void {
    return store.subscribe((state) => {
        try {
            localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
        } catch {}
    });
}

/** Persist notes to localForage (async) */
export async function persistNotes(store: ReactiveStore, localForage: any): Promise<void> {
    if (!localForage) return;
    
    store.subscribe((state) => {
        localForage.setItem(STORAGE_KEYS.notes, state.notes).catch(() => {});
    });
}