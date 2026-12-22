import React, { createContext, type ReactNode, useState } from 'react';
import { useLocalForage } from '../../hooks/useLocalForage';
import { useToast } from '../../hooks/useToast';
import type { NostrEvent, Property, SidebarViewMode, SortOrder, View, GeoCoords } from '@notention/core';
import { Logger } from '@notention/core/utils';
import { getCurrentPosition } from '../../utils/geolocation';
import { STORAGE_KEYS } from '../../config/storageKeys';

export interface MatchResult {
    localNoteId: string;
    event: NostrEvent;
    score: number;
    timestamp: number;
    satisfied?: Property[];
}

export interface ViewContextType {
    sortOrder: SortOrder;
    setSortOrder: (order: SortOrder) => void;
    activeView: View;
    setActiveView: (view: View) => void;
    sidebarViewMode: SidebarViewMode;
    setSidebarViewMode: (mode: SidebarViewMode) => void;
    userLocation: GeoCoords | null;
    refreshUserLocation: () => Promise<void>;
    selectedNoteId: string | null;
    setSelectedNoteId: (id: string | null) => void;
    matchingNoteId: string | null;
    setMatchingNoteId: (id: string | null) => void;
    selectedChatPubkey: string | null;
    setSelectedChatPubkey: (pubkey: string | null) => void;
    notificationCount: number;
    matches: MatchResult[];
    addMatch: (match: MatchResult) => void;
    clearNotifications: () => void;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    isSidebarOpen: boolean;
    setIsSidebarOpen: (isOpen: boolean) => void;
    chatNotificationCount: number;
    incrementChatNotification: () => void;
    resetChatNotification: () => void;
    isPaletteOpen: boolean;
    setIsPaletteOpen: (isOpen: boolean) => void;
    isHelpOpen: boolean;
    setIsHelpOpen: (isOpen: boolean) => void;
}

const ViewContext = createContext<ViewContextType | undefined>(undefined);

export function ViewProvider({ children }: { children: ReactNode }) {
    const [sortOrder, setSortOrder] = useLocalForage<SortOrder>(STORAGE_KEYS.sortOrder, 'updatedAt_desc');
    const [sidebarViewMode, setSidebarViewMode] = useLocalForage<SidebarViewMode>(STORAGE_KEYS.sidebarViewMode, 'list');

    // UI State
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isPaletteOpen, setIsPaletteOpen] = useState(false);
    const [isHelpOpen, setIsHelpOpen] = useState(false);

    // Navigation State
    const [activeView, setActiveView] = useState<View>('notes');
    const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
    const [matchingNoteId, setMatchingNoteId] = useState<string | null>(null);
    const [selectedChatPubkey, setSelectedChatPubkey] = useState<string | null>(null);

    // Data State
    const [userLocation, setUserLocation] = useState<GeoCoords | null>(null);
    const [matches, setMatches] = useState<MatchResult[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [chatNotificationCount, setChatNotificationCount] = useState(0);

    const { addToast } = useToast();
    const notificationCount = matches.length;
    const logger = Logger.getInstance();

    const addMatch = (match: MatchResult) => {
        setMatches(prev => {
            if (prev.some(m => m.event.id === match.event.id && m.localNoteId === match.localNoteId)) {
                return prev;
            }
            return [match, ...prev];
        });
    };

    const clearNotifications = () => {
        setMatches([]);
    };

    const incrementChatNotification = () => setChatNotificationCount(c => c + 1);
    const resetChatNotification = () => setChatNotificationCount(0);

    const refreshUserLocation = async () => {
        try {
            const loc = await getCurrentPosition();
            setUserLocation(loc);
        } catch (e) {
            logger.error("Failed to get location", e instanceof Error ? e : new Error(String(e)));
            addToast("Could not access location for 'Nearest' sort", 'error');
        }
    };

    return (
        <ViewContext.Provider
            value={{
                activeView,
                setActiveView,
                sidebarViewMode,
                setSidebarViewMode,
                userLocation,
                refreshUserLocation,
                selectedNoteId,
                setSelectedNoteId,
                matchingNoteId,
                setMatchingNoteId,
                selectedChatPubkey,
                setSelectedChatPubkey,
                notificationCount,
                matches,
                addMatch,
                clearNotifications,
                searchTerm,
                setSearchTerm,
                sortOrder,
                setSortOrder,
                isSidebarOpen,
                setIsSidebarOpen,
                chatNotificationCount,
                incrementChatNotification,
                resetChatNotification,
                isPaletteOpen,
                setIsPaletteOpen,
                isHelpOpen,
                setIsHelpOpen
            }}
        >
            {children}
        </ViewContext.Provider>
    );
}

export { ViewContext };
