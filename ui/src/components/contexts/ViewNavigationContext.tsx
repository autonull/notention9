import React, { createContext, ReactNode, useState, useEffect } from 'react';
import { useLocalForage } from '../../hooks/useLocalForage';
import type { NoteMode, NoteTab, NotesGroup, NotesSection, SettingsTab, SidebarViewMode, SortOrder, View } from '@notention/core';
import { STORAGE_KEYS } from '../../config/storageKeys';
import { getUrlRouter } from '../../utils/UrlRouter';
import { getSelectedVariant, getDefaultVariant, getSurfaceVariants } from '../../dev/generatedMatchCard';
import type { AppSettings } from '@notention/core';
import { useSettings } from '../../hooks/useSettingsContext';

export type { NoteMode, NoteTab, NotesSection, SettingsTab };

function getInitialView(): View {
    if (typeof window !== 'undefined') {
        try {
            return getUrlRouter().parse(window.location.hash).view;
        } catch {
            return 'notes';
        }
    }
    return 'notes';
}

function getInitialSettingsTab(): SettingsTab {
    if (typeof window !== 'undefined') {
        try {
            return getUrlRouter().parse(window.location.hash).settingsTab;
        } catch {
            return 'general';
        }
    }
    return 'general';
}

export interface ViewNavigationContextType {
    activeView: View;
    setActiveView: (view: View) => void;
    sidebarViewMode: SidebarViewMode;
    setSidebarViewMode: (mode: SidebarViewMode) => void;
    isSidebarOpen: boolean;
    setIsSidebarOpen: (isOpen: boolean) => void;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    sortOrder: SortOrder;
    setSortOrder: (order: SortOrder) => void;
    notesSection: NotesSection;
    setNotesSection: (section: NotesSection) => void;
    notesMode: NoteMode;
    setNotesMode: (mode: NoteMode) => void;
    notesGroup: NotesGroup;
    setNotesGroup: (group: NotesGroup) => void;
    historyShare: number;
    setHistoryShare: (share: number) => void;
    contextShare: number;
    setContextShare: (share: number) => void;
    isContextOpen: boolean;
    setIsContextOpen: (isOpen: boolean) => void;
    noteTab: NoteTab;
    setNoteTab: (tab: NoteTab) => void;
    settingsTab: SettingsTab;
    setSettingsTab: (tab: SettingsTab) => void;
    uisgMode: string;
    setUisgMode: (mode: string) => void;
}

const ViewNavigationContext = createContext<ViewNavigationContextType | undefined>(undefined);

export function ViewNavigationProvider({ children }: { children: ReactNode }) {
    const [sortOrder, setSortOrder] = useLocalForage<SortOrder>(STORAGE_KEYS.sortOrder, 'updatedAt_desc');
    const [sidebarViewMode, setSidebarViewMode] = useLocalForage<SidebarViewMode>(STORAGE_KEYS.sidebarViewMode, 'list');
    const [notesSection, setNotesSection] = useLocalForage<NotesSection>(STORAGE_KEYS.notesSection, 'all');
    const [notesMode, setNotesMode] = useLocalForage<NoteMode>(STORAGE_KEYS.notesMode, 'list');
    const [notesGroup, setNotesGroup] = useLocalForage<NotesGroup>(STORAGE_KEYS.notesGroup, 'status');
    const [historyShare, setHistoryShare] = useLocalForage<number>(STORAGE_KEYS.historyShare, 22);
    const [contextShare, setContextShare] = useLocalForage<number>(STORAGE_KEYS.contextShare, 20);
    const [isContextOpen, setIsContextOpen] = useLocalForage<boolean>(STORAGE_KEYS.contextOpen, false);

    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeView, setActiveView] = useState<View>(getInitialView);
    const [searchTerm, setSearchTerm] = useState('');
    const [noteTab, setNoteTab] = useState<NoteTab>('next');
    const [settingsTab, setSettingsTab] = useState<SettingsTab>(getInitialSettingsTab);
    const [uisgMode, setUisgMode] = useState<string>('graph');

    // Access settings for density
    const { setSettings } = useSettings();

    // Initialize notesMode from UISG variant resolution on first render
    // Priority: URL/env override > stored preference > graph default
    useEffect(() => {
        const resolvedVariant = getSelectedVariant('surface.notesview');
        const defaultVariant = getDefaultVariant('surface.notesview');
        
        if (resolvedVariant && resolvedVariant !== defaultVariant) {
            // URL or env override - apply immediately (don't persist to localForage)
            applyVariantToView(resolvedVariant, setNotesMode, setNotesGroup, setSidebarViewMode, setSettings);
        } else if (defaultVariant && notesMode === 'list' && notesGroup === 'status' && sidebarViewMode === 'list') {
            // No user preference stored yet (still at defaults), apply graph default
            applyVariantToView(defaultVariant, setNotesMode, setNotesGroup, setSidebarViewMode, setSettings);
        }
        // If user has a stored preference (not at defaults), keep it - don't override
    }, []); // Run once on mount

    // Initialize notecontextrail variant (context rail placement/density)
    useEffect(() => {
        const resolvedVariant = getSelectedVariant('surface.notecontextrail');
        const defaultVariant = getDefaultVariant('surface.notecontextrail');
        
        const variant = resolvedVariant ?? defaultVariant;
        if (variant) {
            // Apply context rail variant - currently only 'dense' variant exists
            // This could map to density settings or rail width in the future
            if (variant === 'dense') {
                setSettings(prev => ({ ...prev, density: 'compact' }));
            }
        }
    }, []);

    // Initialize help-system variant (onboarding path)
    useEffect(() => {
        const resolvedVariant = getSelectedVariant('surface.help-system');
        const defaultVariant = getDefaultVariant('surface.help-system');
        
        const variant = resolvedVariant ?? defaultVariant;
        if (variant) {
            // Store the help system variant for use by HelpSystem component
            // This could be read via a context or directly from URL/env
            if (typeof window !== 'undefined') {
                localStorage.setItem('notention:help-variant', variant);
            }
        }
    }, []);

    // Helper to map graph variant to view settings
    function applyVariantToView(
        variant: string,
        setNotesMode: (mode: NoteMode) => void,
        setNotesGroup: (group: NotesGroup) => void,
        setSidebarViewMode: (mode: SidebarViewMode) => void,
        setSettings: (settings: AppSettings | ((prev: AppSettings) => AppSettings)) => void
    ) {
        const layoutMap: Record<string, { mode?: NoteMode; group?: NotesGroup; sidebar?: SidebarViewMode }> = {
            'sidebar-docked': { mode: 'list', group: 'status', sidebar: 'list' },
            'sidebar-collapsed': { mode: 'list', group: 'status', sidebar: 'list' }, // collapsed is UI state, not persisted
            'sidebar-tabs': { mode: 'list', group: 'status', sidebar: 'list' },
            'board-scroll': { mode: 'board', group: 'status', sidebar: 'list' },
            'board-fit-columns': { mode: 'board', group: 'status', sidebar: 'list' },
        };
        const densityMap: Record<string, AppSettings['density']> = {
            'compact': 'compact',
            'dense': 'compact',
            'dense-ai': 'compact',
            'ai-dense-v2': 'compact',
        };

        const layout = layoutMap[variant];
        if (layout) {
            if (layout.mode) setNotesMode(layout.mode);
            if (layout.group) setNotesGroup(layout.group);
            if (layout.sidebar) setSidebarViewMode(layout.sidebar);
        }
        const density = densityMap[variant];
        if (density) {
            setSettings(prev => ({ ...prev, density }));
        }
    }

    return (
        <ViewNavigationContext.Provider
            value={{
                activeView,
                setActiveView,
                sidebarViewMode,
                setSidebarViewMode,
                isSidebarOpen,
                setIsSidebarOpen,
                searchTerm,
                setSearchTerm,
                sortOrder,
                setSortOrder,
                notesSection,
                setNotesSection,
                notesMode,
                setNotesMode,
                notesGroup,
                setNotesGroup,
                historyShare,
                setHistoryShare,
                contextShare,
                setContextShare,
                isContextOpen,
                setIsContextOpen,
                noteTab,
                setNoteTab,
                settingsTab,
                setSettingsTab,
                uisgMode,
                setUisgMode,
            }}
        >
            {children}
        </ViewNavigationContext.Provider>
    );
}

export { ViewNavigationContext };
export const useViewNavigation = () => {
    const ctx = React.useContext(ViewNavigationContext);
    if (!ctx) throw new Error('useViewNavigation must be used within ViewNavigationProvider');
    return ctx;
};
