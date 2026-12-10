import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
});

// flow.mobile-header remodelled (TODO46 #29): the shipped mobile UI
// has no hamburger — the note list/rail is the mobile home screen and
// a mode surface carries its own mobile bar (Notes back button,
// lg:hidden). This proves that shipped navigation: canvas fills the
// screen, tapping Notes returns to the list. Extracted from
// mobile.mobile.spec.ts.
test('mobile mode surfaces fill the screen and return to the list', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes?mode=canvas'});

    await expect(page.getByTestId('notes-grid-items')).toBeVisible();
    await expect(page.getByTestId('notesview-tabs-bar').getByText('Canvas', {exact: true})).toBeVisible();
    await page.getByRole('button', {name: 'Notes', exact: true}).click();

    await expect(page.getByTestId('note-history-rail')).toBeVisible();
    await expect(page.getByTestId('notes-grid-items')).toHaveCount(0);
});

// Folded from mobile.mobile.spec.ts (TODO46 #31): the direct-only
// orphan's remaining chrome assertions (New note entry point, no
// bottom-bar tablist, Settings reachable) live here so no journey
// file lacks a matrix-selectable flow id.
test('mobile home has one composer entry and no bottom bar', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes'});

    await expect(page.getByRole('button', {name: 'New note'}).first()).toBeVisible();
    await expect(page.getByRole('tablist', {name: 'Main navigation'})).toHaveCount(0);
    await expect(page.getByRole('button', {name: 'Settings'})).toBeVisible();
});
