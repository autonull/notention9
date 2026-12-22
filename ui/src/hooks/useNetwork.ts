import {useCallback, useMemo, useState} from 'react';
import {getPublicKey} from 'nostr-tools';
import type {NostrEvent} from '@notention/core/network/nostr';
import type {Note} from '@notention/core/notes';
import {hexToBytes, NotePipeline, extractPropertiesFromTags, formatPropertyTag, convertEventToNote, SEMANTIC_NOTE_KIND} from '@notention/core/network/nostr';
import {useNostrProfile} from './useNostrProfile';
import {useSettings} from './useSettingsContext';
import {useGardener} from './useGardener';
import {useNostrEvents, useCurrentUserPubkey} from './utils';
import {useNotes} from './useNotes';
import {useToast} from './useToast';
import {useView} from './useViewContext';
import {useMatching} from '../components/contexts/MatchingContext';

interface UseNetworkProps {
    relays?: string[];
    matchAgainst?: Note | null;
}

interface UseNetworkFiltersProps {
    events: NostrEvent[];
    filter: string;
    matchAgainst?: Note | null;
}

interface UseNetworkActionsProps {
    matchAgainst?: Note | null;
}

/**
 * Consolidated network hook combining useNetworkData, useNetworkFilters, useNetworkActions.
 * Replaces the 3-hook chain: useNetworkData -> useNetworkView -> useNetworkFilters/Actions
 */
export function useNetwork({relays, matchAgainst}: UseNetworkProps = {}) {
    const {settings} = useSettings();
    const {learnFromProperties} = useGardener();
    const {addNote, updateNote} = useNotes();
    const {addToast} = useToast();
    const {setActiveView, setMatchingNoteId, setSelectedNoteId} = useView();
    const {matchingService} = useMatching();

    const effectiveRelays = settings.nostr?.relays || relays;
    const pubkey = useCurrentUserPubkey(settings.nostr?.privkey ?? undefined);

    const {
        events,
        isLoading,
        authorPubkeys,
        connect,
        disconnect,
        clear,
        addEvent,
    } = useNostrEvents({
        relays: effectiveRelays,
        kinds: [1, SEMANTIC_NOTE_KIND],
        limit: 50,
        batchMs: 500,
        loadingTimeoutMs: 10000,
        immediate: true,
        onProperties: learnFromProperties,
    });

    const [filter, setFilter] = useState('');

    // Compute profiles from events + current user
    const allAuthorPubkeys = useMemo(() => {
        const pubkeys = new Set(authorPubkeys);
        if (pubkey) pubkeys.add(pubkey);
        if (matchAgainst?.author) pubkeys.add(matchAgainst.author);
        return Array.from(pubkeys);
    }, [authorPubkeys, pubkey, matchAgainst]);

    const profiles = useNostrProfile(allAuthorPubkeys);

    // Filtering and sorting logic (from useNetworkFilters)
    const sortedEvents = useMemo(() => {
        let filtered = [...events];

        if (filter) {
            filtered = filtered.filter(e => e.content.toLowerCase().includes(filter.toLowerCase()));
        }

        if (matchAgainst) {
            return filtered.map(event => {
                const offerNote: Note = convertEventToNote(event);
                const matchDetails = matchingService.matchNotes(matchAgainst, offerNote);
                return {event, score: matchDetails.score * 100, details: matchDetails};
            })
                .sort((a, b) => b.score - a.score)
                .map(item => ({...item.event, score: item.score}))
                .slice(0, 100);
        }

        return filtered
            .sort((a, b) => b.created_at - a.created_at)
            .slice(0, 100);
    }, [events, filter, matchAgainst, matchingService]);

    // Actions (from useNetworkActions)
    const applyMatchToNote = useCallback(async (targetNote: Note, event: NostrEvent) => {
        const props = extractPropertiesFromTags(event.tags);
        if (props.length === 0) {
            addToast("No semantic properties found in this note.", 'warning');
            return;
        }

        const tagsToAdd = props.map(p => formatPropertyTag(p)).join('\n');
        const updatedNote = await NotePipeline.addProperty(targetNote, tagsToAdd);
        updateNote(updatedNote);
        addToast(`Applied ${props.length} properties from match!`, 'success');
    }, [updateNote, addToast]);

    const forkNote = useCallback((event: NostrEvent) => {
        const newNote = addNote();
        const eventNote = convertEventToNote(event);

        const updatedNote = {
            ...newNote,
            title: `Fork of ${eventNote.title || 'Untitled'}`,
            content: eventNote.content,
            properties: eventNote.properties,
            tags: eventNote.tags
        };

        updateNote(updatedNote);
        setSelectedNoteId(newNote.id);
        setActiveView('notes');
        addToast('Note forked successfully!', 'success');
    }, [addNote, updateNote, setSelectedNoteId, setActiveView, addToast]);

    const onNavigateToSettings = useCallback(() => setActiveView('settings'), [setActiveView]);

    return {
        // Connection state
        events,
        isLoading,
        pubkey,
        profiles,
        connect,
        disconnect,
        clear,
        addEvent,
        setEvents: addEvent, // backward compat

        // Filtering
        filter,
        setFilter,
        sortedEvents,

        // Actions
        applyMatchToNote,
        forkNote,
        onNavigateToSettings,
        setMatchingNoteId,
        settings,
    };
}

/**
 * Standalone filtering hook for components that need custom filtering logic.
 * Extracted from useNetwork for composability.
 */
export function useNetworkFilters({events, filter, matchAgainst}: UseNetworkFiltersProps) {
    const {matchingService} = useMatching();

    const sortedEvents = useMemo(() => {
        let filtered = [...events];

        if (filter) {
            filtered = filtered.filter(e => e.content.toLowerCase().includes(filter.toLowerCase()));
        }

        if (matchAgainst) {
            return filtered.map(event => {
                const offerNote: Note = convertEventToNote(event);
                const matchDetails = matchingService.matchNotes(matchAgainst, offerNote);
                return {event, score: matchDetails.score * 100, details: matchDetails};
            })
                .sort((a, b) => b.score - a.score)
                .map(item => ({...item.event, score: item.score}))
                .slice(0, 100);
        }

        return filtered
            .sort((a, b) => b.created_at - a.created_at)
            .slice(0, 100);
    }, [events, filter, matchAgainst, matchingService]);

    return {sortedEvents};
}

/**
 * Standalone actions hook for components that need applyMatch/fork without full network.
 * Extracted from useNetwork for composability.
 */
export function useNetworkActions({matchAgainst}: UseNetworkActionsProps = {}) {
    const {addNote, updateNote} = useNotes();
    const {addToast} = useToast();
    const {setSelectedNoteId, setActiveView} = useView();

    const applyMatchToNote = useCallback(async (targetNote: Note, event: NostrEvent) => {
        const props = extractPropertiesFromTags(event.tags);
        if (props.length === 0) {
            addToast("No semantic properties found in this note.", 'warning');
            return;
        }

        const tagsToAdd = props.map(p => formatPropertyTag(p)).join('\n');
        const updatedNote = await NotePipeline.addProperty(targetNote, tagsToAdd);
        updateNote(updatedNote);
        addToast(`Applied ${props.length} properties from match!`, 'success');
    }, [updateNote, addToast]);

    const forkNote = useCallback((event: NostrEvent) => {
        const newNote = addNote();
        const eventNote = convertEventToNote(event);

        const updatedNote = {
            ...newNote,
            title: `Fork of ${eventNote.title || 'Untitled'}`,
            content: eventNote.content,
            properties: eventNote.properties,
            tags: eventNote.tags
        };

        updateNote(updatedNote);
        setSelectedNoteId(newNote.id);
        setActiveView('notes');
        addToast('Note forked successfully!', 'success');
    }, [addNote, updateNote, setSelectedNoteId, setActiveView, addToast]);

    return {applyMatchToNote, forkNote};
}