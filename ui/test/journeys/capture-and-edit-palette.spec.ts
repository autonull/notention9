import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('capture a note and edit its properties through the command palette', async ({page}) => {
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/notes'});

    // Capture is initiated from the palette (Ctrl+K → New Task), a
    // creation command the palette registers; the property edit
    // itself happens in the editor the command opens.
    await page.keyboard.press('Control+k');
    const search = page.getByRole('textbox', {name: /Search notes/});
    await expect(search).toBeVisible();
    await search.fill('New Task');
    await page.getByRole('option', {name: /New Task/}).first().click();

    const title = page.locator('#note-title-input');
    await expect(title).toBeVisible();
    await title.fill('Palette-captured note');

    await page.getByTestId('page-add-detail').click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('combobox', {name: /Key/}).fill('employees');
    await dialog.locator('input').nth(1).fill('12');
    await dialog.getByRole('button', {name: 'Add detail'}).click();
    await expect(dialog).toBeHidden();

    await page.keyboard.press('Control+s');
    await expect(page.locator('.ProseMirror').getByText(/employees/)).toBeVisible();
});
