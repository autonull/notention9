import type {Page} from '@playwright/test';

export const NAV = {
    notes: 'Notes',
    settings: 'Settings',
};

export const noteList = (page: Page) => page.locator('.note-list-item');
export const main = (page: Page) => page.locator('main');

export const openCommandPalette = async (page: Page) => {
    await page.keyboard.press('Control+k');
    await page.waitForSelector('input[placeholder="Search notes, details, tags, and commands…"]');
};

/** Sidebar arrange/tabs sit behind the View disclosure (TODO50 #3):
 *  open it (idempotently) before addressing rail-only controls. Only
 *  valid where the history rail is mounted — canvas-mode bars carry
 *  their own always-visible arrange trigger. */
export const openSidebarView = async (page: Page) => {
    const toggle = page.getByTestId('sidebar-view-toggle');
    if (await toggle.getAttribute('aria-expanded') === 'true') return;
    await toggle.click();
    await page.getByTestId('arrange-trigger').first().waitFor({state: 'visible'});
};
