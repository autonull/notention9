/**
 * Reactive Store - Type Definitions
 * 
 * All TypeScript types, interfaces, and default values for the reactive store.
 */

import { type Store, type Computed } from './signals.js';
import type { View, NoteMode, NotesSection, NotesGroup, SidebarViewMode, SortOrder, NoteTab, SettingsTab, AppSettings, Note } from '../types/index.js';
import type { GeoCoords } from '../utils/geo.js';
import { DEFAULT_APP_SETTINGS } from '../config/index.js';

// ============================================================================
// State Types
// ============================================================================

/** Navigation state (from ViewNavigationContext) */
export interface NavigationState {
    activeView: View;
    sidebarViewMode: SidebarViewMode;
    isSidebarOpen: boolean;
    searchTerm: string;
    sortOrder: SortOrder;
    notesSection: NotesSection;
    notesMode: NoteMode;
    notesGroup: NotesGroup;
    historyShare: number;
    contextShare: number;
    isContextOpen: boolean;
    noteTab: NoteTab;
    settingsTab: SettingsTab;
    uisgMode: string;
}

/** Selection state (from ViewSelectionContext) */
export interface SelectionState {
    selectedNoteId: string | null;
    matchingNoteId: string | null;
    selectedChatPubkey: string | null;
}

/** Notification state (from ViewNotificationContext) */
export interface NotificationState {
    matches: Note[];
    notificationCount: number;
    chatNotificationCount: number;
}

/** UI State (from ViewUIStateContext) */
export interface UIState {
    isPaletteOpen: boolean;
    isHelpOpen: boolean;
}

/** Location state (from ViewLocationContext) */
export interface LocationState {
    userLocation: GeoCoords | null;
}

/** Complete reactive store state */
export interface ReactiveStoreState {
    navigation: NavigationState;
    selection: SelectionState;
    notification: NotificationState;
    ui: UIState;
    location: LocationState;
    settings: AppSettings;
    notes: Note[];
    notesLoading: boolean;
}

/** Default navigation state */
export const DEFAULT_NAVIGATION_STATE: NavigationState = {
    activeView: 'notes',
    sidebarViewMode: 'list',
    isSidebarOpen: false,
    searchTerm: '',
    sortOrder: 'updatedAt_desc',
    notesSection: 'all',
    notesMode: 'list',
    notesGroup: 'status',
    historyShare: 22,
    contextShare: 20,
    isContextOpen: false,
    noteTab: 'next',
    settingsTab: 'general',
    uisgMode: 'graph',
};

/** Default selection state */
export const DEFAULT_SELECTION_STATE: SelectionState = {
    selectedNoteId: null,
    matchingNoteId: null,
    selectedChatPubkey: null,
};

/** Default notification state */
export const DEFAULT_NOTIFICATION_STATE: NotificationState = {
    matches: [],
    notificationCount: 0,
    chatNotificationCount: 0,
};

/** Default UI state */
export const DEFAULT_UI_STATE: UIState = {
    isPaletteOpen: false,
    isHelpOpen: false,
};

/** Default location state */
export const DEFAULT_LOCATION_STATE: LocationState = {
    userLocation: null,
};

/** Create initial state */
export function createInitialState(): ReactiveStoreState {
    return {
        navigation: DEFAULT_NAVIGATION_STATE,
        selection: DEFAULT_SELECTION_STATE,
        notification: DEFAULT_NOTIFICATION_STATE,
        ui: DEFAULT_UI_STATE,
        location: DEFAULT_LOCATION_STATE,
        settings: DEFAULT_APP_SETTINGS,
        notes: [],
        notesLoading: true,
    };
}

// ============================================================================
// Store Interface
// ============================================================================

/** Reactive store with typed selectors */
export interface ReactiveStore extends Store<ReactiveStoreState> {
    // Navigation selectors
    readonly activeView: Computed<View>;
    readonly sidebarViewMode: Computed<SidebarViewMode>;
    readonly isSidebarOpen: Computed<boolean>;
    readonly searchTerm: Computed<string>;
    readonly sortOrder: Computed<SortOrder>;
    readonly notesSection: Computed<NotesSection>;
    readonly notesMode: Computed<NoteMode>;
    readonly notesGroup: Computed<NotesGroup>;
    readonly historyShare: Computed<number>;
    readonly contextShare: Computed<number>;
    readonly isContextOpen: Computed<boolean>;
    readonly noteTab: Computed<NoteTab>;
    readonly settingsTab: Computed<SettingsTab>;
    readonly uisgMode: Computed<string>;
    
    // Selection selectors
    readonly selectedNoteId: Computed<string | null>;
    readonly matchingNoteId: Computed<string | null>;
    readonly selectedChatPubkey: Computed<string | null>;
    
    // Notification selectors
    readonly matches: Computed<Note[]>;
    readonly notificationCount: Computed<number>;
    readonly chatNotificationCount: Computed<number>;
    
    // UI selectors
    readonly isPaletteOpen: Computed<boolean>;
    readonly isHelpOpen: Computed<boolean>;
    
    // Location selectors
    readonly userLocation: Computed<GeoCoords | null>;
    
    // Settings selectors
    readonly settings: Computed<AppSettings>;
    
    // Notes selectors
    readonly notes: Computed<Note[]>;
    readonly notesLoading: Computed<boolean>;
    
    // Actions
    readonly actions: ReactiveStoreActions;
}

/** Actions for reactive store */
export interface ReactiveStoreActions {
    // Navigation actions
    setActiveView: (view: View) => void;
    setSidebarViewMode: (mode: SidebarViewMode) => void;
    setIsSidebarOpen: (open: boolean) => void;
    setSearchTerm: (term: string) => void;
    setSortOrder: (order: SortOrder) => void;
    setNotesSection: (section: NotesSection) => void;
    setNotesMode: (mode: NoteMode) => void;
    setNotesGroup: (group: NotesGroup) => void;
    setHistoryShare: (share: number) => void;
    setContextShare: (share: number) => void;
    setIsContextOpen: (open: boolean) => void;
    setNoteTab: (tab: NoteTab) => void;
    setSettingsTab: (tab: SettingsTab) => void;
    setUisgMode: (mode: string) => void;
    
    // Selection actions
    setSelectedNoteId: (id: string | null) => void;
    setMatchingNoteId: (id: string | null) => void;
    setSelectedChatPubkey: (pubkey: string | null) => void;
    
    // Notification actions
    addMatch: (note: Note) => void;
    clearNotifications: () => void;
    incrementChatNotification: () => void;
    resetChatNotification: () => void;
    
    // UI actions
    setIsPaletteOpen: (open: boolean) => void;
    setIsHelpOpen: (open: boolean) => void;
    
    // Location actions
    setUserLocation: (location: GeoCoords | null) => void;
    refreshUserLocation: () => void;
    
    // Settings actions
    setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void;
    
    // Notes actions
    setNotes: (notes: Note[] | ((prev: Note[]) => Note[])) => void;
    setNotesLoading: (loading: boolean) => void;
    addNote: (note: Note) => void;
    updateNote: (note: Note) => void;
    deleteNote: (id: string) => void;
    restoreNote: (id: string) => void;
    permanentlyDeleteNote: (id: string) => void;
}