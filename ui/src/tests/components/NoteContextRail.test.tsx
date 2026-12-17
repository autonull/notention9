import React from 'react';
import {describe, expect, it, vi, beforeEach} from 'vitest';
import {fireEvent, render, screen} from '@testing-library/react';
import type {Note, ScoredMatch} from '@notention/core';
import type {UseNextStepsReturn} from '../../hooks/useNextSteps';

const state = vi.hoisted(() => ({
    noteTab: 'next' as string,
    matches: [] as ScoredMatch[],
    notes: [] as Note[],
    missingDetailKey: null as string | null,
    actionLabel: undefined as string | undefined,
}));

vi.mock('../../hooks/useViewContext', () => ({
    useView: () => ({noteTab: state.noteTab}),
}));

vi.mock('../../hooks/useNotes', () => ({
    useNotes: () => ({notes: state.notes, addNote: vi.fn(), updateNote: vi.fn()}),
}));

vi.mock('../../hooks/useFrictionRecorder', () => ({
    useFrictionRecorder: () => ({recordMatchExplained: vi.fn(), recordMatchCorrection: vi.fn()}),
}));

vi.mock('../../hooks/useToast', () => ({
    useToast: () => ({addToast: vi.fn()}),
}));

vi.mock('../../hooks/useSettingsContext', () => ({
    useSettings: () => ({settings: {ontology: [], nostr: {privkey: null}, theme: 'system', density: 'comfortable', language: 'en-US', accessibility: {}}}),
}));

vi.mock('../../hooks/useStrategyResolver', () => ({
    useSurfaceVariant: () => undefined,
    resolveGeneratedSurface: () => ({component: undefined}),
}));

vi.mock('../../hooks/useDegradedMode', () => ({
    useDegradedMode: () => ({isDegraded: vi.fn(() => false)}),
}));

vi.mock('../../hooks/useAccessibility', () => ({
    useAccessibility: () => ({settings: {screenReaderOptimized: false}}),
}));

vi.mock('../../hooks/useLocalForage', () => ({
    useLocalForage: (_key: string, initial: unknown) => [initial, vi.fn(() => {}), false],
}));

vi.mock('../../components/next-steps', () => ({
    NextStepStrip: () => <div data-testid="next-step-strip">Next step</div>,
}));

vi.mock('../../components/match/MatchItem', () => ({
    MatchItem: () => <div data-testid="match-item">Match</div>,
}));

vi.mock('../../components/items/MatchCard', () => ({
    MatchCard: () => <div data-testid="match-card">Match card</div>,
}));

vi.mock('../../components/chat/ChatPanel', () => ({
    ChatPanel: () => <div data-testid="chat-panel-mock">Chat panel</div>,
}));

vi.mock('../../components/contexts/NoteContext', () => ({
    useNoteContext: () => ({
        matches: state.matches,
        missingDetailKey: state.missingDetailKey,
        actionLabel: state.actionLabel,
        refreshMatches: vi.fn(),
        suggestions: {},
        addSuggestions: vi.fn(),
        clearSuggestions: vi.fn(),
        removeSuggestion: vi.fn(),
        suggestionsLoading: false,
        selectedNoteId: null,
        setSelectedNoteId: vi.fn(),
        matchingNoteId: null,
        setMatchingNoteId: vi.fn(),
        matchNotifications: [],
        addMatchNotification: vi.fn(),
        clearMatchNotifications: vi.fn(),
        matchNotificationCount: 0,
        userLocation: null,
        refreshUserLocation: vi.fn(),
        isContextOpen: false,
        setIsContextOpen: vi.fn(),
        contextShare: 20,
        setContextShare: vi.fn(),
        selectors: [],
        registerSelector: vi.fn(),
        unregisterSelector: vi.fn(),
        getMatchingSelector: vi.fn(),
        errors: [],
        addError: vi.fn(),
        removeError: vi.fn(),
        clearErrors: vi.fn(),
        dismissError: vi.fn(),
        liveContext: {
            device: 'desktop',
            connectivity: 'online',
            modality: 'pointer',
            expertise: 'novice',
            theme: 'system',
            density: 'comfortable',
            language: 'en-US',
            a11yConstraints: [],
            viewport: 'desktop-1440',
            reducedMotion: false,
            highContrast: false,
            rtl: false,
        },
        refreshLiveContext: vi.fn(),
        ontologyMatching: {missingDetailKey: null, actionLabel: undefined},
    }),
    NoteProvider: ({children}: {children: React.ReactNode}) => <>{children}</>,
}));

import {NoteContextRail} from '../../components/note/NoteContextRail';

const note = {
    id: 'note-1',
    title: 'A note',
    content: '<p>Body</p>',
    tags: [],
    properties: [],
} as unknown as Note;

const match = {
    note: {id: 'offer-1', title: 'Offer', content: '', tags: [], properties: []},
    result: {score: 0.9, matches: [], conflicts: [], summary: 'Matched'},
} as unknown as ScoredMatch;

const modelWith = (hasNextSteps: boolean) => ({
    nextSteps: [],
    topNextStep: null,
    hasNextSteps,
    isGenerating: false,
    error: null,
    refresh: vi.fn(),
    skillApproval: {},
    requestSkillApproval: vi.fn(),
    closeSkillApproval: vi.fn(),
}) as unknown as UseNextStepsReturn;

const renderRail = (overrides: {hasNextSteps?: boolean} = {}) => render(
    <NoteContextRail
        note={note}
        model={modelWith(overrides.hasNextSteps ?? false)}
        onOpenDrawer={vi.fn()}
        onPublish={vi.fn()}
        isPublished={false}
        onNavigateToNote={vi.fn()}
        onRespond={vi.fn()}
    />,
);

const toggle = (id: string) => screen.getByTestId(`note-section-${id}-toggle`);

beforeEach(() => {
    state.noteTab = 'next';
    state.matches = [];
    state.notes = [];
    state.missingDetailKey = null;
    state.actionLabel = undefined;
});

describe('NoteContextRail sections (TODO50 §2.3)', () => {
    it('shows every top-level item collapsed for an empty note', () => {
        renderRail();
        for (const id of ['next', 'matches', 'replies']) {
            expect(toggle(id).getAttribute('aria-expanded')).toBe('false');
        }
        expect(screen.getByTestId('note-chat-open')).toBeTruthy();
        expect(screen.queryByTestId('note-matches')).toBeNull();
        expect(screen.queryByTestId('note-replies')).toBeNull();
    });

    it('opens Matches by default when matches exist, others stay collapsed', () => {
        state.matches = [match];
        renderRail();
        expect(toggle('matches').getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByTestId('note-matches')).toBeTruthy();
        expect(toggle('next').getAttribute('aria-expanded')).toBe('false');
    });

    it('opens a section when its content arrives after mount, until toggled', () => {
        const {rerender} = renderRail();
        expect(toggle('matches').getAttribute('aria-expanded')).toBe('false');
        state.matches = [match];
        rerender(
            <NoteContextRail
                note={note}
                model={modelWith(false)}
                onOpenDrawer={vi.fn()}
                onPublish={vi.fn()}
                isPublished={false}
                onNavigateToNote={vi.fn()}
                onRespond={vi.fn()}
            />,
        );
        expect(toggle('matches').getAttribute('aria-expanded')).toBe('true');

        // A user toggle sticks even as content changes afterwards.
        fireEvent.click(toggle('matches'));
        expect(toggle('matches').getAttribute('aria-expanded')).toBe('false');
        state.matches = [];
        rerender(
            <NoteContextRail
                note={note}
                model={modelWith(false)}
                onOpenDrawer={vi.fn()}
                onPublish={vi.fn()}
                isPublished={false}
                onNavigateToNote={vi.fn()}
                onRespond={vi.fn()}
            />,
        );
        expect(toggle('matches').getAttribute('aria-expanded')).toBe('false');
    });

    it('opens Next by default when next steps exist', () => {
        renderRail({hasNextSteps: true});
        expect(toggle('next').getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByTestId('next-step-strip')).toBeTruthy();
    });

    it('seeds the ?tab= section open even when empty', () => {
        state.noteTab = 'replies';
        renderRail();
        expect(toggle('replies').getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByTestId('note-replies')).toBeTruthy();
    });

    it('expands and collapses a section on toggle', () => {
        renderRail();
        fireEvent.click(toggle('matches'));
        expect(toggle('matches').getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByText('No matches yet.')).toBeTruthy();
        fireEvent.click(toggle('matches'));
        expect(toggle('matches').getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByTestId('note-matches')).toBeNull();
    });

    it('opens chat in a modal from the summary row and closes it', () => {
        renderRail();
        expect(screen.queryByTestId('note-chat')).toBeNull();
        fireEvent.click(screen.getByTestId('note-chat-open'));
        expect(screen.getByTestId('note-chat')).toBeTruthy();
        expect(screen.getByTestId('chat-panel-mock')).toBeTruthy();
        fireEvent.click(screen.getByLabelText('Close'));
        expect(screen.queryByTestId('note-chat')).toBeNull();
    });
});