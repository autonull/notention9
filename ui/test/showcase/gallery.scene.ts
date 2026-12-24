import {test, expect} from '@playwright/test';
import {scene, prepareScenePage} from '../support/scene';
import {demoNotes, defaultSettings, property} from '../fixtures/workspace';
import {generateSecretKey, getPublicKey} from 'nostr-tools';
import {openContextRail} from '../support/selectors';
import {RELAY_URL} from '../support/relay';

test.beforeEach(async ({page}) => {
    await prepareScenePage(page, {clearRelayState: true});
});

test('notes-empty', async ({page}) => {
    await scene(page, {
        name: 'notes/empty',
        hash: '#/notes',
        notes: false,
        description: 'First run: a blank page entry point and one primary action.',
    });
});

test('notes-grid', async ({page}) => {
    await scene(page, {
        name: 'notes/grid',
        hash: '#/notes?mode=canvas',
        description: 'Full-bleed canvas of notes at 1440px.',
    });
});

test('note-detail', async ({page}) => {
    await scene(page, {
        name: 'note/detail',
        hash: '#/notes/demo-request-react',
        waitForSelector: '#note-title-input',
        description: 'The note is the page, with one primary action.',
    });
});

test('note-context', async ({page}) => {
    await scene(page, {
        name: 'note/context',
        hash: '#/notes/demo-request-react?tab=matches',
        contextOpen: true,
        waitForSelector: '#note-title-input',
        description: 'Matches live in the note context rail.',
    });
});

test('note-compose', async ({page}) => {
    await scene(page, {
        name: 'note/compose',
        hash: '#/notes',
        description: 'A blank page is the writing surface: one title, one body, one primary action.',
        prepare: async (p) => {
            await p.getByRole('button', {name: 'New note'}).first().click();
            await p.locator('#note-title-input').fill('Garden help on Saturdays');
            await p.locator('.ProseMirror').click();
            await p.keyboard.type('Tools included. Two hours, one afternoon.');
            await p.getByTestId('note-history-rail').locator('[aria-current="true"]').getByText('Garden help on Saturdays').waitFor({timeout: 5_000});
        },
    });
});

test('search', async ({page}) => {
    await scene(page, {
        name: 'search/overlay',
        hash: '#/notes?search=1',
        description: 'One overlay for notes, details, tags, and commands.',
    });
});

test('note-replies', async ({page}) => {
    await scene(page, {
        name: 'note/replies',
        hash: '#/notes/demo-request-react?tab=replies',
        contextOpen: true,
        waitForSelector: '#note-title-input',
        description: 'Replies are part of the note, with one composer.',
    });
});

test('note-chat', async ({page}) => {
    const privkey = Buffer.from(generateSecretKey()).toString('hex');
    const contact = getPublicKey(Buffer.from(privkey, 'hex'));
    const notes = demoNotes().map(note => note.id === 'demo-request-react'
        ? {...note, properties: [...note.properties, property('pubkey', [contact])]}
        : note);
    await scene(page, {
        name: 'note/chat',
        notes,
        settings: defaultSettings({nostr: {privkey, relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react',
        description: 'Encrypted chat for a note contact, opened from the rail as a modal.',
        prepare: async (p) => {
            await openContextRail(p);
            await p.getByTestId('note-chat-open').click();
            await expect(p.getByText('No messages yet.')).toBeVisible({timeout: 15_000});
        },
    });
});

test('search-explore', async ({page}) => {
    await scene(page, {
        name: 'search/explore',
        hash: '#/notes?explore=1',
        description: 'Public notes stay reachable from the one search overlay.',
        prepare: async (p) => {
            await p.getByRole('dialog', {name: 'Search'}).waitFor({timeout: 15_000});
            await p.getByText('No network notes found', {exact: false}).first().waitFor({timeout: 15_000});
        },
    });
});

const GALLERY_SCENES = [
    ['settings-ontology', 'settings/ontology', '#/settings/ontology', 'Ontology remains a settings tab, with the graph editor.'],
    ['settings-labels', 'settings/labels', '#/settings/labels', 'Edit labels, open the page for a new one, and confirm removal.'],
    ['settings-appearance', 'settings/appearance', '#/settings/appearance', 'Appearance stays a settings tab, including the light theme option.'],
    ['settings-general', 'settings/general', '#/settings', 'Five settings groups, one open at a time.'],
    ['settings-network', 'settings/network', '#/settings/network', 'Network and identity live in one settings group.'],
    ['settings-skills', 'settings/skills', '#/settings/skills', 'Advanced skills tab, reachable by deep link.'],
    ['board', 'notes/board', '#/notes?mode=board', 'Tasks grouped into status columns.'],
    ['map', 'notes/map', '#/notes?mode=map', 'Notes with locations plotted on the map.'],
    ['timeline', 'notes/timeline', '#/notes?mode=timeline', 'Dated notes on one timeline.'],
] as const;

for (const [id, name, hash, description] of GALLERY_SCENES) {
    test(id, async ({page}) => {
        await scene(page, {
            name,
            hash,
            description,
            waitForSelector: name === 'notes/map' ? '.leaflet-marker-icon' : undefined,
        });
    });
}

test('settings-appearance-light', async ({page}) => {
    await scene(page, {
        name: 'settings/appearance-light',
        hash: '#/settings/appearance',
        description: 'Appearance tab rendered in the light theme (appearance matrix).',
        settings: defaultSettings({theme: 'light'}),
    });
});
