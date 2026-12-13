import {test, expect} from '@playwright/test';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {RELAY_URL} from '../support/relay';
import {defaultSettings, property} from '../fixtures/workspace';
import type {Note} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('a second browser client publishes a semantic offer the first client discovers, forks, and titles', async ({page, browser}) => {
    const offerNote: Note = {
        id: 'two-client-offer',
        title: 'React developer available in Berlin',
        content: '<p>React developer available in Berlin. Two weeks of work, flexible hours. Budget 900 to 1200 USD.</p>',
        tags: ['work'],
        properties: [
            property('intent', ['offer']),
            property('skill', ['React']),
            property('role', ['React developer']),
            property('location', ['Berlin'], 'is near'),
            property('budget', ['900', '1200'], 'between'),
            property('price', ['900', '1200'], 'between'),
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: {type: 'user', identifier: 'two-browser-clients', timestamp: Date.now()},
        privacy: 'public',
        priority: 0.8,
    };

    // Client 1: empty workspace, network feed open (subscription live).
    const privkey1 = Buffer.from(generateSecretKey()).toString('hex');
    await seed(page, {
        notes: [],
        settings: defaultSettings({nostr: {privkey: privkey1, relays: [RELAY_URL]}}),
        hash: '#/network',
    });

    // Client 2: separate context + identity, publishes through the
    // shipped UI (properties-bearing note publishes as kind 35000).
    const second = await browser.newContext();
    const client2 = await second.newPage();
    await isolateNetwork(client2);
    const privkey2 = Buffer.from(generateSecretKey()).toString('hex');
    await seed(client2, {
        notes: [offerNote],
        settings: defaultSettings({nostr: {privkey: privkey2, relays: [RELAY_URL]}}),
    });
    await client2.getByRole('button', {name: /^React developer available in Berlin/}).first().click();
    await expect(client2.locator('#note-title-input')).toHaveValue(/^React developer available in Berlin$/);
    await client2.getByRole('button', {name: 'Publish', exact: true}).click();
    await expect(client2.getByRole('heading', {name: 'Review this share'})).toBeVisible({timeout: 15_000});
    await client2.getByRole('button', {name: /Share with the Nostr network/}).click();
    await expect(client2.getByText(/successful/i)).toBeVisible({timeout: 15_000});
    await second.close();

    // Client 1 discovers the semantic-kind event in its live feed,
    // forks it, and the fork title derives from the content (#80).
    const item = page.getByTestId('network-feed-item').filter({hasText: 'React developer available'}).first();
    await expect(item).toBeVisible({timeout: 20_000});
    await item.getByRole('button', {name: 'Save'}).click();
    await expect(page.getByText('Note forked successfully!')).toBeVisible({timeout: 15_000});
    await expect(page.locator('#note-title-input')).toHaveValue(/^Fork of React developer available in Berlin$/);
});
