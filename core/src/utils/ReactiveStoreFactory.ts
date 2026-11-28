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
    const actions: ReactiveStoreActions = {
        // Navigation
        setActiveView: (view) => state.update({ navigation: { ...state.get().navigation, activeView: view } }),
        setSidebarViewMode: (mode) => state.update({ navigation: { ...state.get().navigation, sidebarViewMode: mode } }),
        setIsSidebarOpen: (open) => state.update({ navigation: { ...state.get().navigation, isSidebarOpen: open } }),
        setSearchTerm: (term) => state.update({ navigation: { ...state.get().navigation, searchTerm: term } }),
        setSortOrder: (order) => state.update({ navigation: { ...state.get().navigation, sortOrder: order } }),
        setNotesSection: (section) => state.update({ navigation: { ...state.get().navigation, notesSection: section } }),
        setNotesMode: (mode) => state.update({ navigation: { ...state.get().navigation, notesMode: mode } }),
        setNotesGroup: (group) => state.update({ navigation: { ...state.get().navigation, notesGroup: group } }),
        setHistoryShare: (share) => state.update({ navigation: { ...state.get().navigation, historyShare: share } }),
        setContextShare: (share) => state.update({ navigation: { ...state.get().navigation, contextShare: share } }),
        setIsContextOpen: (open) => state.update({ navigation: { ...state.get().navigation, isContextOpen: open } }),
        setNoteTab: (tab) => state.update({ navigation: { ...state.get().navigation, noteTab: tab } }),
        setSettingsTab: (tab) => state.update({ navigation: { ...state.get().navigation, settingsTab: tab } }),
        setUisgMode: (mode) => state.update({ navigation: { ...state.get().navigation, uisgMode: mode } }),

        // Selection
        setSelectedNoteId: (id) => state.update({ selection: { ...state.get().selection, selectedNoteId: id } }),
        setMatchingNoteId: (id) => state.update({ selection: { ...state.get().selection, matchingNoteId: id } }),
        setSelectedChatPubkey: (pubkey) => state.update({ selection: { ...state.get().selection, selectedChatPubkey: pubkey } }),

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
        setIsPaletteOpen: (open) => state.update({ ui: { ...state.get().ui, isPaletteOpen: open } }),
        setIsHelpOpen: (open) => state.update({ ui: { ...state.get().ui, isHelpOpen: open } }),

        // Location
        setUserLocation: (location) => state.update({ location: { ...state.get().location, userLocation: location } }),
        refreshUserLocation: () => {
            if (typeof navigator !== 'undefined' && navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    pos => actions.setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
                    () => actions.setUserLocation(null)
                );
            }
        },

        // Settings
        setSettings: (settings) => state.update(s => ({
            settings: typeof settings === 'function' ? settings(s.settings) : settings
        })),

        // Notes
        setNotes: (notes) => state.update(s => ({
            notes: typeof notes === 'function' ? notes(s.notes) : notes
        })),
        setNotesLoading: (loading) => state.update({ notesLoading: loading }),
        addNote: (note) => state.update(s => ({ notes: [note, ...s.notes] })),
        updateNote: (note) => state.update(s => ({
            notes: s.notes.map(n => n.id === note.id ? note : n)
        })),
        deleteNote: (id) => state.update(s => ({
            notes: s.notes.map(n => n.id === id ? { ...n, deletedAt: new Date().toISOString() } : n)
        })),
        restoreNote: (id) => state.update(s => ({
            notes: s.notes.map(n => n.id === id ? { ...n, deletedAt: undefined } : n)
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

