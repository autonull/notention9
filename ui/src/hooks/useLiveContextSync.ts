import { useEffect } from 'react';
import { profileRegistry } from '@notention/core/ui/ProfileRegistry';
import { useNoteContext } from '../components/contexts/NoteContext';

/**
 * Hook to synchronize the live context from UI to the core ProfileRegistry.
 * This enables dynamic profile selection based on runtime signals
 * (viewport, connectivity, settings, modality, etc.).
 */
export function useLiveContextSync(): void {
    const { liveContext } = useNoteContext();

    useEffect(() => {
        profileRegistry.setLiveContext(liveContext);
    }, [liveContext]);
}

export function useLiveContextSyncOnce(): void {
    const { liveContext } = useNoteContext();

    useEffect(() => {
        profileRegistry.setLiveContext(liveContext);
    }, []); // Only run once on mount
}