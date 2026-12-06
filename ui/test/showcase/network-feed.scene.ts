import {test} from '@playwright/test';
import {seed} from '../support/seed';
import {snap} from '../support/capture';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';
import {clearRelay, event, identity, publish, RELAY_URL} from '../support/relay';

// Prevent seed from clearing the relay - events are published in beforeAll
process.env.SCREENSHOT_ISOLATION = '1';

const now = Math.floor(Date.now() / 1000);

const john = identity();
const jonas = identity();
const viewer = identity();

const feedEvents = () => [
    event(john, {
        kind: 0,
        created_at: now - 7200,
        tags: [],
        content: JSON.stringify({name: 'John', about: 'Neighbourhood gardener', picture: ''}),
    }),
    event(jonas, {
        kind: 0,
        created_at: now - 7200,
        tags: [],
        content: JSON.stringify({name: 'Jonas', about: 'Runs the community hall', picture: ''}),
    }),
    event(john, {
        kind: 35000,
        created_at: now - 900,
        tags: [
            ['d', 'feed-john-garden'],
            ['t', 'offer'],
            ['t', 'neighbourhood'],
            ['property', 'intent', 'is', 'offer'],
            ['property', 'skill', 'is', 'Gardening'],
            ['property', 'rate', 'is', '25'],
        ],
        content: 'Garden help on Saturdays. Tools included, happy to take on small projects around the neighbourhood.',
    }),
    event(jonas, {
        kind: 35000,
        created_at: now - 2400,
        tags: [
            ['d', 'feed-jonas-hall'],
            ['t', 'event'],
            ['t', 'community'],
            ['property', 'type', 'is', 'event'],
            ['property', 'start', 'is', '2026-10-24T18:00'],
            ['property', 'location', 'is', 'Community Hall, Berlin'],
        ],
        content: 'Monthly meetup at the community hall. Bring something you are working on and meet your neighbours.',
    }),
    event(john, {
        kind: 1,
        created_at: now - 5400,
        tags: [['t', 'request'], ['t', 'tools']],
        content: 'Borrowing a stepladder this weekend. Can pick it up and return the same day.',
    }),
];

test.beforeAll(async () => {
    await clearRelay();
    await publish(feedEvents());
});

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('network feed', async ({page}) => {
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(viewer.secret).toString('hex'), relays: [RELAY_URL]}}),
        hash: '#/notes?explore=1',
    });
    await page.getByTestId('network-feed-item').first().waitFor({timeout: 20_000});
    await snap(page, {
        area: 'network',
        state: 'feed',
        description: 'Public feed with signed notes from a local relay, including structured details.',
    });
});

test('network no identity', async ({page}) => {
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: null, relays: [RELAY_URL]}}),
        hash: '#/notes?explore=1'
    });
    // Wait for command palette to open in explore mode
    const palette = page.getByRole('dialog', {name: 'Search'});
    await palette.waitFor({timeout: 15_000});
    await page.getByText('Read-only public feed').waitFor();
    await page.getByRole('heading', {name: /Public Feed/}).waitFor();
    await page.getByTestId('network-feed-item').first().waitFor({timeout: 20_000});
    await snap(page, {
        area: 'network',
        state: 'connect-identity',
        description: 'Network view before an identity exists, prompting setup.',
    });
});

test('settings networks', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/settings/network'});
    await page.locator('#settings-panel-network').waitFor({timeout: 10_000});
    await snap(page, {
        area: 'settings',
        state: 'networks',
        description: 'Provider status and relay management.',
    });
});
