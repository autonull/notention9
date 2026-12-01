import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {demoNotes, defaultSettings} from '../fixtures/workspace';
import {THEMES} from '../../src/config/uiSurfaces';

// App themes (dark/light/system) and UISG themes (brand-acme, brand-beta, high-contrast)
const APP_THEMES = ['dark', 'light'];
const UISG_THEMES = ['brand-acme', 'brand-beta', 'high-contrast'];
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

// Test UISG themes (brand-acme, brand-beta, high-contrast)
// These are loaded via URL parameter ?uisg=1&theme=<theme>
for (const themeId of UISG_THEMES) {
    for (const view of KEY_VIEWS) {
        test(`uisg theme ${themeId} - ${view.name} renders without errors`, async ({page}) => {
            const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4199';
            const url = `${baseURL}/?uisg=1&theme=${themeId}${view.hash}`;
            
            await page.goto(url);
            await page.waitForSelector('[data-ready]');
            await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 500)));

            // Check that the theme CSS is loaded (accent-color should be set)
            const accentColor = await page.evaluate(() => {
                return getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim();
            });
            expect(accentColor).toBeTruthy();

            // Take a screenshot for visual verification
            await page.screenshot({
                path: `test-results/theme-matrix/uisg-${themeId}-${view.name.toLowerCase().replace(/\s+/g, '-')}.png`,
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