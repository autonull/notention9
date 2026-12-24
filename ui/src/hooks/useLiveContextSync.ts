import { useEffect } from 'react';
import { profileRegistry } from '@notention/core/ui/ProfileRegistry';
import { useLiveContext } from '../components/contexts/LiveContextContext';

/**
 * Hook to synchronize the live context from UI to the core ProfileRegistry.
 * This enables dynamic profile selection based on runtime signals
 * (viewport, connectivity, settings, modality, etc.).
 */
export function useLiveContextSync(): void {
    const { liveContext } = useLiveContext();

    useEffect(() => {
        profileRegistry.setLiveContext(liveContext);
    }, [liveContext]);
}

export function useLiveContextSyncOnce(): void {
    const { liveContext } = useLiveContext();

    useEffect(() => {
        profileRegistry.setLiveContext(liveContext);
    }, []); // Only run once on mount
}