import {test, expect} from '@playwright/test';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {RELAY_URL} from '../support/relay';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

// TODO49 #68: a plain-English typed need (nothing structured seeded for
// the request) must extract deterministic properties in the shipped
// editor and surface the seeded React offer in Matches. Shipped-UI
// proof behind the #63 observation and the #64/#67 fixes; the seeded
// request note is deliberately absent so the typed note is the request.
test('typed plain-English need finds the React offer and responds', async ({page}) => {
    const offers = demoNotes().filter(note => note.id === 'demo-offer-react');
    await seed(page, {
        notes: offers,
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
    });

    const createFirst = page.getByRole('button', {name: 'Create your first note'});
    if (await createFirst.isVisible()) await createFirst.click();
    else await page.getByRole('button', {name: 'New note'}).first().click();
    await page.locator('#note-title-input').fill('Looking for a React developer');
    const body = page.locator('[contenteditable="true"]').first();
    await expect(body).toBeVisible();
    await body.click();
    await page.keyboard.type('Looking for a React developer in Berlin. Two weeks of work, flexible hours. Budget between 900 and 1200 USD, remote welcome.');
    await expect(page.locator('.ProseMirror')).toContainText('Budget between 900 and 1200 USD');

    const rail = page.getByRole('complementary', {name: 'Note context'});
    if (!(await rail.isVisible())) await page.getByRole('button', {name: /Context/}).click();
    await expect(rail).toBeVisible();
    await rail.getByRole('tab', {name: 'Matches'}).click();
    await expect(page.getByTestId('note-matches')).toBeVisible();

    const card = page.getByTestId('match-card').filter({hasText: 'React developer available'});
    await expect(card).toBeVisible({timeout: 15_000});
    await card.getByRole('button', {name: /Respond/}).click();

    await expect(page.getByTestId('note-status')).toContainText('matched');
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
});
