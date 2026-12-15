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
        .version(2)
        .journeysTouched('capture', 'edit', 'property-extraction')
        .seed({ notes: [testNote], settings: baseSettings })
        // Synced to the graph steps + hand-built describe-it spec
        // (TODO46 #29/#30): suggestions reach the note only when accepted.
        .act(makeTarget('testId', 'describe-it'), 'click')
        .act(makeTarget('testId', 'describe-it-input'), 'fill', 'Looking for a React developer, budget under 900 USD')
        .act(makeTarget('testId', 'describe-it-suggest'), 'click')
        .script('new Promise(r => setTimeout(r, 500))')
        .act(makeTarget('role', 'button', { name: 'Accept budget' }), 'click')
        .act(makeTarget('testId', 'describe-it-apply'), 'click')
        .script('window.dispatchEvent(new CustomEvent("save-note"))')
        .wait('note.propertyIndex.budget', ['900'], 5000)
        .assert('note.propertyIndex.budget', ['900'])
        .capture('after-describe-it-apply')
        .status('ready')
        .build()
);

register(
    journey()
        .id('capture-and-edit-palette')
        .intent('capture a note and edit its properties through command palettes')
        .version(2)
        .journeysTouched('capture', 'edit', 'property-extraction', 'palette')
        .seed({ notes: [testNote], settings: baseSettings })
        // Synced to graph steps + hand-built palette spec (TODO46
        // #29/#30): palette creation is the New Task option click;
        // the property edit uses the editor's Add detail dialog.
        .act(makeTarget('testId', 'app-shell'), 'press', 'Control+k')
        .script('new Promise(r => setTimeout(r, 300))')
        .act(makeTarget('testId', 'command-palette-input'), 'fill', 'New Task')
        .script('new Promise(r => setTimeout(r, 250))')
        .act(makeTarget('role', 'option', { name: 'New Task' }), 'click')
        .act(makeTarget('role', 'textbox', { name: 'Note title' }), 'fill', 'Palette-captured note')
        .act(makeTarget('testId', 'page-add-detail'), 'click')
        .act(makeTarget('label', 'Key', { modal: 'Add detail' }), 'fill', 'employees')
        .act(makeTarget('label', 'Value', { modal: 'Add detail' }), 'fill', '12')
        .act(makeTarget('role', 'button', { name: /^add detail$/i, modal: 'Add detail' }), 'click')
        .script('window.dispatchEvent(new CustomEvent("save-note"))')
        .wait('note.propertyIndex.employees', ['12'], 3000)
        .assert('note.propertyIndex.employees', ['12'])
        .capture('after-palette-edit')
        .status('ready')
        .build()
);

register(
    journey()
        .id('capture-and-edit-keyboard')
        .intent('capture a note and edit its properties using keyboard only')
        .version(1)
        .journeysTouched('capture', 'edit', 'property-extraction', 'keyboard')
        .seed({ notes: [testNote], settings: baseSettings })
        // Synced to the hand-built keyboard spec: Ctrl+N creates the
        // note; Add detail opens from the focused control with Enter;
        // the dialog submits with Enter (TODO50 #39).
        .act(makeTarget('testId', 'app-shell'), 'press', 'Control+n')
        .script('new Promise(r => setTimeout(r, 300))')
        .act(makeTarget('role', 'textbox', { name: 'Note title' }), 'fill', 'Keyboard-captured note')
        .act(makeTarget('testId', 'page-add-detail'), 'press', 'Enter')
        .script('new Promise(r => setTimeout(r, 300))')
        .act(makeTarget('label', 'Key', { modal: 'Add detail' }), 'fill', 'employees')
        .act(makeTarget('label', 'Value', { modal: 'Add detail' }), 'fill', '12')
        .act(makeTarget('role', 'button', { name: /^add detail$/i, modal: 'Add detail' }), 'press', 'Enter')
        .script('window.dispatchEvent(new CustomEvent("save-note"))')
        .wait('note.propertyIndex.employees', ['12'], 3000)
        .assert('note.propertyIndex.employees', ['12'])
        .capture('after-keyboard-edit')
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
        .act(makeTarget('testId', 'context-toggle'), 'click')
        .assertVisible(makeTarget('testId', 'note-matches'))
        .wait('matches.length', 1, 5000)
        .wait('matches.0.matched', ['role'], 5000)
        .capture('match-explained-on-rail')
        .act(makeTarget('role', 'button', { name: 'Respond' }), 'click')
        .wait('note.status', 'matched', 5000)
        .capture('response-sent')
        .status('ready')
        .build()
);

// --- Next-Step Journey (TODO45 P1.1: candidate flow promoted) ---

const nextStepSeedNote: Note = {
    id: 'journey-job-request',
    title: 'Frontend developer needed',
    content: 'Looking for a React developer for a two-week project. Remote work preferred.',
    tags: ['request', 'work'],
    properties: [
        { key: 'type', operator: 'is', values: ['work/job-request'] },
        { key: 'role', operator: 'is', values: ['frontend developer'] },
        { key: 'remote', operator: 'is', values: ['true'] },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    source: { type: 'user', identifier: 'user-default', timestamp: Date.now() },
    privacy: 'private',
    priority: 0.8,
};

register(
    journey()
        .id('next-steps')
        .intent('Apply a next-step suggestion')
        .version(1)
        .journeysTouched('next-steps')
        .seed({ notes: [nextStepSeedNote], settings: { ...baseSettings, developerMode: true } })
        .navigate('#/notes/journey-job-request')
        .act(makeTarget('testId', 'context-toggle'), 'click')
        .assertVisible(makeTarget('testId', 'next-step-strip'))
        .act(makeTarget('role', 'button', { name: 'Add', exact: true }), 'click')
        .assertVisible(makeTarget('role', 'dialog', { name: 'Edit detail' }))
        .capture('next-step-editor-opened')
        .status('ready')
        .build()
);

// --- Help System Journeys ---

const helpBase: { notes: Note[]; settings: Partial<AppSettings> } = { notes: [], settings: { ...baseSettings, helpEnabled: true } };

register(
    journey()
        .id('help-search')
        .intent('User searches for help topic')
        .version(1)
        .journeysTouched('help', 'search')
        .seed(helpBase)
        .navigate('#/help')
        .act(makeTarget('testId', 'help-search-input'), 'fill', 'first note')
        .act(makeTarget('testId', 'search-result-create-first-note'), 'click')
        .assertVisible(makeTarget('testId', 'step-next'))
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
        .act(makeTarget('testId', 'sidebar-topic-create-first-note'), 'click')
        .act(makeTarget('testId', 'topic-video-play'), 'click')
        .assertVisible(makeTarget('testId', 'help-video-player'))
        .capture('help-video-playing')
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
        .assertVisible(makeTarget('testId', 'help-progress-bar'))
        .act(makeTarget('testId', 'help-progress-bar'), 'click')
        .capture('help-progress-viewed')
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
        .navigate('#/settings/appearance')
        .act(makeTarget('testId', 'settings-search'), 'fill', 'appearance')
        .act(makeTarget('role', 'button', { name: 'Dark' }), 'click')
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
        .assertVisible(makeTarget('testId', 'wizard-skip'))
        .act(makeTarget('testId', 'wizard-next'), 'click')
        .act(makeTarget('testId', 'wizard-next'), 'click')
        .act(makeTarget('testId', 'wizard-next'), 'click')
        .act(makeTarget('testId', 'wizard-next'), 'click')
        .act(makeTarget('testId', 'wizard-next'), 'click')
        .act(makeTarget('testId', 'wizard-finish'), 'click')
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
        .assertVisible(makeTarget('testId', 'empty-state-primary-cta'))
        .act(makeTarget('testId', 'empty-state-primary-cta'), 'click')
        .assertVisible(makeTarget('role', 'textbox', { name: 'Note title' }))
        .capture('empty-state-notes-cta-clicked')
        .status('ready')
        .build()
);

register(
    journey()
        .id('empty-state-network')
        .intent('Empty network feed offers create-a-note path back to notes')
        .version(1)
        .journeysTouched('empty-state', 'network')
        .seed(emptyBase)
        .navigate('#/network')
        .assertVisible(makeTarget('testId', 'network-empty-shortcuts'))
        .act(makeTarget('role', 'button', { name: 'Create a note to publish' }), 'click')
        .assertVisible(makeTarget('testId', 'first-note-capture'))
        .capture('empty-state-network-cta-clicked')
        .status('ready')
        .build()
);

// --- Candidate Flow Journeys (TODO45 P1.1) ---

// Backup and restore
const backupBase: { notes: Note[]; settings: Partial<AppSettings> } = { notes: [testNote], settings: baseSettings };

register(
    journey()
        .id('backup-and-restore')
        .intent('Back up and restore the workspace')
        .version(1)
        .journeysTouched('settings', 'data', 'backup')
        .seed(backupBase)
        .navigate('#/settings/data')
        .assertVisible(makeTarget('role', 'button', { name: 'Export JSON' }))
        .act(makeTarget('role', 'button', { name: 'Export JSON' }), 'click')
        .capture('workspace-exported')
        .status('ready')
        .build()
);


