import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '../useSettingsContext';
import { useNotesData } from './useNotesData';
import { createNotePersistence } from './notePersistence';
import type { Note } from '@notention/core/notes';
import {
    createSyncEngine,
    type SyncEngine,
    type NoteRevision,
    type SyncConflict,
    revisionToNote,
    createRevisionEvent,
    createHeadEvent,
} from '@notention/core/notes';

interface UseSyncResult {
    isEnabled: boolean;
    isSyncing: boolean;
    lastSyncAt: number | null;
    pendingConflicts: SyncConflict[];
    enableSync: (privkeyHex: string) => void;
    disableSync: () => void;
    syncNow: () => Promise<void>;
    resolveConflict: (noteId: string, resolution: 'local' | 'remote' | 'merge') => void;
    getConflictDetails: (noteId: string) => SyncConflict | undefined;
}

export function useSync(): UseSyncResult {
    const { settings, setSettings } = useSettings();
    const { notes, upsertNote } = useNotesData();
    const [syncEngine, setSyncEngine] = useState<SyncEngine | null>(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
    const [pendingConflicts, setPendingConflicts] = useState<SyncConflict[]>([]);
    const persistenceRef = useRef(createNotePersistence({
        settingsOntology: settings.ontology || [],
        settingsNostr: settings.nostr
            ? { ...settings.nostr, privkey: settings.nostr.privkey ?? undefined }
            : undefined,
    }));

    useEffect(() => {
        persistenceRef.current = createNotePersistence({
            settingsOntology: settings.ontology || [],
            settingsNostr: settings.nostr
                ? { ...settings.nostr, privkey: settings.nostr.privkey ?? undefined }
                : undefined,
        });
    }, [settings.ontology, settings.nostr]);

    const isEnabled = !!syncEngine;

    const enableSync = useCallback((privkeyHex: string) => {
        const engine = createSyncEngine(privkeyHex);
        setSyncEngine(engine);

        notes.forEach(note => {
            engine.applyLocalNote(note);
        });

        setLastSyncAt(Date.now());
    }, [notes]);

    const disableSync = useCallback(() => {
        setSyncEngine(null);
        setPendingConflicts([]);
    }, []);

    const syncNow = useCallback(async () => {
        if (!syncEngine || !settings.nostr?.privkey) return;

        setIsSyncing(true);
        try {
            const engine = syncEngine;

            for (const note of notes) {
                if (note.deletedAt) continue;

                const head = engine.getHead(note.id);
                const revision = engine.applyLocalNote(note);

                const revisionEvent = createRevisionEvent(revision, settings.nostr.privkey);
                const headEvent = createHeadEvent({ noteId: revision.noteId, revision: revision.revision, revisionId: revision.revisionId, updatedAt: revision.updatedAt, author: revision.author, isDeleted: revision.isDeleted }, settings.nostr.privkey);

                console.log('[Sync] Would publish revision:', revisionEvent.id);
                console.log('[Sync] Would publish head:', headEvent.id);
            }

            setPendingConflicts(engine.getPendingConflicts());
            setLastSyncAt(Date.now());
        } catch (error) {
            console.error('[Sync] Sync failed:', error);
        } finally {
            setIsSyncing(false);
        }
    }, [syncEngine, notes, settings.nostr?.privkey]);

    const resolveConflict = useCallback((noteId: string, resolution: 'local' | 'remote' | 'merge') => {
        if (!syncEngine) return;

        try {
            const resolvedRevision = syncEngine.resolveConflict(noteId, resolution);
            const note = revisionToNote(resolvedRevision);
            upsertNote(note);
            setPendingConflicts(syncEngine.getPendingConflicts());
        } catch (error) {
            console.error('[Sync] Conflict resolution failed:', error);
        }
    }, [syncEngine, upsertNote]);

    const getConflictDetails = useCallback((noteId: string): SyncConflict | undefined => {
        return pendingConflicts.find(c => c.noteId === noteId);
    }, [pendingConflicts]);

    return {
        isEnabled,
        isSyncing,
        lastSyncAt,
        pendingConflicts,
        enableSync,
        disableSync,
        syncNow,
        resolveConflict,
        getConflictDetails,
    };
}