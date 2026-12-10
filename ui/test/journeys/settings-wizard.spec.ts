import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('first-run wizard does not hijack a deep-linked settings tab', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/settings/appearance'});
    await expect(page.getByTestId('wizard-skip')).toHaveCount(0);
    await expect(page.getByText('Theme', {exact: true}).first()).toBeVisible();
});

test('first-run wizard offers Skip on the first step', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/settings'});
    await expect(page.getByTestId('wizard-skip')).toBeVisible();
    await expect(page.getByText(/Step 1 of 6 — Welcome/)).toBeVisible();
    await page.getByTestId('wizard-skip').click();
    await expect(page.getByTestId('wizard-skip')).toHaveCount(0);
});
