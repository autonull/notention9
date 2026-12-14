import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {openSidebarView} from '../support/selectors';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

test('organize notes across modes and sections at mobile width', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/notes'});

    // Board variants resolve to board mode on load (variant evidence);
    // on mobile the rail — and its arrange trigger — is hidden in
    // modeSurface, so return to the list first via the back button.
    const notesVariant = process.env.NOTENTION_UISG_VARIANT_SURFACE_NOTESVIEW;
    if (notesVariant === 'board-fit-columns' || notesVariant === 'board-scroll') {
        await page.getByRole('button', {name: 'Notes', exact: true}).click();
    } else {
        // U9/M1: with no URL params, the mobile context default activates
        // board-fit-columns in the shipped UI path (Board via arrange dialog).
        await openSidebarView(page);
        const trigger = page.getByTestId('arrange-trigger');
        await expect(trigger).toBeVisible();
        await trigger.click();
        await page.getByRole('button', {name: 'Board', exact: true}).click();
        await expect(page.locator('[data-board-fit="true"]')).toBeVisible();
        await expect(page.locator('[data-uisg-board-variant="board-fit-columns"]')).toBeVisible();
        if (notesVariant === 'sidebar-tabs') {
            // ADR 021: section tab bar replaces the rail in canvas modes.
            await expect(page.getByTestId('notesview-tabs-bar')).toBeVisible();
            await expect(page.getByTestId('note-history-rail')).toHaveCount(0);
        }
        await page.getByRole('button', {name: 'Notes', exact: true}).click();
    }

    await openSidebarView(page);
    const trigger = page.getByTestId('arrange-trigger');
    await expect(trigger).toBeVisible();
    await trigger.click();
    await expect(page.getByTestId('arrange-dialog')).toBeVisible();
    await page.getByRole('button', {name: 'Timeline', exact: true}).click();
    await expect(trigger).toContainText('Timeline');

    // Timeline is full-screen on mobile; return to the list for sections.
    await page.getByRole('button', {name: 'Notes', exact: true}).click();
    await openSidebarView(page);
    await expect(page.getByRole('tab', {name: /Trash/})).toBeVisible();

    await page.getByRole('tab', {name: /Trash/}).click();
    await expect(page.getByText('Trash is empty.')).toBeVisible();

    await page.getByRole('tab', {name: /All/}).click();
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible();
});
