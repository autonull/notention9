import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

const VIEWPORTS = [
    {name: 'mobile', width: 360, height: 640},
    {name: 'tablet', width: 768, height: 1024},
    {name: 'desktop', width: 1440, height: 900},
];

const KEY_VIEWS = [
    {name: 'Notes', hash: '#/notes'},
    {name: 'Settings', hash: '#/settings'},
    {name: 'Timeline', hash: '#/notes?mode=timeline'},
    {name: 'Map', hash: '#/notes?mode=map'},
    {name: 'Network', hash: '#/notes?explore=1'},
];

test.describe.configure({retries: 0});

for (const viewport of VIEWPORTS) {
    for (const view of KEY_VIEWS) {
        test(`responsive ${viewport.name} (${viewport.width}x${viewport.height}) - ${view.name}`, async ({page}) => {
            await page.setViewportSize({width: viewport.width, height: viewport.height});
            
            await seed(page, {
                notes: demoNotes(),
                settings: defaultSettings({theme: 'dark'}),
                hash: view.hash,
            });

            await page.waitForSelector('[data-ready]');
            await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 500)));

            // Take screenshot
            await page.screenshot({
                path: `test-results/responsive/${viewport.name}-${view.name.toLowerCase().replace(/\s+/g, '-')}.png`,
                fullPage: true,
            });

            // Verify no console errors
            const errors: string[] = [];
            page.on('console', msg => {
                if (msg.type() === 'error') errors.push(msg.text());
            });
            page.on('pageerror', err => errors.push(err.message));

            await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 200)));
            expect(errors.length).toBe(0);
        });
    }
}

// Also test light theme at desktop
for (const view of KEY_VIEWS) {
    test(`responsive desktop (1440x900) light theme - ${view.name}`, async ({page}) => {
        await page.setViewportSize({width: 1440, height: 900});
        
        await seed(page, {
            notes: demoNotes(),
            settings: defaultSettings({theme: 'light'}),
            hash: view.hash,
        });

        await page.waitForSelector('[data-ready]');
        await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 500)));

        await page.screenshot({
            path: `test-results/responsive/desktop-light-${view.name.toLowerCase().replace(/\s+/g, '-')}.png`,
            fullPage: true,
        });

        const errors: string[] = [];
        page.on('console', msg => {
            if (msg.type() === 'error') errors.push(msg.text());
        });
        page.on('pageerror', err => errors.push(err.message));

        await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 200)));
        expect(errors.length).toBe(0);
    });
}