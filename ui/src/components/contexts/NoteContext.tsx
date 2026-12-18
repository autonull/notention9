import React, { createContext, useContext, useMemo, useCallback, useState, useEffect, useRef, ReactNode } from 'react';
import { MatchEngine, DEFAULT_ONTOLOGY } from '@notention/core';
import type { Property, OntologyNode, Note, GeoCoords, NostrEvent, OntologyAttribute } from '@notention/core';
import { useSettings } from '../../hooks/useSettingsContext';
import { useLocalForage } from '../../hooks/useLocalForage';
import { useToast } from '../../hooks/useToast';
import { Logger } from '@notention/core';
import { getCurrentPosition } from '../../utils/geolocation';
import { STORAGE_KEYS } from '../../config/storageKeys';
import { useNotes } from '../../hooks/useNotes';
import { useOntologyMatching } from '../../hooks/useOntologyMatching';
import { useFrictionRecorder } from '../../hooks/useFrictionRecorder';
import { useDegradedMode } from '../../hooks/useDegradedMode';
import { useAccessibility } from '../../hooks/useAccessibility';
import { findLocalMatches } from '@notention/core';
import type { PropertySelector } from '../properties/SelectorRegistry';

export interface ScoredMatch {
    note: Note;
    result: import('@notention/core').MatchResult;
    direction: 'outgoing' | 'incoming';
}

export type DeviceType = 'desktop' | 'tablet' | 'mobile';
export type ConnectivityType = 'online' | 'offline' | 'degraded';
export type ModalityType = 'pointer' | 'keyboard' | 'touch';
export type ExpertiseType = 'novice' | 'expert';

export interface LiveContext {
    device: DeviceType;
    connectivity: ConnectivityType;
    modality: ModalityType;
    expertise: ExpertiseType;
    theme: 'light' | 'dark' | 'system';
    density: 'compact' | 'comfortable';
    language: string;
    a11yConstraints: string[];
    viewport: string;
    reducedMotion: boolean;
    highContrast: boolean;
    rtl: boolean;
}

export interface MatchResult {
    localNoteId: string;
    event: NostrEvent;
    score: number;
    timestamp: number;
    satisfied?: Property[];
}

export interface ErrorMessage {
    id: string;
    message: string;
    type: 'error' | 'warning' | 'info';
    timestamp: number;
    autoDismiss?: boolean;
    dismissAfter?: number;
    action?: {
        label: string;
        onClick: () => void;
    };
}

export interface NoteContextValue {
    // Matching
    matches: ScoredMatch[];
    missingDetailKey: string | null;
    actionLabel: string | null;
    refreshMatches: () => void;

    // Suggestions
    suggestions: Record<string, Property[]>;
    addSuggestions: (noteId: string, newSuggestions: Property[]) => void;
    clearSuggestions: (noteId: string) => void;
    removeSuggestion: (noteId: string, suggestion: Property) => void;
    suggestionsLoading: boolean;

    // Selection (note-scoped)
    selectedNoteId: string | null;
    setSelectedNoteId: (id: string | null) => void;
    matchingNoteId: string | null;
    setMatchingNoteId: (id: string | null) => void;

    // Notifications
    matchNotifications: MatchResult[];
    addMatchNotification: (match: MatchResult) => void;
    clearMatchNotifications: () => void;
    matchNotificationCount: number;

    // Location
    userLocation: GeoCoords | null;
    refreshUserLocation: () => Promise<void>;

    // UI State (note-scoped)
    isContextOpen: boolean;
    setIsContextOpen: (isOpen: boolean) => void;
    contextShare: number;
    setContextShare: (share: number) => void;

    // Selectors
    selectors: PropertySelector[];
    registerSelector: (selector: PropertySelector) => void;
    unregisterSelector: (id: string) => void;
    getMatchingSelector: (propertyKey: string, propertyDef: OntologyAttribute) => PropertySelector | null;

    // Errors
    errors: ErrorMessage[];
    addError: (error: Omit<ErrorMessage, 'id' | 'timestamp'>) => string;
    removeError: (id: string) => void;
    clearErrors: () => void;
    dismissError: (id: string) => void;

    // Live context
    liveContext: LiveContext;
    refreshLiveContext: () => void;

    // Ontology matching (computed)
    ontologyMatching: {
        missingDetailKey: string | null;
        actionLabel: string | null;
    };
}

const NoteContext = createContext<NoteContextValue | undefined>(undefined);

interface NoteProviderProps {
    children: ReactNode;
    noteId: string | null;
    note?: Note | null | undefined;
    initialSelectors?: PropertySelector[];
}

function getDeviceType(): DeviceType {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    if (width < 600) return 'mobile';
    if (width < 900) return 'tablet';
    return 'desktop';
}

function getViewport(device: DeviceType): string {
    switch (device) {
        case 'mobile': return 'mobile-390';
        case 'tablet': return 'tablet-834';
        default: return 'desktop-1440';
    }
}

function getExpertise(settings: { developerMode?: boolean }): ExpertiseType {
    return settings.developerMode ? 'expert' : 'novice';
}

function getA11yConstraints(settings: { accessibility?: { reducedMotion?: boolean; highContrast?: boolean } }, screenReaderOptimized: boolean): string[] {
    const constraints: string[] = [];
    if (settings.accessibility?.reducedMotion) constraints.push('reduced-motion');
    if (settings.accessibility?.highContrast) constraints.push('high-contrast');
    if (screenReaderOptimized) constraints.push('screen-reader');
    return constraints;
}

function getRtl(language: string): boolean {
    const rtlLanguages = ['ar', 'he', 'fa', 'ur'];
    const langCode = (language.split('-')[0] ?? '').toLowerCase();
    return rtlLanguages.includes(langCode);
}

export function NoteProvider({ children, noteId, note, initialSelectors }: NoteProviderProps) {
    const { settings } = useSettings();
    const { isDegraded } = useDegradedMode();
    const { settings: a11ySettings } = useAccessibility();
    const { notes, addNote, updateNote } = useNotes();
    const { addToast } = useToast();
    const logger = Logger.getInstance();
    const isDegradedFn = isDegraded as (type: string) => boolean;
    const screenReaderOptimized = a11ySettings.screenReaderOptimized;

    // Matching
    const [matchingEngine] = useState(() => new MatchEngine(settings.ontology ?? DEFAULT_ONTOLOGY));
    const [matches, setMatches] = useState<ScoredMatch[]>([]);

    const refreshMatches = useCallback(() => {
        if (!noteId || !note) {
            setMatches([]);
            return;
        }
        const scored = findLocalMatches(matchingEngine, note, notes.filter(n => n.id !== noteId), 0.3);
        setMatches(scored);
    }, [noteId, note, matchingEngine, notes]);

    useEffect(() => {
        refreshMatches();
    }, [refreshMatches]);

    // Suggestions
    const [suggestions, setSuggestions, suggestionsLoading] = useLocalForage<Record<string, Property[]>>(
        STORAGE_KEYS.suggestions,
        {}
    );

    const addSuggestions = useCallback((targetNoteId: string, newSuggestions: Property[]) => {
        setSuggestions(prev => {
            const existing = prev[targetNoteId] || [];
            const seen = new Set(existing.map(p => `${p.key}:${p.operator}:${p.values.join(',')}`));
            const unique = newSuggestions.filter(p => {
                const id = `${p.key}:${p.operator}:${p.values.join(',')}`;
                if (seen.has(id)) return false;
                seen.add(id);
                return true;
            });
            return { ...prev, [targetNoteId]: [...existing, ...unique] };
        });
    }, [setSuggestions]);

    const clearSuggestions = useCallback((targetNoteId: string) => {
        setSuggestions(prev => {
            const next = { ...prev };
            delete next[targetNoteId];
            return next;
        });
    }, [setSuggestions]);

    const removeSuggestion = useCallback((targetNoteId: string, suggestion: Property) => {
        setSuggestions(prev => {
            const existing = prev[targetNoteId];
            if (!existing) return prev;
            return {
                ...prev,
                [targetNoteId]: existing.filter(p =>
                    !(p.key === suggestion.key && p.operator === suggestion.operator && p.values.join(',') === suggestion.values.join(','))
                )
            };
        });
    }, [setSuggestions]);

    // Selection
    const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
    const [matchingNoteId, setMatchingNoteId] = useState<string | null>(null);

    // Match notifications
    const [matchNotifications, setMatchNotifications] = useState<MatchResult[]>([]);

    const addMatchNotification = useCallback((match: MatchResult) => {
        setMatchNotifications(prev => {
            if (prev.some(m => m.event.id === match.event.id && m.localNoteId === match.localNoteId)) {
                return prev;
            }
            return [match, ...prev];
        });
    }, []);

    const clearMatchNotifications = useCallback(() => {
        setMatchNotifications([]);
    }, []);

    const matchNotificationCount = matchNotifications.length;

    // Location
    const [userLocation, setUserLocation] = useState<GeoCoords | null>(null);

    const refreshUserLocation = useCallback(async () => {
        try {
            const loc = await getCurrentPosition();
            setUserLocation(loc);
        } catch (e) {
            logger.error("Failed to get location", e instanceof Error ? e : new Error(String(e)));
            addToast("Could not access location for 'Nearest' sort", 'error');
        }
    }, [addToast]);

    // UI State (note-scoped)
    const [isContextOpen, setIsContextOpen] = useState(false);
    const [contextShare, setContextShare] = useState(20);

    // Selectors
    const [selectors, setSelectors] = useState<PropertySelector[]>(initialSelectors ?? []);

    const registerSelector = useCallback((selector: PropertySelector) => {
        setSelectors(prev => {
            if (prev.some(s => s.id === selector.id)) return prev;
            return [...prev, selector].sort((a, b) => b.priority - a.priority);
        });
    }, []);

    const unregisterSelector = useCallback((id: string) => {
        setSelectors(prev => prev.filter(s => s.id !== id));
    }, []);

    const getMatchingSelector = useCallback((propertyKey: string, propertyDef: OntologyAttribute) => {
        return selectors.find(s => s.matches(propertyKey, propertyDef)) ?? null;
    }, [selectors]);

    // Errors
    const [errors, setErrors] = useState<ErrorMessage[]>([]);

    const addError = useCallback((error: Omit<ErrorMessage, 'id' | 'timestamp'>): string => {
        const id = crypto.randomUUID();
        const newError: ErrorMessage = { ...error, id, timestamp: Date.now() };
        setErrors(prev => [...prev, newError]);
        if (error.autoDismiss && error.dismissAfter) {
            setTimeout(() => dismissError(id), error.dismissAfter);
        }
        return id;
    }, []);

    const removeError = useCallback((id: string) => {
        setErrors(prev => prev.filter(error => error.id !== id));
    }, []);

    const dismissError = useCallback((id: string) => {
        setErrors(prev => prev.filter(error => error.id !== id));
    }, []);

    const clearErrors = useCallback(() => {
        setErrors([]);
    }, []);

    // Live context
    const modalityRef = useRef<ModalityType>('pointer');
    const [liveContext, setLiveContext] = useState<LiveContext>(() => ({
        device: getDeviceType(),
        connectivity: getConnectivityFromDegraded(isDegradedFn),
        modality: 'pointer',
        expertise: getExpertise(settings),
        theme: settings.theme,
        density: settings.density,
        language: settings.language ?? 'en-US',
        a11yConstraints: getA11yConstraints(settings, screenReaderOptimized),
        viewport: getViewport(getDeviceType()),
        reducedMotion: settings.accessibility?.reducedMotion ?? false,
        highContrast: settings.accessibility?.highContrast ?? false,
        rtl: getRtl(settings.language ?? 'en-US'),
    }));

    const refreshLiveContext = useCallback(() => {
        setLiveContext({
            device: getDeviceType(),
            connectivity: getConnectivityFromDegraded(isDegradedFn),
            modality: modalityRef.current,
            expertise: getExpertise(settings),
            theme: settings.theme,
            density: settings.density,
            language: settings.language ?? 'en-US',
            a11yConstraints: getA11yConstraints(settings, screenReaderOptimized),
            viewport: getViewport(getDeviceType()),
            reducedMotion: settings.accessibility?.reducedMotion ?? false,
            highContrast: settings.accessibility?.highContrast ?? false,
            rtl: getRtl(settings.language ?? 'en-US'),
        });
    }, [settings, isDegraded, screenReaderOptimized]);

    useEffect(() => {
        const handleKeyDown = () => { modalityRef.current = 'keyboard'; refreshLiveContext(); };
        const handleMouseDown = () => { modalityRef.current = 'pointer'; refreshLiveContext(); };
        const handleTouchStart = () => { modalityRef.current = 'touch'; refreshLiveContext(); };
        window.addEventListener('keydown', handleKeyDown, true);
        window.addEventListener('mousedown', handleMouseDown, true);
        window.addEventListener('touchstart', handleTouchStart, true);
        return () => {
            window.removeEventListener('keydown', handleKeyDown, true);
            window.removeEventListener('mousedown', handleMouseDown, true);
            window.removeEventListener('touchstart', handleTouchStart, true);
        };
    }, [refreshLiveContext]);

    useEffect(() => { refreshLiveContext(); }, [settings, refreshLiveContext]);
    useEffect(() => {
        const handleResize = () => refreshLiveContext();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [refreshLiveContext]);
    useEffect(() => {
        const handleOnline = () => refreshLiveContext();
        const handleOffline = () => refreshLiveContext();
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
    }, [refreshLiveContext]);

    // Ontology matching (computed from note)
    const ontologyMatching = useOntologyMatching({
        tags: note?.tags ?? [],
        properties: note?.properties ?? [],
        ontology: settings.ontology ?? [],
    });

    // Note-scoped friction recorder
    const { recordMatchExplained, recordMatchCorrection } = useFrictionRecorder('match', 'rail');

    const value = useMemo<NoteContextValue>(() => ({
        matches,
        missingDetailKey: ontologyMatching.missingDetailKey,
        actionLabel: ontologyMatching.actionLabel,
        refreshMatches,
        suggestions,
        addSuggestions,
        clearSuggestions,
        removeSuggestion,
        suggestionsLoading,
        selectedNoteId,
        setSelectedNoteId,
        matchingNoteId,
        setMatchingNoteId,
        matchNotifications,
        addMatchNotification,
        clearMatchNotifications,
        matchNotificationCount,
        userLocation,
        refreshUserLocation,
        isContextOpen,
        setIsContextOpen,
        contextShare,
        setContextShare,
        selectors,
        registerSelector,
        unregisterSelector,
        getMatchingSelector,
        errors,
        addError,
        removeError,
        clearErrors,
        dismissError,
        liveContext,
        refreshLiveContext,
        ontologyMatching,
    }), [
        matches,
        ontologyMatching.missingDetailKey,
        ontologyMatching.actionLabel,
        refreshMatches,
        suggestions,
        addSuggestions,
        clearSuggestions,
        removeSuggestion,
        suggestionsLoading,
        selectedNoteId,
        setSelectedNoteId,
        matchingNoteId,
        setMatchingNoteId,
        matchNotifications,
        addMatchNotification,
        clearMatchNotifications,
        matchNotificationCount,
        userLocation,
        refreshUserLocation,
        isContextOpen,
        setIsContextOpen,
        contextShare,
        setContextShare,
        selectors,
        registerSelector,
        unregisterSelector,
        getMatchingSelector,
        errors,
        addError,
        removeError,
        clearErrors,
        dismissError,
        liveContext,
        refreshLiveContext,
        ontologyMatching,
    ]);

    return <NoteContext.Provider value={value}>{children}</NoteContext.Provider>;
}

function getConnectivityFromDegraded(isDegraded: (type: string) => boolean): ConnectivityType {
    if (typeof navigator === 'undefined') return 'online';
    if (!navigator.onLine) return 'offline';
    if (isDegraded('sync-failed') || isDegraded('offline')) return 'degraded';
    return 'online';
}

export function useNoteContext() {
    const context = useContext(NoteContext);
    if (!context) {
        throw new Error('useNoteContext must be used within a NoteProvider');
    }
    return context;
}

export { NoteContext };