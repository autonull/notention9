import {render} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import App from '../App';

// Mock all hooks and providers
vi.mock('../hooks/data/useNotesData', () => ({
    useNotesData: () => ({
        notes: [],
        addNote: vi.fn(),
        deleteNote: vi.fn(),
        upsertNote: vi.fn(),
        updateNote: vi.fn(),
        restoreNote: vi.fn(),
        permanentlyDeleteNote: vi.fn(),
        notesLoading: false,
        getSortedFilteredNotes: vi.fn(() => []),
        isSyncing: false,
        lastSyncTime: null,
    }),
}));

vi.mock('../hooks/useNotes', () => ({
    useNotes: () => ({
        notes: [],
        addNote: vi.fn(),
        deleteNote: vi.fn(),
        upsertNote: vi.fn(),
        updateNote: vi.fn(),
        restoreNote: vi.fn(),
        permanentlyDeleteNote: vi.fn(),
        notesLoading: false,
        getSortedFilteredNotes: vi.fn(() => []),
    }),
}));

vi.mock('../hooks/useViewContext', () => ({
    useView: () => ({
        activeView: 'notes',
        setActiveView: vi.fn(),
        selectedNoteId: null,
        setSelectedNoteId: vi.fn(),
        searchTerm: '',
        sortOrder: 'updatedAt_desc',
        isSidebarOpen: true,
        setIsSidebarOpen: vi.fn(),
        userLocation: null,
        isPaletteOpen: false,
        setIsPaletteOpen: vi.fn(),
        isHelpOpen: false,
        setIsHelpOpen: vi.fn(),
        sidebarViewMode: 'list',
        setSidebarViewMode: vi.fn(),
        refreshUserLocation: vi.fn(),
        matchingNoteId: null,
        setMatchingNoteId: vi.fn(),
        selectedChatPubkey: null,
        setSelectedChatPubkey: vi.fn(),
        notificationCount: 0,
        matches: [],
        addMatch: vi.fn(),
        clearNotifications: vi.fn(),
        chatNotificationCount: 0,
        incrementChatNotification: vi.fn(),
        resetChatNotification: vi.fn(),
    }),
    useViewNavigation: () => ({
        navigate: vi.fn(),
        goBack: vi.fn(),
    }),
}));

vi.mock('../hooks/useNetworkManagement', () => ({
    useNetworkManagement: vi.fn(),
}));

vi.mock('../hooks/useAutoBackup', () => ({
    useAutoBackup: vi.fn(),
}));

vi.mock('../hooks/useTheme', () => ({
    useTheme: vi.fn(),
}));

vi.mock('../hooks/useLocalForage', () => ({
    useLocalForage: () => [
        {
            aiEnabled: false,
            aiRemoteConsent: false,
            developerMode: false,
            theme: 'dark',
            nostr: { privkey: null, relays: [] },
            ontology: [],
            customTemplates: [],
        },
        vi.fn(),
        false,
    ],
}));

vi.mock('../hooks/useAccessibility', () => ({
    useAccessibility: () => ({
        settings: {
            reducedMotion: false,
            highContrast: false,
            screenReaderOptimized: false,
            keyboardNavigation: true,
            fontSize: 'medium',
            focusIndicator: true,
            announceChanges: true,
        },
        updateSetting: vi.fn(),
        resetSettings: vi.fn(),
        announce: vi.fn(),
    }),
    AccessibilityProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../hooks/useStrategyResolver', () => ({
    StrategyProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    initializeStrategySystem: vi.fn(),
    useStrategyInit: vi.fn(),
    useActionRegistryInit: vi.fn(),
}));

vi.mock('../components/i18n', () => ({
    I18nProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../hooks/useDegradedMode', () => ({
    DegradedModeProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useDegradedMode: () => ({ isDegraded: vi.fn(() => false), addDegradedMode: vi.fn(), removeDegradedMode: vi.fn() }),
}));

vi.mock('../components/WorkspaceLockGate', () => ({
    WorkspaceLockGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@notention/core/ui/ProfileRegistry', () => ({
    profileRegistry: {
        getUserConfig: vi.fn(() => ({ activeProfileId: 'default', overrides: {}, manualMode: false })),
        getProfile: vi.fn(() => undefined),
        setActiveProfile: vi.fn(() => false),
        setOverride: vi.fn(),
        removeOverride: vi.fn(),
    },
}));

vi.mock('@notention/core/ui/strategy', () => ({
    strategyRegistry: {},
}));

vi.mock('../components/contexts/LiveContextContext', () => ({
    LiveContextProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('../hooks/useLiveContextSync', () => ({
    useLiveContextSync: vi.fn(),
}));

vi.mock('../hooks/useToast', () => ({
    useToast: () => ({addToast: vi.fn(), removeToast: vi.fn()}),
}));

vi.mock('../components/contexts/NoteContext', () => ({
    NoteProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    useNoteContext: () => ({
        matches: [],
        missingDetailKey: null,
        actionLabel: undefined,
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
}));

vi.mock('@notention/core', async () => {
    const actual = await vi.importActual('@notention/core');
    return {
        ...actual,
        OnboardingService: class {
            constructor() {}
            generateConfigNoteContent = () => '# System Configuration\n@config:active';
        },
        registerBuiltinActions: vi.fn(),
    };
});

describe('App component', () => {
    it('should render without crashing', () => {
        // We just want to make sure rendering doesn't throw an error.
        // We don't need to assert anything about the output for a simple smoke test.
        expect(() => render(<App/>)).not.toThrow();
    });
});