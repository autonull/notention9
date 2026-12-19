import { createContext, useContext, useState, type ReactNode } from 'react';

interface PendingConfirmation {
    action: string;
    consequence: string;
}

interface PendingConfirmationsContextValue {
    pendingConfirmations: PendingConfirmation[];
    addPendingConfirmation: (confirmation: PendingConfirmation) => void;
    removePendingConfirmation: (action: string) => void;
    clearPendingConfirmations: () => void;
}

const PendingConfirmationsContext = createContext<PendingConfirmationsContextValue | null>(null);

export function PendingConfirmationsProvider({ children }: { children: ReactNode }) {
    const [pendingConfirmations, setPendingConfirmations] = useState<PendingConfirmation[]>([]);

    return (
        <PendingConfirmationsContext.Provider value={{
            pendingConfirmations,
            addPendingConfirmation: (confirmation: PendingConfirmation) => {
                setPendingConfirmations(prev => [...prev, confirmation]);
            },
            removePendingConfirmation: (action: string) => {
                setPendingConfirmations(prev => prev.filter(c => c.action !== action));
            },
            clearPendingConfirmations: () => {
                setPendingConfirmations([]);
            },
        }}>
            {children}
        </PendingConfirmationsContext.Provider>
    );
}

export function usePendingConfirmations(): PendingConfirmationsContextValue {
    const context = useContext(PendingConfirmationsContext);
    if (!context) {
        throw new Error('usePendingConfirmations must be used within a PendingConfirmationsProvider');
    }
    return context;
}