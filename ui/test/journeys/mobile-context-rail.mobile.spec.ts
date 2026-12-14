import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {openContextRail, openRailSection} from '../support/selectors';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
});

test('mobile note detail is full-screen with a context sheet', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes/demo-request-react'});

    await expect(page.locator('[contenteditable="true"]')).toBeVisible();
    const titleFont = await page.locator('#note-title-input').evaluate((element) =>
        parseFloat(window.getComputedStyle(element).fontSize)
    );
    expect(titleFont).toBeGreaterThanOrEqual(28);
    const bodyFont = await page.locator('.ProseMirror').evaluate((element) =>
        parseFloat(window.getComputedStyle(element).fontSize)
    );
    expect(bodyFont).toBeGreaterThanOrEqual(16);
    const rail = page.getByRole('complementary', {name: 'Note context'});
    await openContextRail(page);
    await expect(rail).toBeVisible();
    // One list of expanding sections (TODO50 §2.3): every top-level
    // item is visible as a header without drilling down first.
    await expect(rail.getByTestId('note-section-next-toggle')).toBeVisible();
    await expect(rail.getByTestId('note-section-matches-toggle')).toBeVisible();
    await expect(rail.getByTestId('note-section-replies-toggle')).toBeVisible();
    await expect(rail.getByTestId('note-chat-open')).toBeVisible();

    await openRailSection(page, 'matches');
    await expect(rail.getByTestId('note-section-matches-toggle')).toBeVisible();
    await expect(rail.getByTestId('note-matches')).toBeVisible();
    await expect(rail.getByRole('button', {name: 'Respond'}).first()).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
});
