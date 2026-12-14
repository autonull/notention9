import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {openSidebarView} from '../support/selectors';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, property} from '../fixtures/workspace';
import type {Note} from '../../../core/src/index';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

const arrangeNote = (id: string, title: string, updatedAt: string): Note => ({
    id,
    title,
    content: `<p>Body of ${id}.</p>`,
    tags: ['idea'],
    properties: [property('status', ['open'])],
    createdAt: updatedAt,
    updatedAt,
    source: {type: 'user' as const, identifier: 'journey', timestamp: Date.parse(updatedAt)},
    privacy: 'private' as const,
    priority: 1,
});

// flow.mobile-arrange-menu remodelled (TODO46 #29): shipped mobile
// arranging is the ArrangeMenu popover (layout/order/group), not
// swipe-to-reorder of a bottom sheet. The default order is Updated
// descending, so the newer note leads; choosing Title A-Z through
// the menu reorders the rail list alphabetically.
test('user arranges notes through the mobile arrange menu', async ({page}) => {
    const notes = [
        arrangeNote('journey-arrange-banana', 'Banana stand plan', '2026-12-02T09:00:00.000Z'),
        arrangeNote('journey-arrange-apple', 'Apple orchard plan', '2026-12-01T09:00:00.000Z'),
    ];
    await seed(page, {notes, settings: defaultSettings(), hash: '#/notes'});

    const rail = page.getByTestId('note-history-rail');
    await expect(rail).toBeVisible();
    const history = rail.getByRole('list', {name: 'Note history'});
    await expect(history.getByText('Banana stand plan')).toBeVisible();

    const before = await history.innerText();
    expect(before.indexOf('Banana stand plan')).toBeLessThan(before.indexOf('Apple orchard plan'));

    await openSidebarView(page);
    const trigger = page.getByTestId('arrange-trigger');
    await expect(trigger).toBeVisible();
    await expect(trigger).toContainText('List · Updated');
    await trigger.click();

    const dialog = page.getByTestId('arrange-dialog');
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', {name: 'Title A–Z'}).click();
    await expect(dialog).toBeHidden();

    await expect(trigger).toContainText('List · Title A–Z');
    const after = await history.innerText();
    expect(after.indexOf('Apple orchard plan')).toBeLessThan(after.indexOf('Banana stand plan'));
});
