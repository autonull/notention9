/**
 * Type-safe event bus for cross-component communication.
 * Replaces stringly-typed `window.dispatchEvent` with typed events.
 */

import type { Note } from '@notention/core';

export interface AppEvents {
  // Editor events
  'editor:undo': void;
  'editor:redo': void;
  'editor:save-note': void;
  'editor:open-describe-it': void;
  'editor:open-property-palette': { key: string; operator: string; value: string; placeholder: string };
  'editor:edit-property': { propertyId: string | null | undefined; key: string; operator: string; value: string; icon: string | undefined; previousProperty?: unknown };
  'editor:update-property': { key: string; operator: string; value: string; previousProperty?: unknown };
  'editor:remove-property': { key: string };
  'editor:navigate-to-note': string;
  'editor:focus-property-source': { start: number; end: number };

  // Next step events
  'next-step:skill-approval': import('@notention/core').NoteSuggestion;
  'next-step:execute-skill': { skillId: string; note: import('@notention/core').Note };

  // Search/navigation events
  'nav:open-search': void;
  'nav:open-explore': void;
  'nav:open-chat': void;
  'nav:open-note': { noteId: string };

  // Help events
  'help:open-topic': { topicId: string };
  'help:open-shortcuts': void;

  // Settings events
  'settings:open': { tab: string | undefined };
  'settings:retry-sync': void;
  'settings:restore-from-backup': unknown; // backup data

  // AI events
  'ai:retry-extraction': void;
  'ai:degraded-mode': void;

  // Confirmation events
  'confirmation:granted': { action: string; consequence?: string; payload?: unknown };
  'confirmation:cancelled': { action: string; consequence?: string };

  // Storage events
  'storage:error': { key: string; message: string };

  // Map events
  'map:drop-pin': { lat: number; lng: number; noteId: string | undefined };

  // Palette events
  'palette:close': void;
}

type EventMap = {
  [K in keyof AppEvents]: CustomEvent<AppEvents[K]>;
};

type EventName = keyof AppEvents;
type EventDetail<T extends EventName> = AppEvents[T];

class TypedEventBus {
  private listeners: Map<EventName, Set<(detail: unknown) => void>> = new Map();

  emit<T extends EventName>(eventName: T, detail: EventDetail<T>): void {
    const event = new CustomEvent(eventName, { detail });
    window.dispatchEvent(event);

    // Also notify local listeners
    const localListeners = this.listeners.get(eventName);
    if (localListeners) {
      localListeners.forEach((listener) => {
        try {
          listener(detail);
        } catch (err) {
          console.error(`Error in event listener for ${eventName}:`, err);
        }
      });
    }
  }

  on<T extends EventName>(eventName: T, listener: (detail: EventDetail<T>) => void): () => void {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)!.add(listener as (detail: unknown) => void);

    return () => {
      this.listeners.get(eventName)?.delete(listener as (detail: unknown) => void);
    };
  }

  off<T extends EventName>(eventName: T, listener: (detail: EventDetail<T>) => void): void {
    this.listeners.get(eventName)?.delete(listener as (detail: unknown) => void);
  }
}

export const eventBus = new TypedEventBus();

// Convenience functions for common events
export const emitEditorUndo = () => eventBus.emit('editor:undo', undefined);
export const emitEditorRedo = () => eventBus.emit('editor:redo', undefined);
export const emitSaveNote = () => eventBus.emit('editor:save-note', undefined);
export const emitOpenDescribeIt = () => eventBus.emit('editor:open-describe-it', undefined);
export const emitOpenPropertyPalette = (detail?: { key?: string; operator?: string; value?: string; placeholder?: string }) => eventBus.emit('editor:open-property-palette', { key: detail?.key ?? '', operator: detail?.operator ?? 'is', value: detail?.value ?? '', placeholder: detail?.placeholder ?? '' });
export const emitEditProperty = (detail: EventDetail<'editor:edit-property'>) => eventBus.emit('editor:edit-property', detail);
export const emitFocusPropertySource = (detail: EventDetail<'editor:focus-property-source'>) => eventBus.emit('editor:focus-property-source', detail);

export const emitOpenSearch = () => eventBus.emit('nav:open-search', undefined);
export const emitOpenExplore = () => eventBus.emit('nav:open-explore', undefined);
export const emitOpenChat = () => eventBus.emit('nav:open-chat', undefined);
export const emitOpenNote = (noteId: string) => eventBus.emit('nav:open-note', { noteId });

export const emitOpenHelpTopic = (topicId: string) => eventBus.emit('help:open-topic', { topicId });
export const emitOpenShortcutsHelp = () => eventBus.emit('help:open-shortcuts', undefined);

export const emitOpenSettings = (tab?: string) => eventBus.emit('settings:open', { tab: tab ?? undefined });
export const emitRetrySync = () => eventBus.emit('settings:retry-sync', undefined);
export const emitRestoreFromBackup = (backup: unknown) => eventBus.emit('settings:restore-from-backup', backup);

export const emitRetryAIExtraction = () => eventBus.emit('ai:retry-extraction', undefined);

export const emitConfirmationGranted = (action: string, payload?: unknown) => eventBus.emit('confirmation:granted', { action, payload });
export const emitConfirmationCancelled = (action: string) => eventBus.emit('confirmation:cancelled', { action });

export const emitStorageError = (key: string, message: string) => eventBus.emit('storage:error', { key, message });

export const emitDropPin = (lat: number, lng: number, noteId?: string | null) => eventBus.emit('map:drop-pin', { lat, lng, noteId: noteId ?? undefined });

export const emitClosePalette = () => eventBus.emit('palette:close', undefined);

// React hook for using the event bus
export function useEventBus() {
  return eventBus;
}

// Hook for listening to events in React components
export function useEventListener<T extends EventName>(
  eventName: T,
  handler: (detail: EventDetail<T>) => void,
  deps: React.DependencyList = []
) {
  const { useEffect } = require('react');
  useEffect(() => {
    const unsubscribe = eventBus.on(eventName, handler);
    return unsubscribe;
  }, deps);
}