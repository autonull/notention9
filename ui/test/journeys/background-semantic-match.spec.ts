import {test, expect} from '@playwright/test';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {RELAY_URL, event as relayEvent, identity, publish as publishToRelay} from '../support/relay';
import {defaultSettings, property} from '../fixtures/workspace';
import type {Note} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

// The background matcher (useBackgroundMatcher) subscribes to new
// relay events and toasts matches above 0.8. Shipped publishes of
// property-bearing notes are kind 35000 (#81); the matcher must
// subscribe to SEMANTIC_NOTE_KIND, not kind 1 only, and converted
// event notes must carry neutral priority 1 (#82) or
// MatchingService halves every cross-client score below the
// matcher's own 0.6 gate. Dev journeys enable the matcher via
// VITE_ENABLE_NETWORK=true (playwright webServer). The fixture
// pair mirrors the tour's typed request vs forked offer (0.875
// engine score at neutral priority, location missing).
test('background matcher surfaces a semantic-kind offer published after boot', async ({page}) => {
    const now = new Date().toISOString();
    const request: Note = {
        id: 'bg-request',
        title: 'Looking for a React developer in Berlin',
        content: '<p>Looking for a React developer in Berlin. Two weeks of work, flexible hours. Budget between 900 and 1200 USD, remote welcome.</p>',
        tags: ['work'],
        properties: [
            property('intent', ['request']),
            property('role', ['React developer'], 'contains'),
            property('service', ['React developer'], 'contains'),
            property('need', ['React developer'], 'contains'),
            property('skill', ['React developer'], 'contains'),
            property('location', ['Berlin']),
            property('budget', ['900', '1200'], 'between'),
            property('price', ['900', '1200'], 'between'),
        ],
        createdAt: now,
        updatedAt: now,
        source: {type: 'user', identifier: 'background-match', timestamp: Date.now()},
        privacy: 'public',
        priority: 1,
    };
    const privkey = Buffer.from(generateSecretKey()).toString('hex');
    await seed(page, {
        notes: [request],
        settings: defaultSettings({nostr: {privkey, relays: [RELAY_URL]}}),
    });
    await expect(page.getByText('Looking for a React developer in Berlin').first()).toBeVisible({timeout: 15_000});

    // Publish distinct semantic-kind offers until the matcher reacts
    // (the first attempt may race subscription setup; distinct ids
    // keep the matcher's seen-set from deduplicating retries).
    const toast = page.getByText(/New match found for "Looking for a React developer in Berlin"/);
    for (let attempt = 0; attempt < 6; attempt++) {
        if (await toast.isVisible()) break;
        await publishToRelay([relayEvent(identity(), {
            kind: 35000,
            created_at: Math.floor(Date.now() / 1000),
            tags: [
                ['t', 'work'],
                ['property', 'intent', 'is', 'offer'],
                ['property', 'skill', 'is', 'React'],
                ['property', 'role', 'is', 'React developer'],
                ['property', 'location', 'is near', 'Berlin'],
                ['property', 'budget', 'between', '900'],
                ['property', 'budget', 'between', '1200'],
                ['property', 'price', 'between', '900'],
                ['property', 'price', 'between', '1200'],
            ],
            content: `React developer available in Berlin (attempt ${attempt})\n\nReact developer available in Berlin. Two weeks of work, flexible hours. Budget 900 to 1200 USD.`,
        })]);
        await page.waitForTimeout(2000);
    }
    await expect(toast).toBeVisible({timeout: 5000});
});
