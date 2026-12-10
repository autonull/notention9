import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings, taskNotes} from '../fixtures/workspace';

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
        if (notesVariant === 'sidebar-tabs') {
            // ADR 021: rail replaced by the section tab bar in canvas modes.
            await expect(page.getByTestId('note-history-rail')).toHaveCount(0);
            await expect(page.getByTestId('notesview-tabs-bar')).toBeVisible();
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

    if (notesVariant === 'sidebar-tabs') {
        // Switching to the Trash tab forces list mode: the rail returns
        // (with its own tablist) on the trash subset. The shared tail
        // below then asserts the trash empty state and returns to All.
        await page.getByTestId('notesview-tabs-bar').getByRole('tab', {name: /Trash/}).click();
        await expect(page.getByTestId('note-history-rail')).toBeVisible();
        // Return to List mode for the shared tail (notesMode is still Timeline).
        await trigger.click();
        await page.getByRole('button', {name: 'List', exact: true}).click();
    }

    await page.getByRole('tab', {name: 'Trash'}).click();
    await expect(page.getByText('Trash is empty.')).toBeVisible();

    await page.getByRole('tab', {name: 'All'}).click();
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible();
});

// §3.2 premise re-audit for map-list-first (archived): with no location
// notes, MapView DOM-orders the empty-state overlay before the map
// container and renders no map controls — the modelled defect is gone.
test('map empty-state precedes map controls when no location notes exist', async ({page}) => {
    await seed(page, {notes: taskNotes(), settings: defaultSettings(), hash: '#/notes'});

    const trigger = page.getByTestId('arrange-trigger');
    await trigger.click();
    await page.getByRole('button', {name: 'Map', exact: true}).click();

    const shortcuts = page.getByTestId('map-empty-shortcuts');
    await expect(shortcuts).toBeVisible();
    await expect(page.getByRole('button', {name: /Drop a pin/})).toHaveCount(0);

    const emptyFirst = await page.evaluate(() => {
        const shortcuts = document.querySelector('[data-testid="map-empty-shortcuts"]');
        const overlay = shortcuts?.parentElement ?? null;
        const container = overlay?.nextElementSibling ?? null;
        return Boolean(overlay && container
            && (overlay.compareDocumentPosition(container) & Node.DOCUMENT_POSITION_FOLLOWING));
    });
    expect(emptyFirst).toBe(true);
});
