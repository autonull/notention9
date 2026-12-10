import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
});

test('mobile capture creates a note on the same screen path', async ({page}) => {
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/notes'});

    await page.getByRole('button', {name: 'Create your first note'}).click();

    await expect(page.locator('[contenteditable="true"]')).toBeVisible();
    await page.locator('#note-title-input').fill('Garden help on Saturdays #offer');
    await expect(page.locator('#note-title-input')).toHaveValue(/Garden help/);
});
