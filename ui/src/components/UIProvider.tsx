import React, {type ReactNode} from 'react';
import {SettingsProvider} from './contexts/SettingsContext';
import {NotesProvider} from './contexts/NotesContext';
import {ToastProvider} from './contexts/ToastProvider';

export function UIProvider({children}: { children: ReactNode }) {
    return (
        <SettingsProvider>
            <NotesProvider>
                <ToastProvider>
                    {children}
                </ToastProvider>
            </NotesProvider>
        </SettingsProvider>
    );
}