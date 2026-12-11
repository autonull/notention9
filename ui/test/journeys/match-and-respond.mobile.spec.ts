import {test, expect} from '@playwright/test';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {RELAY_URL} from '../support/relay';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

const open = async (page: import('@playwright/test').Page, hash: string) => {
    await page.evaluate((value) => {
        window.location.hash = value;
        window.dispatchEvent(new PopStateEvent('popstate'));
    }, hash);
};

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

test('respond to a match from the mobile context sheet', async ({page}) => {
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react?tab=matches'
    });

    // On mobile, the context rail is a sheet opened via the Context button
    const rail = page.getByRole('complementary', {name: 'Note context'});
    if (!(await rail.isVisible())) {
        await page.getByRole('button', {name: /Context/}).click();
    }
    await expect(rail).toBeVisible();

    // Navigate to Matches tab in the sheet
    await rail.getByRole('tab', {name: 'Matches'}).click();
    await expect(page.getByTestId('note-matches')).toBeVisible();

    // Variant evidence: expanded-reason must render untruncated badges.
    if (process.env.NOTENTION_UISG_VARIANT_SURFACE_MATCH_CARD === 'expanded-reason') {
        await expect(page.locator('[data-uisg-variant="expanded-reason"]')).toBeVisible();
        await expect(page.locator('[data-uisg-expanded="true"]')).not.toHaveCount(0);
    }

    // Variant evidence: value-humanized formats detail values for reading
    // (§3.2). The rail renders the generated MatchCard, whose match lines
    // show the demo location prop: humanized drops the raw coordinate dump.
    if (process.env.NOTENTION_UISG_VARIANT_SURFACE_PROPERTYEDITOR === 'value-humanized') {
        const card = page.getByTestId('match-card').first();
        await expect(card).toHaveAttribute('data-uisg-value-variant', 'value-humanized');
        await expect(card).toContainText('52.52, 13.405');
        await expect(card).not.toContainText('52.52000');
    }

    // Click Respond on the first match
    await rail.getByRole('button', {name: /Respond/}).first().click();

    // Should navigate to the response note
    await expect(page.locator('#note-title-input')).toHaveValue('Looking for a React developer');
    await expect(page.getByTestId('note-status')).toContainText('matched');
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
    await expect(page.getByRole('button', {name: 'View response'})).toBeVisible();

    // Undo the response
    await page.getByRole('button', {name: 'Undo'}).click();
    await expect(page.getByTestId('note-status')).toContainText('open');
    await expect(page.getByTestId('note-timeline')).toContainText('withdraw');
});

test('accept and complete a response on mobile', async ({page}) => {
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react?tab=matches'
    });

    const rail = page.getByRole('complementary', {name: 'Note context'});
    if (!(await rail.isVisible())) {
        await page.getByRole('button', {name: /Context/}).click();
    }
    await rail.getByRole('tab', {name: 'Matches'}).click();
    await rail.getByRole('button', {name: /Respond/}).first().click();
    await expect(page.getByTestId('match-accept-button')).toBeVisible();
    await open(page, '#/notes/demo-request-react?tab=matches');

    // Accept the match
    await page.getByTestId('match-accept-button').click();
    await expect(page.getByTestId('note-status')).toContainText('committed');
    await expect(page.getByTestId('note-timeline')).toContainText('accept');
    await expect(page.getByTestId('match-delivery')).toBeVisible();

    // Complete the match
    await page.getByTestId('match-complete-button').click();
    await expect(page.getByTestId('note-status')).toContainText('done');
    await expect(page.getByTestId('note-timeline')).toContainText('complete');

    // Verify persistence after reload
    await page.reload();
    await expect(page.getByTestId('note-status')).toContainText('done');
    await expect(page.getByTestId('note-timeline')).toContainText('complete');
});

test('decline a response on mobile', async ({page}) => {
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react?tab=matches'
    });

    const rail = page.getByRole('complementary', {name: 'Note context'});
    if (!(await rail.isVisible())) {
        await page.getByRole('button', {name: /Context/}).click();
    }
    await rail.getByRole('tab', {name: 'Matches'}).click();
    await rail.getByRole('button', {name: /Respond/}).first().click();
    await expect(page.getByTestId('match-decline-button')).toBeVisible();
    await open(page, '#/notes/demo-request-react?tab=matches');

    await page.getByTestId('match-decline-button').click();
    await expect(page.getByTestId('note-status')).toContainText('cancelled');
    await expect(page.getByTestId('note-timeline')).toContainText('cancel');
});

test('view a response from the toast on mobile', async ({page}) => {
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react?tab=matches'
    });

    const rail = page.getByRole('complementary', {name: 'Note context'});
    if (!(await rail.isVisible())) {
        await page.getByRole('button', {name: /Context/}).click();
    }
    await rail.getByRole('tab', {name: 'Matches'}).click();
    await rail.getByRole('button', {name: /Respond/}).first().click();
    await page.getByRole('button', {name: 'View response'}).click();

    await expect(page.locator('#note-title-input')).toHaveValue(/^Re: /);
});

test('reply to a note from the mobile context sheet', async ({page}) => {
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react?tab=replies'
    });

    const rail = page.getByRole('complementary', {name: 'Note context'});
    if (!(await rail.isVisible())) {
        await page.getByRole('button', {name: /Context/}).click();
    }
    await expect(rail.getByTestId('note-replies')).toBeVisible();
    const input = rail.getByLabel('Write a reply');
    await input.fill('I can help this week.');
    await input.press('Enter');
    await expect(rail.getByText('I can help this week.')).toBeVisible();
});