import React, { createContext, type ReactNode, useState } from 'react';
import type { NostrEvent, Property } from '@notention/core';
import { useToast } from '../../hooks/useToast';
import { Logger } from '@notention/core/utils';

export interface MatchResult {
    localNoteId: string;
    event: NostrEvent;
    score: number;
    timestamp: number;
    satisfied?: Property[];
}

export interface ViewNotificationContextType {
    matches: MatchResult[];
    addMatch: (match: MatchResult) => void;
    clearNotifications: () => void;
    notificationCount: number;
    chatNotificationCount: number;
    incrementChatNotification: () => void;
    resetChatNotification: () => void;
}

const ViewNotificationContext = createContext<ViewNotificationContextType | undefined>(undefined);

export function ViewNotificationProvider({ children }: { children: ReactNode }) {
    const [matches, setMatches] = useState<MatchResult[]>([]);
    const [chatNotificationCount, setChatNotificationCount] = useState(0);
    const { addToast } = useToast();
    const logger = Logger.getInstance();

    const notificationCount = matches.length;

    return (
        <ViewNotificationContext.Provider
            value={{
                matches,
                addMatch: (match: MatchResult) => {
                    setMatches(prev => {
                        if (prev.some(m => m.event.id === match.event.id && m.localNoteId === match.localNoteId)) {
                            return prev;
                        }
                        return [match, ...prev];
                    });
                },
                clearNotifications: () => {
                    setMatches([]);
                },
                notificationCount,
                chatNotificationCount,
                incrementChatNotification: () => setChatNotificationCount(c => c + 1),
                resetChatNotification: () => setChatNotificationCount(0)
            }}
        >
            {children}
        </ViewNotificationContext.Provider>
    );
}

export { ViewNotificationContext };
export const useViewNotification = () => {
    const ctx = React.useContext(ViewNotificationContext);
    if (!ctx) throw new Error('useViewNotification must be used within ViewNotificationProvider');
    return ctx;
};