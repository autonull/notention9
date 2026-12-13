import {test, expect} from '@playwright/test';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {event, identity, publish, RELAY_URL} from '../support/relay';
import {defaultSettings} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('discover a public note in the network feed and save a fork locally', async ({page}) => {
    const privkey = Buffer.from(generateSecretKey()).toString('hex');
    await seed(page, {
        notes: [],
        settings: defaultSettings({nostr: {privkey, relays: [RELAY_URL]}}),
        hash: '#/network',
    });

    // A public note from another author lands on the relay after seeding
    // (seed clears the relay first); the open feed subscription receives it.
    await publish([event(identity(), {
        kind: 1,
        created_at: Math.floor(Date.now() / 1000),
        tags: [['t', 'garden'], ['property', 'intent', 'is', 'offer']],
        content: 'Garden tools available — ladders, pruners and a wheelbarrow to borrow.',
    })]);

    const item = page.getByTestId('network-feed-item').first();
    await expect(item).toBeVisible({timeout: 20_000});
    await expect(item).toContainText('Garden tools available');

    await item.getByRole('button', {name: 'Save'}).click();

    await expect(page.getByText('Note forked successfully!')).toBeVisible();
    await expect(page.locator('#note-title-input')).toHaveValue(/^Fork of Garden tools available/);
    await expect(page.locator('.ProseMirror').first()).toContainText('Garden tools available');
});
