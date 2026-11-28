/**
 * Reactive State Layer - Main Entry Point
 * 
 * Single signals-based store replacing useViewContext + useSettingsContext + useNotes.
 * Provides fine-grained subscriptions, DevTools time-travel, and persistence.
 * 
 * @example
 * ```typescript
 * import { useReactiveStore, createReactiveStore } from '@notention/core';
 * 
 * const store = createReactiveStore();
 * 
 * // In component - fine-grained subscription
 * const activeView = store.select(s => s.navigation.activeView);
 * const notesMode = store.select(s => s.navigation.notesMode);
 * 
 * // In component - read/write
 * store.set('navigation.activeView', 'settings');
 * ```
 */

// Re-export types
export * from './ReactiveStoreTypes.js';

// Re-export factory
export { createReactiveStore } from './ReactiveStoreFactory.js';
export { createInitialState } from './ReactiveStoreTypes.js';

// Re-export persistence
export { persistNavigation, persistSettings, persistNotes } from './ReactiveStorePersistence.js';

// Re-export DevTools
export { createReactiveDevTools } from './ReactiveStoreDevTools.js';

// Re-export React integration
export { createReactiveStoreHook, createSelectorHook } from './ReactiveStoreReact.js';

// Re-export singleton
export { getReactiveStore, setReactiveStore, resetReactiveStore } from './ReactiveStoreSingleton.js';

// Re-export legacy adapters
export { createLegacyAdapters } from './ReactiveStoreLegacy.js';