/**
 * Reactive Store - Legacy Context Adapters
 * 
 * Adapters to provide legacy context values from reactive store (for gradual migration).
 */

import type { ReactiveStore } from './ReactiveStoreTypes.js';

// ============================================================================
// Legacy Context Adapters
// ============================================================================

/** Adapter to provide legacy context values from reactive store */
export function createLegacyAdapters(store: ReactiveStore) {
    return {
        // ViewNavigationContext
        navigation: {
            activeView: store.activeView,
            setActiveView: store.actions.setActiveView,
            sidebarViewMode: store.sidebarViewMode,
            setSidebarViewMode: store.actions.setSidebarViewMode,
            isSidebarOpen: store.isSidebarOpen,
            setIsSidebarOpen: store.actions.setIsSidebarOpen,
            searchTerm: store.searchTerm,
            setSearchTerm: store.actions.setSearchTerm,
            sortOrder: store.sortOrder,
            setSortOrder: store.actions.setSortOrder,
            notesSection: store.notesSection,
            setNotesSection: store.actions.setNotesSection,
            notesMode: store.notesMode,
            setNotesMode: store.actions.setNotesMode,
            notesGroup: store.notesGroup,
            setNotesGroup: store.actions.setNotesGroup,
            historyShare: store.historyShare,
            setHistoryShare: store.actions.setHistoryShare,
            contextShare: store.contextShare,
            setContextShare: store.actions.setContextShare,
            isContextOpen: store.isContextOpen,
            setIsContextOpen: store.actions.setIsContextOpen,
            noteTab: store.noteTab,
            setNoteTab: store.actions.setNoteTab,
            settingsTab: store.settingsTab,
            setSettingsTab: store.actions.setSettingsTab,
            uisgMode: store.uisgMode,
            setUisgMode: store.actions.setUisgMode,
        },
        
        // ViewSelectionContext
        selection: {
            selectedNoteId: store.selectedNoteId,
            setSelectedNoteId: store.actions.setSelectedNoteId,
            matchingNoteId: store.matchingNoteId,
            setMatchingNoteId: store.actions.setMatchingNoteId,
            selectedChatPubkey: store.selectedChatPubkey,
            setSelectedChatPubkey: store.actions.setSelectedChatPubkey,
        },
        
        // ViewNotificationContext
        notification: {
            matches: store.matches,
            addMatch: store.actions.addMatch,
            clearNotifications: store.actions.clearNotifications,
            notificationCount: store.notificationCount,
            chatNotificationCount: store.chatNotificationCount,
            incrementChatNotification: store.actions.incrementChatNotification,
            resetChatNotification: store.actions.resetChatNotification,
        },
        
        // ViewUIStateContext
        ui: {
            isPaletteOpen: store.isPaletteOpen,
            setIsPaletteOpen: store.actions.setIsPaletteOpen,
            isHelpOpen: store.isHelpOpen,
            setIsHelpOpen: store.actions.setIsHelpOpen,
        },
        
        // ViewLocationContext
        location: {
            userLocation: store.userLocation,
            refreshUserLocation: store.actions.refreshUserLocation,
        },
        
        // SettingsContext
        settings: {
            settings: store.settings,
            setSettings: store.actions.setSettings,
            settingsLoading: store.notesLoading,
        },
        
        // Notes
        notes: {
            notes: store.notes,
            loading: store.notesLoading,
            addNote: store.actions.addNote,
            updateNote: store.actions.updateNote,
            deleteNote: store.actions.deleteNote,
            restoreNote: store.actions.restoreNote,
            permanentlyDeleteNote: store.actions.permanentlyDeleteNote,
        },
    };
}