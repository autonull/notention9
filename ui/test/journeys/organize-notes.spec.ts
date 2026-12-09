import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

const notesVariant = process.env.NOTENTION_UISG_VARIANT_SURFACE_NOTESVIEW;
const timelineVariant = process.env.NOTENTION_UISG_VARIANT_SURFACE_TIMELINEVIEW;

test('organize notes across modes and sections', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes'});

    const trigger = page.getByTestId('arrange-trigger');
    await expect(trigger).toBeVisible();

    // Variant evidence: the run must prove the requested variant rendered,
    // not merely that the journey still passes under the default.
    if (notesVariant) {
        await expect(page.locator(`[data-uisg-variant="${notesVariant}"]`)).toBeVisible();
    }

    for (const mode of ['Board', 'Map', 'Timeline'] as const) {
        await trigger.click();
        await expect(page.getByTestId('arrange-dialog')).toBeVisible();
        await page.getByRole('button', {name: mode, exact: true}).click();
        await expect(trigger).toContainText(mode);

        if (mode === 'Board' && notesVariant === 'board-fit-columns') {
            await expect(page.locator('[data-board-fit="true"]')).toBeVisible();
        }
        if (mode === 'Board' && !notesVariant) {
            // U9/M1: with no URL params, the desktop context default keeps
            // board-scroll (fit is the mobile-context default).
            await expect(page.locator('[data-board-fit="true"]')).toHaveCount(0);
            await expect(page.locator('[data-uisg-board-variant="board-scroll"]')).toBeVisible();
        }
        if (notesVariant === 'sidebar-collapsed') {
            await expect(page.getByTestId('note-history-rail')).toHaveCount(0);
            await expect(page.getByTestId('notesview-collapsed-bar')).toBeVisible();
        }
        if (mode === 'Timeline' && timelineVariant === 'timeline-undated-lane') {
            await expect(page.getByTestId('timeline-undated-lane')).toBeVisible();
        }
    }

    if (notesVariant === 'sidebar-collapsed') {
        // Rail (and its section tabs) returns only in list mode.
        await trigger.click();
        await page.getByRole('button', {name: 'List', exact: true}).click();
        await expect(page.getByTestId('note-history-rail')).toBeVisible();
    }

    await page.getByRole('tab', {name: 'Trash'}).click();
    await expect(page.getByText('Trash is empty.')).toBeVisible();

    await page.getByRole('tab', {name: 'All'}).click();
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible();
});
