import React, {createContext, type ReactNode} from 'react';
import {useNotesData, type UseNotesDataResult} from '../../hooks/data/useNotesData';

// Expose the full data interface
type NotesContextType = UseNotesDataResult;

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export function NotesProvider({
                                  children,
                              }: { children: ReactNode }) {
    const notesData = useNotesData();

    return (
        <NotesContext.Provider value={notesData}>
            {children}
        </NotesContext.Provider>
    );
};

export {NotesContext};
