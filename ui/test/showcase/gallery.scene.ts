import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {snap} from '../support/capture';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings, property} from '../fixtures/workspace';
import {generateSecretKey, getPublicKey} from 'nostr-tools';
import {openContextRail} from '../support/selectors';
import {clearRelay, RELAY_URL} from '../support/relay';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
    // Clear relay between tests to ensure isolation
    await clearRelay();
    // Small wait to ensure relay is fully cleared
    await new Promise(r => setTimeout(r, 500));
});

const gallery = async (
    page: import('@playwright/test').Page,
    options: {name: string; hash: string; description: string; notes?: boolean; viewport?: 'desktop' | 'mobile'; contextOpen?: boolean; waitFor?: string; waitForSelector?: string; theme?: 'light' | 'dark'}
) => {
    await seed(page, {
        notes: options.notes === false ? [] : demoNotes(),
        settings: defaultSettings(options.theme ? {theme: options.theme} : {}),
        hash: options.hash,
    });
    if (options.contextOpen) await openContextRail(page);
    if (options.name.startsWith('settings/')) {
        // Returning-user scene: the first-run wizard key lives in localStorage,
        // outside the seeded localforage store.
        await page.evaluate(() => localStorage.setItem('notention:settings:wizard:completed', 'true'));
        await page.reload();
        // data-ready sits on the app shell, which mounts before the lazy
        // SettingsView chunk — wait for the directory itself (attached
        // covers the CSS-hidden mobile directory).
        await page.getByTestId('settings-directory').waitFor({state: 'attached', timeout: 15_000});
    }
    if (options.waitFor) {
        await page.getByText(options.waitFor, {exact: false}).first().waitFor({timeout: 15_000});
    }
    if (options.waitForSelector) {
        // Editor scenes: data-ready is on the shell, which mounts before
        // the lazy editor chunk — snap only once the title input exists,
        // else the frame is the "Loading editor…" fallback (TODO50 #27).
        await page.locator(options.waitForSelector).first().waitFor({state: 'visible', timeout: 15_000});
    }
    const [area = '', state = ''] = options.name.split('/');
    await snap(page, {
        area,
        state,
        description: options.description,
        viewport: options.viewport,
    });
};

test('notes-empty', async ({page}) => {
    await gallery(page, {
        name: 'notes/empty',
        hash: '#/notes',
        notes: false,
        description: 'First run: a blank page entry point and one primary action.',
    });
});

test('notes-grid', async ({page}) => {
    await gallery(page, {
        name: 'notes/grid',
        hash: '#/notes?mode=canvas',
        description: 'Full-bleed canvas of notes at 1440px.',
    });
});

test('note-detail', async ({page}) => {
    await gallery(page, {
        name: 'note/detail',
        hash: '#/notes/demo-request-react',
        waitForSelector: '#note-title-input',
        description: 'The note is the page, with one primary action.',
    });
});

test('note-context', async ({page}) => {
    await gallery(page, {
        name: 'note/context',
        hash: '#/notes/demo-request-react?tab=matches',
        contextOpen: true,
        waitForSelector: '#note-title-input',
        description: 'Matches live in the note context rail.',
    });
});

test('note-compose', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes'});
    await page.getByRole('button', {name: 'New note'}).first().click();
    await page.locator('#note-title-input').fill('Garden help on Saturdays');
    await page.locator('.ProseMirror').click();
    await page.keyboard.type('Tools included. Two hours, one afternoon.');
    await page.getByTestId('note-history-rail').locator('[aria-current="true"]').getByText('Garden help on Saturdays').waitFor({timeout: 5_000});
    await snap(page, {
        area: 'note',
        state: 'compose',
        description: 'A blank page is the writing surface: one title, one body, one primary action.',
    });
});

test('search', async ({page}) => {
    await gallery(page, {
        name: 'search/overlay',
        hash: '#/notes?search=1',
        description: 'One overlay for notes, details, tags, and commands.',
    });
});

test('note-replies', async ({page}) => {
    await gallery(page, {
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
    await seed(page, {
        notes,
        settings: defaultSettings({nostr: {privkey, relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react',
    });
    await openContextRail(page);
    await page.getByTestId('note-chat-open').click();
    await expect(page.getByText('No messages yet.')).toBeVisible({timeout: 15_000});
    await snap(page, {
        area: 'note',
        state: 'chat',
        description: 'Encrypted chat for a note contact, opened from the rail as a modal.',
    });
});

test('search-explore', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes?explore=1'});
    // Wait for command palette to open in explore mode
    const palette = page.getByRole('dialog', {name: 'Search'});
    await palette.waitFor({timeout: 15_000});
    // Wait for network view to load and show empty state
    await page.getByText('No network notes found', {exact: false}).first().waitFor({timeout: 15_000});
    await snap(page, {
        area: 'search',
        state: 'explore',
        description: 'Public notes stay reachable from the one search overlay.',
    });
});

test('settings-ontology', async ({page}) => {
    await gallery(page, {
        name: 'settings/ontology',
        hash: '#/settings/ontology',
        description: 'Ontology remains a settings tab, with the graph editor.',
    });
});

test('settings-labels', async ({page}) => {
    await gallery(page, {
        name: 'settings/labels',
        hash: '#/settings/labels',
        description: 'Edit labels, open the page for a new one, and confirm removal.',
    });
});

test('settings-appearance', async ({page}) => {
    await gallery(page, {
        name: 'settings/appearance',
        hash: '#/settings/appearance',
        description: 'Appearance stays a settings tab, including the light theme option.',
    });
});

test('settings-appearance-light', async ({page}) => {
    await gallery(page, {
        name: 'settings/appearance-light',
        hash: '#/settings/appearance',
        description: 'Appearance tab rendered in the light theme (appearance matrix).',
        theme: 'light',
    });
});

test('settings-general', async ({page}) => {
    await gallery(page, {
        name: 'settings/general',
        hash: '#/settings',
        description: 'Five settings groups, one open at a time.',
    });
});

test('settings-network', async ({page}) => {
    await gallery(page, {
        name: 'settings/network',
        hash: '#/settings/network',
        description: 'Network and identity live in one settings group.',
    });
});

test('settings-skills', async ({page}) => {
    await gallery(page, {
        name: 'settings/skills',
        hash: '#/settings/skills',
        description: 'Advanced skills tab, reachable by deep link.',
    });
});

test('board', async ({page}) => {
    await gallery(page, {
        name: 'notes/board',
        hash: '#/notes?mode=board',
        description: 'Tasks grouped into status columns.',
    });
});

test('map', async ({page}) => {
    await gallery(page, {
        name: 'notes/map',
        hash: '#/notes?mode=map',
        // Map (leaflet) is a lazy chunk: snap only once pins exist, else
        // the frame is the "Loading map…" fallback (cf. editor #27).
        waitForSelector: '.leaflet-marker-icon',
        description: 'Notes with locations plotted on the map.',
    });
});

test('timeline', async ({page}) => {
    await gallery(page, {
        name: 'notes/timeline',
        hash: '#/notes?mode=timeline',
        description: 'Dated notes on one timeline.',
    });
});
