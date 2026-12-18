import React, { createContext, useContext, useMemo, useCallback, useState, useEffect, useRef, type ReactNode } from 'react';
import { MatchEngine, DEFAULT_ONTOLOGY } from '@notention/core';
import type { Property, OntologyNode, Note, GeoCoords, NostrEvent, OntologyAttribute, NoteSuggestion } from '@notention/core';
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
import { useNoteSuggestions } from '../../hooks/useNoteSuggestions';
import { eventBus } from '../../utils/eventBus';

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

export type NextStepSource = 'on-device' | 'ai' | 'skill' | 'network';

export interface NextStep {
    id: string;
    title: string;
    evidence: string;
    why?: string | undefined;
    source: NextStepSource;
    state: 'active' | 'stale' | 'applied';
    actionLabel?: string | undefined;
    apply?: (() => void) | undefined;
    dismiss?: (() => void) | undefined;
    undo?: (() => void) | undefined;
    skillId?: string | undefined;
    skillName?: string | undefined;
    skillDescription?: string | undefined;
    skillActions?: Array<{ type: string; description: string; url?: string | undefined; selector?: string | undefined }> | undefined;
    skillDomains?: string[] | undefined;
    skillRequiresAuth?: boolean | undefined;
    skillExpectedOutcome?: string | undefined;
    skillPreview?: string | undefined;
}

export interface SkillApprovalState {
    isOpen: boolean;
    stepId: string | null;
    step: NextStep | null;
    onApprove: (autoExecute: boolean) => void;
    onReject: () => void;
}

export interface NoteContextValue {
    // Matching
    matches: ScoredMatch[];
    missingDetailKey: string | null;
    actionLabel: string | null;
    refreshMatches: () => void;

    // Suggestions (note-scoped)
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

    // Next steps (computed from note + matches)
    nextSteps: NextStep[];
    topNextStep: NextStep | null;
    hasNextSteps: boolean;
    refreshNextSteps: () => Promise<void>;

    // Skill approval state
    skillApproval: SkillApprovalState;
    requestSkillApproval: (step: NextStep) => void;
    closeSkillApproval: () => void;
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

    // Note suggestions (for next steps)
    const {
        activeSuggestions,
        staleSuggestions,
        appliedSuggestions,
        isGenerating: suggestionsGenerating,
        error: suggestionsError,
        refresh: refreshSuggestions,
        applySuggestion,
        dismissSuggestion,
        undoApply,
    } = useNoteSuggestions({ note: note ?? null });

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

    // Next steps computation
    const mapSource = (suggestion: NoteSuggestion): NextStepSource => {
        const evidence = suggestion.evidence[0];
        if (!evidence) return 'on-device';
        switch (evidence.source) {
            case 'llm': return 'ai';
            case 'fulfillment': return 'skill';
            case 'related': return 'network';
            case 'rules':
            default: return 'on-device';
        }
    };

    const getVerbTitle = (suggestion: NoteSuggestion): string => {
        const verbMap: Record<NoteSuggestion['kind'], string> = {
            'add-property': 'Add',
            'modify-property': 'Change',
            'remove-property': 'Remove',
            'fulfillment-hint': 'Run',
            'related-note': 'Open',
            'skill-match': 'Run',
            'inferred-constraint': 'Widen',
        };
        const verb = verbMap[suggestion.kind] || 'Add';
        const prop = suggestion.proposedChange?.property;
        const prevProp = suggestion.proposedChange?.previousProperty;

        if (prop) return `${verb} ${prop.key}`;
        if (prevProp) return `${verb} ${prevProp.key}`;
        if (suggestion.skillId) return `${verb} ${suggestion.skillId}`;
        if (suggestion.relatedNoteId) return 'Open related note';
        return suggestion.title || verb;
    };

    const getEvidenceLine = (suggestion: NoteSuggestion): string => {
        const evidence = suggestion.evidence[0];
        if (!evidence) return 'Suggestion available';
        switch (evidence.source) {
            case 'rules': return suggestion.description?.trim() || 'Suggested from a note pattern';
            case 'fulfillment': return 'Skill available';
            case 'related': return evidence.matchedNoteId ? 'Matching note found' : 'Related content';
            case 'llm': return 'AI-generated suggestion';
            default: return 'Suggestion available';
        }
    };

    const getWhyLine = (suggestion: NoteSuggestion): string | undefined => {
        const evidence = suggestion.evidence[0];
        if (evidence?.source === 'rules' && evidence.ruleId) {
            return `Rule: ${evidence.ruleId.replace(/^rule-/, '').replace(/-/g, ' ')}`;
        }
        return suggestion.description;
    };

    const getAppliedLine = (suggestion: NoteSuggestion, fitCount?: number): string => {
        if (suggestion.status !== 'applied') return '';
        if (typeof fitCount === 'number' && fitCount > 0) {
            return `${fitCount} offer${fitCount === 1 ? '' : 's'} now match`;
        }
        return 'Applied';
    };

    const nextSteps = useMemo((): NextStep[] => {
        if (!note) return [];

        const steps: NextStep[] = [];

        // Active suggestions first (ranked by priority)
        for (const suggestion of activeSuggestions) {
            const source = mapSource(suggestion);
            const isSkill = suggestion.kind === 'fulfillment-hint' || suggestion.kind === 'skill-match';
            const isCounterfactual = suggestion.kind === 'inferred-constraint';
            const isAddProperty = suggestion.kind === 'add-property';
            const isModifyProperty = suggestion.kind === 'modify-property';
            const isRemoveProperty = suggestion.kind === 'remove-property';
            const isRelatedNote = suggestion.kind === 'related-note';

            let autoExecute = false;
            if (isSkill && suggestion.skillId) {
                try { autoExecute = localStorage.getItem(`skill-auto-execute-${suggestion.skillId}`) === 'true'; } catch {}
            }

            const evidence = suggestion.evidence[0];
            const skillDetails = evidence?.details as Record<string, unknown> | undefined;
            const proposedChange = suggestion.proposedChange;

            let actionLabel: string;
            let apply: () => void;

            if (isAddProperty) {
                const key = proposedChange?.property?.key || '';
                const operator = proposedChange?.property?.operator || 'is';
                const value = proposedChange?.property?.values?.[0] || '';
                const placeholder = proposedChange?.placeholder ?? '';
                actionLabel = 'Add';
                apply = () => { eventBus.emit('editor:open-property-palette', { key, operator, value, placeholder }); };
            } else if (isModifyProperty) {
                const key = proposedChange?.property?.key || '';
                const operator = proposedChange?.property?.operator || 'is';
                const value = proposedChange?.property?.values?.[0] || '';
                const previousProperty = proposedChange?.previousProperty;
                actionLabel = 'Change';
                apply = () => { eventBus.emit('editor:update-property', { key, operator, value, previousProperty }); };
            } else if (isRemoveProperty) {
                const key = proposedChange?.previousProperty?.key || '';
                actionLabel = 'Remove';
                apply = () => { eventBus.emit('editor:remove-property', { key }); };
            } else if (isRelatedNote && suggestion.relatedNoteId) {
                actionLabel = 'Open';
                const relatedNoteId = suggestion.relatedNoteId;
                apply = () => { eventBus.emit('editor:navigate-to-note', relatedNoteId); applySuggestion(suggestion.id); };
            } else if (isSkill && !autoExecute) {
                actionLabel = 'Review';
                apply = () => { eventBus.emit('next-step:skill-approval', suggestion); };
            } else if (isSkill && autoExecute) {
                actionLabel = 'Run';
                const currentNote = note;
                apply = () => { if (currentNote) eventBus.emit('next-step:execute-skill', { skillId: suggestion.skillId!, note: currentNote }); };
            } else if (isCounterfactual) {
                const key = proposedChange?.previousProperty?.key || proposedChange?.property?.key || '';
                const operator = proposedChange?.property?.operator || proposedChange?.previousProperty?.operator || 'is';
                const value = proposedChange?.property?.values?.[0] || '';
                actionLabel = 'Widen';
                apply = () => { eventBus.emit('editor:update-property', { key, operator, value, previousProperty: proposedChange?.previousProperty }); };
            } else {
                actionLabel = 'Apply';
                apply = () => { applySuggestion(suggestion.id); };
            }

            const step: NextStep = {
                id: suggestion.id,
                title: getVerbTitle(suggestion),
                evidence: getEvidenceLine(suggestion),
                why: getWhyLine(suggestion),
                source,
                state: 'active',
                actionLabel,
                apply,
                dismiss: () => { dismissSuggestion(suggestion.id); },
                skillName: skillDetails?.skillName as string,
                skillDescription: skillDetails?.skillDescription as string,
                skillActions: skillDetails?.actions as Array<{ type: string; description: string; url?: string; selector?: string }>,
                skillDomains: skillDetails?.domains as string[],
                skillRequiresAuth: skillDetails?.requiresAuth as boolean,
                skillExpectedOutcome: skillDetails?.expectedOutcome as string,
                skillPreview: skillDetails?.preview as string,
                skillId: suggestion.skillId,
            };
            steps.push(step);
        }

        // Stale suggestions
        for (const suggestion of staleSuggestions) {
            const source = mapSource(suggestion);
            const isSkill = suggestion.kind === 'fulfillment-hint' || suggestion.kind === 'skill-match';
            let autoExecute = false;
            if (isSkill && suggestion.skillId) {
                try { autoExecute = localStorage.getItem(`skill-auto-execute-${suggestion.skillId}`) === 'true'; } catch {}
            }

            let actionLabel = 'Refresh';
            let apply: () => void;

            if (isSkill && !autoExecute) {
                actionLabel = 'Review';
                apply = () => { eventBus.emit('next-step:skill-approval', suggestion); };
            } else if (isSkill && autoExecute) {
                actionLabel = 'Run';
                const currentNote = note;
                apply = () => { if (currentNote) eventBus.emit('next-step:execute-skill', { skillId: suggestion.skillId!, note: currentNote }); };
            } else {
                actionLabel = 'Refresh';
                apply = () => { applySuggestion(suggestion.id); };
            }

            const step: NextStep = {
                id: suggestion.id,
                title: getVerbTitle(suggestion),
                evidence: getEvidenceLine(suggestion),
                why: getWhyLine(suggestion),
                source,
                state: 'stale',
                actionLabel,
                apply,
                dismiss: () => { dismissSuggestion(suggestion.id); },
                skillId: suggestion.skillId,
            };

            steps.push(step);
        }

        // Applied history
        for (const applied of appliedSuggestions) {
            const suggestion = applied.suggestion;
            const source = mapSource(suggestion);
            const fitCount = (applied as any).fitCount;

            steps.push({
                id: suggestion.id,
                title: getVerbTitle(suggestion),
                evidence: getAppliedLine(suggestion, fitCount),
                why: getWhyLine(suggestion),
                source,
                state: 'applied',
                actionLabel: 'Undo',
                undo: () => { undoApply(suggestion.id); },
            });
        }

        // Local matches
        for (const match of matches.slice(0, 5)) {
            const fitCount = (match as any).fitCount;
            steps.push({
                id: `match-local-${match.note.id}`,
                title: `View ${match.note.title || 'note'}`,
                evidence: typeof fitCount === 'number' && fitCount > 0
                    ? `${fitCount} of ${(match as any).totalProperties || 4} properties fit`
                    : 'Local match',
                source: 'network',
                state: 'active',
                actionLabel: 'Open',
                apply: () => { eventBus.emit('editor:navigate-to-note', match.note.id); },
            });
        }

        return steps;
    }, [
        note?.id,
        activeSuggestions,
        staleSuggestions,
        appliedSuggestions,
        matches,
        applySuggestion,
        dismissSuggestion,
        undoApply,
    ]);

    const topNextStep = useMemo(() => {
        const active = nextSteps.filter(s => s.state === 'active');
        return active[0] ?? null;
    }, [nextSteps]);

    const hasNextSteps = nextSteps.length > 0;

    // Skill approval state
    const [skillApproval, setSkillApproval] = useState<SkillApprovalState>({
        isOpen: false,
        stepId: null,
        step: null,
        onApprove: () => {},
        onReject: () => {},
    });

    const requestSkillApproval = useCallback((step: NextStep) => {
        setSkillApproval({
            isOpen: true,
            stepId: step.id,
            step,
            onApprove: async (autoExecute: boolean) => {
                if (step.skillId) {
                    eventBus.emit('next-step:execute-skill', { skillId: step.skillId, note: note! });
                }
                setSkillApproval(prev => ({ ...prev, isOpen: false, stepId: null, step: null }));
            },
            onReject: () => {
                setSkillApproval(prev => ({ ...prev, isOpen: false, stepId: null, step: null }));
            },
        });
    }, [note]);

    const closeSkillApproval = useCallback(() => {
        setSkillApproval(prev => ({ ...prev, isOpen: false, stepId: null, step: null }));
    }, []);

    const refreshNextSteps = useCallback(async () => {
        await refreshSuggestions();
        refreshMatches();
    }, [refreshSuggestions, refreshMatches]);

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
        nextSteps,
        topNextStep,
        hasNextSteps,
        refreshNextSteps,
        skillApproval,
        requestSkillApproval,
        closeSkillApproval,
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
        nextSteps,
        topNextStep,
        hasNextSteps,
        refreshNextSteps,
        skillApproval,
        requestSkillApproval,
        closeSkillApproval,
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