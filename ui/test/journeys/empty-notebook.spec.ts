import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {defaultSettings} from '../fixtures/workspace';

// TODO50 §2.0 slice 1: an empty notebook is notebook-parity — type
// into the capture field and the first note exists; the sample
// button really loads the sample workspace (no stub toast).
test('empty notebook: typing in the capture field creates the first note', async ({page}) => {
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/notes'});

    const capture = page.getByTestId('first-note-capture');
    await expect(capture).toBeVisible();
    await expect(page.getByTestId('empty-state-primary-cta')).toBeVisible();

    await capture.fill('Buy milk');
    await capture.press('Enter');

    await expect(page.locator('#note-title-input')).toHaveValue('Buy milk', {timeout: 15000});
});

test('empty notebook: load sample workspace really loads notes', async ({page}) => {
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/notes'});

    await page.getByRole('button', {name: /load sample workspace/i}).click();

    await expect(page.getByTestId('notes-list-items').getByText('Looking for a React developer')).toBeVisible({timeout: 15000});
});
