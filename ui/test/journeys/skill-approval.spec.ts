import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('approve a skill request and see it execute', async ({page}) => {
    // Deep-link the Skills tab (the first-run wizard only renders on General).
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/settings/skills'});

    const card = page.getByTestId('skill-card').filter({hasText: 'GitHub Repository Search'});
    await expect(card).toBeVisible();
    await expect(card.getByText('Needs approval')).toBeVisible();

    await card.getByTestId('skill-test-run').click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Approval Required')).toBeVisible();
    await expect(dialog.getByText(/GitHub Repository Search wants to perform actions/)).toBeVisible();

    await dialog.getByLabel(/Remember this choice/).check();
    await dialog.getByRole('button', {name: 'Approve & Execute'}).click();

    await expect(page.getByText('GitHub Repository Search executed successfully')).toBeVisible();
    await expect(dialog).toBeHidden();

    await expect(card.getByText('Auto-execute')).toBeVisible();
    await expect(page.getByText('Execution history')).toBeVisible();
    await expect(page.getByText('Success').first()).toBeVisible();
});
