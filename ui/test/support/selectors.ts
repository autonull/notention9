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
/** The note context rail is invocation-only (TODO50 #4): open it via
 *  its toggle (idempotent — reads aria-pressed, never blind-toggles,
 *  which raced the old auto-open shut) and wait for the rail. */
export const openContextRail = async (page: Page) => {
    const toggle = page.getByTestId('context-toggle');
    if (await toggle.getAttribute('aria-pressed') === 'true') return;
    await toggle.click();
    await page.getByRole('complementary', {name: 'Note context'}).waitFor({state: 'visible'});
};

/** Expand a context-rail section (TODO50 §2.3; idempotent like
 *  openContextRail — sections with content start open, so never
 *  blind-toggle). */
export const openRailSection = async (page: Page, section: 'next' | 'matches' | 'replies') => {
    const toggle = page.getByTestId(`note-section-${section}-toggle`);
    if (await toggle.getAttribute('aria-expanded') === 'true') return;
    await toggle.click();
    await toggle.waitFor({state: 'visible'});
};

export const openSidebarView = async (page: Page) => {
    const toggle = page.getByTestId('sidebar-view-toggle');
    if (await toggle.getAttribute('aria-expanded') === 'true') return;
    await toggle.click();
    await page.getByTestId('arrange-trigger').first().waitFor({state: 'visible'});
};
