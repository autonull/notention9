import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {settle} from '../support/settle';
import {defaultSettings, demoNotes} from '../fixtures/workspace';
import {exportHelpAnalytics, exportSettingsMetrics} from '../support/export-metrics';

const VIEWS = [
    {name: 'Notes', hash: '#/notes'},
    {name: 'Note', hash: '#/notes/demo-request-react'},
    {name: 'Settings', hash: '#/settings'},
    {name: 'Skills', hash: '#/settings/skills'},
];

// Export help analytics after running help journeys
test('export help analytics', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings({theme: 'dark'}), hash: '#/help'});
    await settle(page);

    // Navigate through help system to generate some analytics
    await page.getByRole('tab', {name: 'Topics'}).click();
    await settle(page);

    // Open a topic to generate analytics
    const firstTopic = page.locator('[data-testid^="topic-"]').first();
    if (await firstTopic.count() > 0) {
        await firstTopic.click();
        await settle(page);
    }

    await exportHelpAnalytics(page);
});

// Export settings metrics after running settings journeys
test('export settings metrics', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings({theme: 'dark'}), hash: '#/settings'});
    await settle(page);

    // Navigate through settings tabs to generate metrics
    for (const tabName of ['General', 'Appearance', 'Data', 'Skills', 'Advanced']) {
        const tab = page.getByRole('tab', {name: tabName});
        if (await tab.count() > 0) {
            await tab.click();
            await settle(page);
        }
    }

    await exportSettingsMetrics(page);
});

// Export both after axe audit runs (runs in all themes/views)
test('export metrics after axe audit', async ({page}) => {
    // This test runs after axe-audit tests in the same project
    // Just export whatever is in localStorage
    await exportHelpAnalytics(page);
    await exportSettingsMetrics(page);
});