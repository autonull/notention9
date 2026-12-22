import {useCallback} from 'react';
import {useNotes} from './useNotes';
import {useView} from './useViewContext';
import type {Note} from '@notention/core/notes';
import type {Property} from '@notention/core/ontology';
import {parseProperties, NotePipeline} from '@notention/core/notes';

export function useNoteActions() {
    const {addNote, updateNote, notes} = useNotes();
    const {setSelectedNoteId, setActiveView} = useView();

    const createNoteAndNavigate = useCallback((
        title: string | undefined,
        content: string,
        explicitProperties?: Property[],
        overrides?: Partial<Note>
    ) => {
        const baseNote = addNote({title: title || 'Untitled Note', ...overrides});

        // If properties are not explicitly provided, parse them from content
        const properties = explicitProperties ?? parseProperties(content);

        const updatedNote = NotePipeline.setPriority({
            ...baseNote,
            ...overrides,
            content,
            properties
        }, 1.0);

        updateNote(updatedNote);
        setSelectedNoteId(updatedNote.id);
        setActiveView('notes');

        return updatedNote;
    }, [addNote, updateNote, setSelectedNoteId, setActiveView]);

    const promoteNote = useCallback((noteId: string) => {
        const note = notes.find(n => n.id === noteId);
        if (note) {
            updateNote(NotePipeline.setPriority(note, 1.0));
        }
    }, [notes, updateNote]);

    return {
        createNoteAndNavigate,
        promoteNote
    };
}
