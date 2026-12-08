import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

test('approve a skill request at mobile width', async ({page}) => {
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/settings/skills'});

    const card = page.getByTestId('skill-card').filter({hasText: 'GitHub Repository Search'});
    await expect(card).toBeVisible();
    await card.getByTestId('skill-test-run').click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', {name: 'Approve & Execute'}).click();

    await expect(page.getByText('GitHub Repository Search executed successfully')).toBeVisible();
});
