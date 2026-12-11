import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

// App themes (dark/light). UISG brand themes dropped #38: `?uisg=1&theme=<brand>`
// boots the skeleton preview (no [data-ready] AppShell) — that URL surface does
// not ship, and the deleted token-consistency-score metric had no producer here.
const APP_THEMES = ['dark', 'light'];
const KEY_VIEWS = [
    {name: 'Notes', hash: '#/notes'},
    {name: 'Settings', hash: '#/settings'},
    {name: 'Timeline', hash: '#/notes?mode=timeline'},
    {name: 'Map', hash: '#/notes?mode=map'},
    {name: 'Network', hash: '#/notes?explore=1'},
];

test.describe.configure({retries: 0});

// Test app themes (dark/light)
for (const themeId of APP_THEMES) {
    for (const view of KEY_VIEWS) {
        test(`app theme ${themeId} - ${view.name} renders without errors`, async ({page}) => {
            await seed(page, {
                notes: demoNotes(),
                settings: defaultSettings({theme: themeId as any}),
                hash: view.hash,
            });

            // Wait for the view to load
            await page.waitForSelector('[data-ready]');
            await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 500)));

            // Check that the theme is applied
            await expect(page.locator('html')).toHaveAttribute('data-theme', themeId);

            // Take a screenshot for visual verification
            await page.screenshot({
                path: `test-results/theme-matrix/app-${themeId}-${view.name.toLowerCase().replace(/\s+/g, '-')}.png`,
                fullPage: true,
            });

            // Verify no console errors
            const errors: string[] = [];
            page.on('console', msg => {
                if (msg.type() === 'error') errors.push(msg.text());
            });
            page.on('pageerror', err => errors.push(err.message));

            // Wait a bit more for any async errors
            await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 200)));

            expect(errors.length).toBe(0);
        });
    }
}

