/**
 * Reactive Store - Factory
 * 
 * Core factory function for creating the reactive store with all selectors and actions.
 */

import { createStore, createComputed } from './signals.js';
import type { ReactiveStoreState, ReactiveStore, ReactiveStoreActions } from './ReactiveStoreTypes.js';
import { createInitialState } from './ReactiveStoreTypes.js';
import type { View, NoteMode, NotesSection, NotesGroup, SidebarViewMode, SortOrder, NoteTab, SettingsTab, AppSettings, Note } from '../types/index.js';
import type { GeoCoords } from '../utils/geo.js';

/** Create a simple setter action for a nested state path */
function createSetter<P extends keyof ReactiveStoreState>(
    state: ReturnType<typeof createStore<ReactiveStoreState>>,
    parentKey: P
): <K extends keyof ReactiveStoreState[P]>(childKey: K) => (value: ReactiveStoreState[P][K]) => void {
    return (childKey) => (value) => state.update(s => ({
        [parentKey]: { ...(s[parentKey] as object), [childKey]: value }
    } as Partial<ReactiveStoreState>));
}

/** Create a simple setter action for a top-level state key */
function createTopLevelSetter<T>(
    state: ReturnType<typeof createStore<ReactiveStoreState>>,
    key: keyof ReactiveStoreState
): (value: T | ((prev: T) => T)) => void {
    return (value) => state.update(s => ({
        [key]: typeof value === 'function' ? (value as (prev: T) => T)(s[key] as T) : value
    } as Partial<ReactiveStoreState>));
}

/** Create the reactive store with all selectors and actions */
export function createReactiveStore(initialState?: Partial<ReactiveStoreState>): ReactiveStore {
    const state = createStore<ReactiveStoreState>({
        ...createInitialState(),
        ...initialState,
    });

    // --- Selectors ---
    const activeView = state.select(s => s.navigation.activeView);
    const sidebarViewMode = state.select(s => s.navigation.sidebarViewMode);
    const isSidebarOpen = state.select(s => s.navigation.isSidebarOpen);
    const searchTerm = state.select(s => s.navigation.searchTerm);
    const sortOrder = state.select(s => s.navigation.sortOrder);
    const notesSection = state.select(s => s.navigation.notesSection);
    const notesMode = state.select(s => s.navigation.notesMode);
    const notesGroup = state.select(s => s.navigation.notesGroup);
    const historyShare = state.select(s => s.navigation.historyShare);
    const contextShare = state.select(s => s.navigation.contextShare);
    const isContextOpen = state.select(s => s.navigation.isContextOpen);
    const noteTab = state.select(s => s.navigation.noteTab);
    const settingsTab = state.select(s => s.navigation.settingsTab);
    const uisgMode = state.select(s => s.navigation.uisgMode);

    const selectedNoteId = state.select(s => s.selection.selectedNoteId);
    const matchingNoteId = state.select(s => s.selection.matchingNoteId);
    const selectedChatPubkey = state.select(s => s.selection.selectedChatPubkey);

    const matches = state.select(s => s.notification.matches);
    const notificationCount = state.select(s => s.notification.notificationCount);
    const chatNotificationCount = state.select(s => s.notification.chatNotificationCount);

    const isPaletteOpen = state.select(s => s.ui.isPaletteOpen);
    const isHelpOpen = state.select(s => s.ui.isHelpOpen);

    const userLocation = state.select(s => s.location.userLocation);

    const settings = state.select(s => s.settings);
    const notes = state.select(s => s.notes);
    const notesLoading = state.select(s => s.notesLoading);

    // --- Actions ---
    const navSetter = createSetter(state, 'navigation');
    const selSetter = createSetter(state, 'selection');
    const notifSetter = createSetter(state, 'notification');
    const uiSetter = createSetter(state, 'ui');
    const locSetter = createSetter(state, 'location');

    const actions: ReactiveStoreActions = {
        // Navigation
        setActiveView: navSetter('activeView'),
        setSidebarViewMode: navSetter('sidebarViewMode'),
        setIsSidebarOpen: navSetter('isSidebarOpen'),
        setSearchTerm: navSetter('searchTerm'),
        setSortOrder: navSetter('sortOrder'),
        setNotesSection: navSetter('notesSection'),
        setNotesMode: navSetter('notesMode'),
        setNotesGroup: navSetter('notesGroup'),
        setHistoryShare: navSetter('historyShare'),
        setContextShare: navSetter('contextShare'),
        setIsContextOpen: navSetter('isContextOpen'),
        setNoteTab: navSetter('noteTab'),
        setSettingsTab: navSetter('settingsTab'),
        setUisgMode: navSetter('uisgMode'),

        // Selection
        setSelectedNoteId: selSetter('selectedNoteId'),
        setMatchingNoteId: selSetter('matchingNoteId'),
        setSelectedChatPubkey: selSetter('selectedChatPubkey'),

        // Notifications
        addMatch: (note) => state.update(s => ({
            notification: {
                ...s.notification,
                matches: [note, ...s.notification.matches.slice(0, 49)],
                notificationCount: s.notification.notificationCount + 1,
            }
        })),
        clearNotifications: () => state.update({
            notification: { ...state.get().notification, matches: [], notificationCount: 0 }
        }),
        incrementChatNotification: () => state.update(s => ({
            notification: { ...s.notification, chatNotificationCount: s.notification.chatNotificationCount + 1 }
        })),
        resetChatNotification: () => state.update({
            notification: { ...state.get().notification, chatNotificationCount: 0 }
        }),

        // UI
        setIsPaletteOpen: uiSetter('isPaletteOpen'),
        setIsHelpOpen: uiSetter('isHelpOpen'),

        // Location
        setUserLocation: locSetter('userLocation'),
        refreshUserLocation: () => {
            if (typeof navigator !== 'undefined' && navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    pos => actions.setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                    () => actions.setUserLocation(null)
                );
            }
        },

        // Settings
        setSettings: createTopLevelSetter<AppSettings>(state, 'settings'),

        // Notes
        setNotes: createTopLevelSetter<Note[]>(state, 'notes'),
        setNotesLoading: createTopLevelSetter<boolean>(state, 'notesLoading'),
        addNote: (note) => state.update(s => ({ notes: [note, ...s.notes] })),
        updateNote: (note) => state.update(s => ({
            notes: s.notes.map(n => n.id === note.id ? note : n)
        })),
        deleteNote: (id) => state.update(s => ({
            notes: s.notes.map(n => n.id === id ? { ...n, deletedAt: new Date().toISOString() } : n)
        })),
        restoreNote: (id) => state.update(s => ({
            notes: s.notes.map(n => {
                if (n.id !== id) return n;
                const copy = { ...n };
                delete copy.deletedAt;
                return copy;
            })
        })),
        permanentlyDeleteNote: (id) => state.update(s => ({
            notes: s.notes.filter(n => n.id !== id)
        })),
    };

    return Object.assign(state, {
        activeView,
        sidebarViewMode,
        isSidebarOpen,
        searchTerm,
        sortOrder,
        notesSection,
        notesMode,
        notesGroup,
        historyShare,
        contextShare,
        isContextOpen,
        noteTab,
        settingsTab,
        uisgMode,
        selectedNoteId,
        matchingNoteId,
        selectedChatPubkey,
        matches,
        notificationCount,
        chatNotificationCount,
        isPaletteOpen,
        isHelpOpen,
        userLocation,
        settings,
        notes,
        notesLoading,
        actions,
    });
}