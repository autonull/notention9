import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, property} from '../fixtures/workspace';
import type {Note} from '../../../core/src/index';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

const mapNote: Note = {
    id: 'journey-map-note',
    title: 'Berlin meetup point',
    content: '<p>Meet at the Berlin meetup point.</p>',
    tags: ['idea'],
    properties: [property('location', ['52.5200,13.4050'])],
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
    source: {type: 'user' as const, identifier: 'journey', timestamp: Date.parse('2026-12-01T09:00:00.000Z')},
    privacy: 'private' as const,
    priority: 1,
};

// flow.mobile-map remodelled (TODO46 #29): shipped MapView has no
// FAB or geolocation control; interaction is marker → popup →
// View Note, which opens the located note. The geo property uses
// the parseable "lat,lng" form useMapView reads.
test('user interacts with the map on mobile', async ({page}) => {
    await seed(page, {notes: [mapNote], settings: defaultSettings(), hash: '#/notes?mode=map'});

    await expect(page.locator('.leaflet-container')).toBeVisible();
    const marker = page.locator('.leaflet-marker-icon');
    await expect(marker).toHaveCount(1);
    await expect(page.getByRole('button', {name: 'Drop a pin to capture a location'})).toBeVisible();

    await marker.first().click();
    const popup = page.locator('.leaflet-popup-content');
    await expect(popup).toBeVisible();
    await expect(popup).toContainText('Berlin meetup point');

    await popup.getByText('View Note →').click();
    await expect(page.locator('#note-title-input')).toBeVisible();
    await expect(page.locator('#note-title-input')).toHaveValue('Berlin meetup point');
});
