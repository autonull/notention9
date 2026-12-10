import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
});

test('mobile has one composer and no bottom bar', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes'});

    await expect(page.getByRole('button', {name: 'New note'}).first()).toBeVisible();
    await expect(page.getByRole('tablist', {name: 'Main navigation'})).toHaveCount(0);
    await expect(page.getByRole('button', {name: 'Settings'})).toBeVisible();
});
