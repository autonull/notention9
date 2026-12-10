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
