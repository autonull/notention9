import {test, expect} from '@playwright/test';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {event, identity, publish, RELAY_URL} from '../support/relay';
import {defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

test('discover and save a public note at mobile width', async ({page}) => {
    const privkey = Buffer.from(generateSecretKey()).toString('hex');
    await seed(page, {
        notes: [],
        settings: defaultSettings({nostr: {privkey, relays: [RELAY_URL]}}),
        hash: '#/network',
    });

    await publish([event(identity(), {
        kind: 1,
        created_at: Math.floor(Date.now() / 1000),
        tags: [['t', 'garden'], ['property', 'intent', 'is', 'offer']],
        content: 'Garden tools available at mobile width.',
    })]);

    const item = page.getByTestId('network-feed-item').first();
    await expect(item).toBeVisible({timeout: 20_000});
    await item.getByRole('button', {name: 'Save'}).click();

    await expect(page.getByText('Note forked successfully!')).toBeVisible();
    await expect(page.locator('#note-title-input')).toHaveValue(/^Fork of Garden tools available at mobile width\.$/);
});
