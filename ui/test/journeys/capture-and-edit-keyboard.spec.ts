import {test, expect} from '@playwright/test';
import type {Page} from '@playwright/test';

// Keyboard-only: every action below is a keystroke (Tab/Enter/typing);
// no mouse target is resolved. Tab loops stop at the named focus
// targets instead of hard-coding a tab count.
const tabUntilFocused = async (page: Page, idOrTestId: string, max = 40): Promise<boolean> => {
    for (let i = 0; i < max; i++) {
        await page.keyboard.press('Tab');
        if (await page.evaluate((target) => {
            const el = document.activeElement as HTMLElement | null;
            return !!el && (el.id === target || el.getAttribute('data-testid') === target);
        }, idOrTestId)) return true;
    }
    return false;
};

test.beforeEach(async ({page}) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
});

test('capture a note and edit its properties using keyboard only', async ({page}) => {
    await page.keyboard.press('Control+N');
    const title = page.locator('#note-title-input');
    await expect(title).toBeFocused();
    await page.keyboard.type('Test note for keyboard navigation');
    await page.keyboard.press('Enter');
    await page.keyboard.type('One sentence is enough.');

    const editor = page.locator('[contenteditable="true"]');
    await expect(editor).toBeVisible();
    await expect(editor).toContainText('One sentence is enough.');

    await page.keyboard.press('Control+S');
    await expect(editor).toContainText('One sentence is enough.');

    // Property edit, keyboard only: Tab to Add detail, open the dialog,
    // Tab to the key/value inputs (operator keeps its default), and
    // submit with Enter.
    expect(await tabUntilFocused(page, 'page-add-detail')).toBe(true);
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', {name: 'Add detail'})).toBeVisible();

    expect(await tabUntilFocused(page, 'property-key-input')).toBe(true);
    await page.keyboard.type('employees');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.locator('#property-value-input')).toBeFocused();
    await page.keyboard.type('12');
    await page.keyboard.press('Enter');

    await expect(dialog).toBeHidden();
    await expect(page.locator('.ProseMirror').getByText(/employees/)).toBeVisible();
});
