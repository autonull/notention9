import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('organize notes across modes and sections', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes'});

    const trigger = page.getByTestId('arrange-trigger');
    await expect(trigger).toBeVisible();

    for (const mode of ['Board', 'Map', 'Timeline'] as const) {
        await trigger.click();
        await expect(page.getByTestId('arrange-dialog')).toBeVisible();
        await page.getByRole('button', {name: mode, exact: true}).click();
        await expect(trigger).toContainText(mode);
    }

    await page.getByRole('tab', {name: 'Trash'}).click();
    await expect(page.getByText('Trash is empty.')).toBeVisible();

    await page.getByRole('tab', {name: 'All'}).click();
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible();
});
