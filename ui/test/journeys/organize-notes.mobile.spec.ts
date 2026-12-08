import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

test('organize notes across modes and sections at mobile width', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes'});

    const trigger = page.getByTestId('arrange-trigger');
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(page.getByTestId('arrange-dialog')).toBeVisible();
    await page.getByRole('button', {name: 'Timeline', exact: true}).click();
    await expect(trigger).toContainText('Timeline');

    // Timeline is full-screen on mobile; return to the list for sections.
    await page.getByRole('button', {name: 'Notes', exact: true}).click();
    await expect(page.getByRole('tab', {name: /Trash/})).toBeVisible();

    await page.getByRole('tab', {name: /Trash/}).click();
    await expect(page.getByText('Trash is empty.')).toBeVisible();

    await page.getByRole('tab', {name: /All/}).click();
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible();
});
