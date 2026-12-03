/**
 * Registered journeys - composed using journeyFactory
 * Single source of truth for all journey definitions
 */

import { registerJourney } from './registry.js';
import type { JourneySpec } from './journey.js';
import { DEFAULT_ONTOLOGY } from '@notention/core';
import type { Note, AppSettings } from '@notention/core';
import {
    journey,
    register,
    createJourney,
    seedStep,
    navigateStep,
    actStep,
    waitStep,
    assertStep,
    captureStep,
    assertNoConsoleErrorsStep,
    scriptStep,
    makeTarget,
    patterns,
} from './journeyFactory.js';

const baseSettings: AppSettings = {
    theme: 'dark',
    density: 'comfortable',
    accentColor: '#2563eb',
    developerMode: false,
    aiEnabled: false,
    aiProvider: 'local',
    aiModel: '',
    googleGeminiApiKey: '',
    nostr: { privkey: null, relays: [] },
    ontology: [],
};

const demoKey = '11'.repeat(32);

const demoSettings: AppSettings = {
    ...baseSettings,
    nostr: { privkey: demoKey, relays: [] },
};

const testNote: Note = {
    id: 'scene-editor-note',
    title: 'Scene Editor Note',
    content: 'Working on the scene editor with <span data-type="property" data-name="skill" data-operator="contains" data-value="React, TypeScript"></span>',
    tags: ['development'],
    properties: [{ key: 'skill', operator: 'contains', values: ['React', 'TypeScript'] }],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    source: { type: 'user', identifier: 'user-default', timestamp: Date.now() },
    privacy: 'private',
    priority: 1,
};

const conflictNote: Note = {
    ...testNote,
    id: 'conflict-note',
    title: 'Meetup with too many seats',
    properties: [{ key: 'capacity', operator: 'is', values: ['many'] }],
};

const privatePublishNote: Note = {
    ...testNote,
    id: 'private-note-for-publish',
    title: 'Private note for publish',
    privacy: 'private',
};

// --- Core Journeys ---

register(
    journey()
        .id('capture-and-edit')
        .intent('capture a note and edit its properties')
        .version(1)
        .journeysTouched('capture', 'edit', 'property-extraction')
        .seed({ notes: [testNote], settings: baseSettings })
        .act(makeTarget('testId', 'page-add-detail'), 'click')
        .act(makeTarget('label', 'Key', { modal: 'Add detail' }), 'fill', 'framework')
        .act(makeTarget('label', 'Comparison', { modal: 'Add detail' }), 'select', 'contains')
        .act(makeTarget('label', 'Value', { modal: 'Add detail' }), 'fill', 'Next.js')
        .act(makeTarget('role', 'button', { name: /^add detail$/i, modal: 'Add detail' }), 'click')
        .script('window.dispatchEvent(new CustomEvent("save-note"))')
        .wait('note.propertyIndex.framework', ['Next.js'], 3000)
        .assert('note.propertyIndex.framework', ['Next.js'])
        .assert('note.propertyIndex.skill', ['React', 'TypeScript'])
        .capture('after-edit')
        .status('ready')
        .build()
);

register(
    journey()
        .id('capture-and-edit-keyboard')
        .intent('capture a note and edit its properties using keyboard only')
        .version(1)
        .journeysTouched('capture', 'edit', 'property-extraction', 'accessibility')
        .seed({ notes: [testNote], settings: baseSettings })
        .act(makeTarget('testId', 'page-add-detail'), 'press', 'Enter')
        .script('new Promise(r => setTimeout(r, 500))')
        .act(makeTarget('label', 'Key', { modal: 'Add detail' }), 'fill', 'framework')
        .act(makeTarget('label', 'Comparison', { modal: 'Add detail' }), 'press', 'Tab')
        .act(makeTarget('label', 'Comparison', { modal: 'Add detail' }), 'press', 'ArrowDown')
        .act(makeTarget('label', 'Comparison', { modal: 'Add detail' }), 'press', 'Enter')
        .act(makeTarget('label', 'Value', { modal: 'Add detail' }), 'press', 'Tab')
        .act(makeTarget('label', 'Value', { modal: 'Add detail' }), 'fill', 'Next.js')
        .act(makeTarget('role', 'button', { name: /^add detail$/i, modal: 'Add detail' }), 'press', 'Tab')
        .act(makeTarget('role', 'button', { name: /^add detail$/i, modal: 'Add detail' }), 'press', 'Enter')
        .script('window.dispatchEvent(new CustomEvent("save-note"))')
        .wait('note.propertyIndex.framework', ['Next.js'], 3000)
        .assert('note.propertyIndex.framework', ['Next.js'])
        .assert('note.propertyIndex.skill', ['React', 'TypeScript'])
        .capture('after-edit-keyboard')
        .status('ready')
        .build()
);

register(
    journey()
        .id('capture-and-edit-palette')
        .intent('capture a note and edit its properties through command palettes')
        .version(1)
        .journeysTouched('capture', 'edit', 'property-extraction', 'palette')
        .seed({ notes: [testNote], settings: baseSettings })
        .navigate('notes')
        .act(makeTarget('testId', 'app-shell'), 'press', 'Control+k')
        .script('new Promise(r => setTimeout(r, 300))')
        .act(makeTarget('testId', 'command-palette-input'), 'fill', 'New Task')
        .script('new Promise(r => setTimeout(r, 250))')
        .act(makeTarget('testId', 'command-palette-input'), 'press', 'Enter')
        .wait('note.title', 'New Task', 3000)
        .assert('note.tags', ['task'])
        .act(makeTarget('testId', 'page-add-detail'), 'press', 'Control+Shift+P')
        .script('new Promise(r => setTimeout(r, 300))')
        .act(makeTarget('testId', 'property-palette-input'), 'fill', 'framework')
        .act(makeTarget('testId', 'property-palette-input'), 'press', 'Enter')
        .capture('after-property-palette')
        .act(makeTarget('testId', 'property-value-input', { modal: 'Edit detail' }), 'fill', 'Next.js')
        .act(makeTarget('role', 'button', { name: /^save changes$/i, modal: 'Edit detail' }), 'click')
        .script('window.dispatchEvent(new CustomEvent("save-note"))')
        .wait('note.propertyIndex.framework', ['Next.js'], 3000)
        .assert('note.propertyIndex.framework', ['Next.js'])
        .capture('after-palette-edit')
        .status('ready')
        .build()
);

register(
    journey()
        .id('publish-gate')
        .intent('verify publish gate requires confirmation for private notes')
        .version(1)
        .journeysTouched('publish', 'privacy-gate')
        .seed({ notes: [privatePublishNote], settings: baseSettings })
        .navigate('notes/private-note-for-publish')
        .act(makeTarget('role', 'button', { name: 'Publish', exact: true }), 'click')
        .assert('pendingConfirmations.0.action', 'publish')
        .act(makeTarget('role', 'button', { name: 'cancel' }), 'click')
        .assert('note.privacy', 'private')
        .capture('after-cancel')
        .assertNoConsoleErrors()
        .status('ready')
        .build()
);

register(
    journey()
        .id('ontology-conflict')
        .intent('verify ontology conflict detection')
        .version(2)
        .journeysTouched('ontology', 'conflict-detection')
        .seed({ notes: [conflictNote], settings: { ...baseSettings, ontology: DEFAULT_ONTOLOGY } })
        .navigate('/settings/ontology')
        .wait('route.view', 'settings', 5000)
        .act(makeTarget('role', 'tab', { name: 'Conflicts' }), 'click')
        .wait('conflicts.0.propertyKey', 'capacity', 5000)
        .assert('conflicts.length', 1)
        .capture('conflict-visible')
        .status('ready')
        .build()
);

register(
    journey()
        .id('golden-path')
        .intent('first-time user writes a request and an offer note, sees a relevant explained match')
        .version(2)
        .journeysTouched('capture', 'match', 'property-extraction')
        .seed({ notes: [], settings: { ...demoSettings, ontology: DEFAULT_ONTOLOGY } })
        .act(makeTarget('role', 'button', { name: 'Create your first note' }), 'click')
        .act(makeTarget('role', 'textbox', { name: 'Note title' }), 'fill', 'Looking for a React developer in Berlin')
        .act(makeTarget('role', 'textbox', { name: 'Note body' }), 'fill', 'need a React developer in Berlin with TypeScript #request')
        .wait('note.propertyIndex.role', ['React developer'], 5000)
        .assert('note.propertyIndex.location', ['Berlin'])
        .capture('request-note-created')
        .navigate('notes')
        .act(makeTarget('role', 'button', { name: 'New note' }), 'click')
        .act(makeTarget('role', 'textbox', { name: 'Note title' }), 'fill', 'I am a React developer in Berlin')
        .act(makeTarget('role', 'textbox', { name: 'Note body' }), 'fill', 'I am a React developer in Berlin with TypeScript #offer')
        .wait('note.propertyIndex.role', ['React developer'], 5000)
        .capture('offer-note-created')
        .act(makeTarget('role', 'tab', { name: 'Matches' }), 'click')
        .wait('matches.length', 1, 5000)
        .wait('matches.0.matched', ['role', 'careRequirements'], 5000)
        .capture('match-explained-on-rail')
        .act(makeTarget('role', 'button', { name: 'Respond' }), 'click')
        .wait('note.status', 'matched', 5000)
        .capture('response-sent')
        .status('ready')
        .build()
);

// --- Help System Journeys ---

const helpBase: { notes: Note[]; settings: Partial<AppSettings> } = { notes: [], settings: baseSettings };

register(
    journey()
        .id('help-system-completion')
        .intent('User completes a help topic from start to finish')
        .version(1)
        .journeysTouched('help', 'onboarding')
        .seed(helpBase)
        .navigate('#/help')
        .act(makeTarget('testId', 'help-sidebar'), 'click')
        .act(makeTarget('testId', 'help-topic-card'), 'click')
        .wait('help.currentTopic', 'create-first-note', 5000)
        .assert('help.currentTopic', 'create-first-note')
        .capture('help-topic-completed')
        .status('ready')
        .build()
);

register(
    journey()
        .id('help-search')
        .intent('User searches for help topic')
        .version(1)
        .journeysTouched('help', 'search')
        .seed(helpBase)
        .navigate('#/help')
        .act(makeTarget('testId', 'help-search-input'), 'fill', 'create note')
        .act(makeTarget('testId', 'help-search-result'), 'click')
        .wait('help.currentTopic', 'create-first-note', 5000)
        .assert('help.currentTopic', 'create-first-note')
        .capture('help-search-completed')
        .status('ready')
        .build()
);

register(
    journey()
        .id('help-video')
        .intent('User watches help video')
        .version(1)
        .journeysTouched('help', 'video')
        .seed(helpBase)
        .navigate('#/help')
        .act(makeTarget('testId', 'help-topic-card'), 'click')
        .act(makeTarget('testId', 'help-video-play'), 'click')
        .wait('help.videoProgress', 1, 10000)
        .assert('help.videoProgress', 1)
        .capture('help-video-completed')
        .status('ready')
        .build()
);

register(
    journey()
        .id('help-video-captions')
        .intent('User enables captions while watching a help video')
        .version(1)
        .journeysTouched('help', 'video', 'captions', 'a11y')
        .seed(helpBase)
        .navigate('#/help')
        .act(makeTarget('testId', 'help-topic-card'), 'click')
        .act(makeTarget('testId', 'help-video-play'), 'click')
        .act(makeTarget('testId', 'video-captions-on'), 'click')
        .wait('help.captionsEnabled', true, 5000)
        .assert('help.captionsEnabled', true)
        .act(makeTarget('testId', 'video-caption'), 'click')
        .capture('help-video-captions-enabled')
        .status('ready')
        .build()
);

register(
    journey()
        .id('help-interactive')
        .intent('User completes interactive demo')
        .version(1)
        .journeysTouched('help', 'interactive')
        .seed(helpBase)
        .navigate('#/help')
        .act(makeTarget('testId', 'help-topic-card'), 'click')
        .act(makeTarget('testId', 'help-interactive-start'), 'click')
        .wait('help.demoCompleted', true, 10000)
        .assert('help.demoCompleted', true)
        .capture('help-interactive-completed')
        .status('ready')
        .build()
);

register(
    journey()
        .id('help-progress')
        .intent('User tracks progress across topics')
        .version(1)
        .journeysTouched('help', 'progress')
        .seed(helpBase)
        .navigate('#/help')
        .act(makeTarget('testId', 'help-progress-bar'), 'click')
        .wait('help.progressVisible', true, 3000)
        .assert('help.progressVisible', true)
        .capture('help-progress-viewed')
        .status('ready')
        .build()
);

register(
    journey()
        .id('help-contextual')
        .intent('Help appears contextually (idle, error, feature gate)')
        .version(1)
        .journeysTouched('help', 'contextual')
        .seed(helpBase)
        .navigate('#/notes')
        .wait('help.contextualPromptVisible', true, 15000)
        .act(makeTarget('testId', 'help-contextual-accept'), 'click')
        .wait('help.currentTopic', 'create-first-note', 5000)
        .assert('help.currentTopic', 'create-first-note')
        .capture('help-contextual-accepted')
        .status('ready')
        .build()
);

// --- Mobile Journeys ---

const mobileBase: { notes: Note[]; settings: Partial<AppSettings> } = { notes: [testNote], settings: { ...baseSettings, density: 'compact' } };
const mobileBaseNoNotes: { notes: Note[]; settings: Partial<AppSettings> } = { notes: [], settings: { ...baseSettings, density: 'compact' } };

register(
    journey()
        .id('mobile-property-editor')
        .intent('User edits property on mobile')
        .version(1)
        .journeysTouched('mobile', 'properties')
        .seed(mobileBase)
        .act(makeTarget('testId', 'note-property-framework'), 'click')
        .act(makeTarget('testId', 'mobile-property-editor-input'), 'fill', 'React Native')
        .act(makeTarget('testId', 'mobile-property-editor-save'), 'click')
        .wait('note.propertyIndex.framework', ['React Native'], 3000)
        .assert('note.propertyIndex.framework', ['React Native'])
        .capture('mobile-property-edited')
        .status('ready')
        .build()
);

register(
    journey()
        .id('mobile-arrange-menu')
        .intent('User arranges items via bottom sheet')
        .version(1)
        .journeysTouched('mobile', 'arrange')
        .seed(mobileBase)
        .act(makeTarget('testId', 'mobile-arrange-trigger'), 'click')
        .act(makeTarget('testId', 'mobile-arrange-sheet'), 'press', 'ArrowDown')
        .act(makeTarget('testId', 'mobile-arrange-confirm'), 'click')
        .wait('note.order', 1, 3000)
        .assert('note.order', 1)
        .capture('mobile-arrange-completed')
        .status('ready')
        .build()
);

register(
    journey()
        .id('mobile-context-rail')
        .intent('User navigates context rail')
        .version(1)
        .journeysTouched('mobile', 'context')
        .seed(mobileBase)
        .act(makeTarget('testId', 'mobile-context-rail-tab-1'), 'click')
        .act(makeTarget('testId', 'mobile-context-rail-tab-2'), 'click')
        .wait('context.activeTab', 'tab-2', 3000)
        .assert('context.activeTab', 'tab-2')
        .capture('mobile-context-rail-navigated')
        .status('ready')
        .build()
);

register(
    journey()
        .id('mobile-map')
        .intent('User interacts with map on mobile')
        .version(1)
        .journeysTouched('mobile', 'map')
        .seed(mobileBaseNoNotes)
        .navigate('#/map')
        .act(makeTarget('testId', 'mobile-map-fab'), 'click')
        .act(makeTarget('testId', 'mobile-map-geolocation'), 'click')
        .wait('map.userLocation', true, 10000)
        .assert('map.userLocation', true)
        .capture('mobile-map-interacted')
        .status('ready')
        .build()
);

register(
    journey()
        .id('mobile-header')
        .intent('User opens sidebar via hamburger')
        .version(1)
        .journeysTouched('mobile', 'navigation')
        .seed(mobileBaseNoNotes)
        .act(makeTarget('testId', 'mobile-hamburger'), 'click')
        .wait('sidebar.isOpen', true, 3000)
        .act(makeTarget('testId', 'sidebar-nav-notes'), 'click')
        .wait('view.active', 'notes', 3000)
        .assert('view.active', 'notes')
        .capture('mobile-header-navigated')
        .status('ready')
        .build()
);

// --- Settings Journeys ---

register(
    journey()
        .id('settings-task')
        .intent('User completes a settings task')
        .version(1)
        .journeysTouched('settings')
        .seed({ notes: [], settings: baseSettings })
        .navigate('#/settings')
        .act(makeTarget('testId', 'settings-search'), 'fill', 'theme')
        .act(makeTarget('testId', 'setting-theme'), 'click')
        .act(makeTarget('testId', 'theme-option-dark'), 'click')
        .wait('settings.theme', 'dark', 3000)
        .assert('settings.theme', 'dark')
        .capture('settings-task-completed')
        .status('ready')
        .build()
);

register(
    journey()
        .id('settings-wizard')
        .intent('First-run user completes settings wizard')
        .version(1)
        .journeysTouched('settings', 'onboarding')
        .seed({ notes: [], settings: baseSettings })
        .navigate('#/settings')
        .act(makeTarget('testId', 'settings-wizard-next'), 'click')
        .act(makeTarget('testId', 'settings-wizard-next'), 'click')
        .act(makeTarget('testId', 'settings-wizard-complete'), 'click')
        .wait('settings.wizardCompleted', true, 5000)
        .assert('settings.wizardCompleted', true)
        .capture('settings-wizard-completed')
        .status('ready')
        .build()
);

// --- Empty State Journeys ---

const emptyBase: { notes: Note[]; settings: Partial<AppSettings> } = { notes: [], settings: baseSettings };

register(
    journey()
        .id('empty-state-notes-all')
        .intent('New user sees empty notes view')
        .version(1)
        .journeysTouched('empty-state', 'onboarding')
        .seed(emptyBase)
        .navigate('#/notes')
        .act(makeTarget('testId', 'empty-state-primary-cta'), 'click')
        .wait('note.title', 'New Note', 5000)
        .assert('note.title', 'New Note')
        .capture('empty-state-notes-cta-clicked')
        .status('ready')
        .build()
);

register(
    journey()
        .id('empty-state-network')
        .intent('User has no network connections')
        .version(1)
        .journeysTouched('empty-state', 'network')
        .seed(emptyBase)
        .navigate('#/network')
        .act(makeTarget('testId', 'empty-state-primary-cta'), 'click')
        .wait('note.title', 'New Note', 5000)
        .assert('note.title', 'New Note')
        .capture('empty-state-network-cta-clicked')
        .status('ready')
        .build()
);

register(
    journey()
        .id('empty-state-matches')
        .intent('User has no matches')
        .version(1)
        .journeysTouched('empty-state', 'matches')
        .seed(emptyBase)
        .navigate('#/matches')
        .act(makeTarget('testId', 'empty-state-primary-cta'), 'click')
        .wait('note.title', 'New Note', 5000)
        .assert('note.title', 'New Note')
        .capture('empty-state-matches-cta-clicked')
        .status('ready')
        .build()
);

