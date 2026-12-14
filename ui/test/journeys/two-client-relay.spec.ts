import {test, expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {seed} from '../support/seed';
import {openContextRail, openRailSection} from '../support/selectors';
import {settleFrame} from '../support/settle';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings} from '../fixtures/workspace';

const addDetail = async (page: Page, key: string, value: string) => {
    await page.getByTestId('page-add-detail').click();
    const dialog = page.getByRole('dialog', {name: 'Add detail'});
    await expect(dialog).toBeVisible();
    await dialog.getByTestId('property-key-input').fill(key);
    await settleFrame(page);

    const valueInput = dialog.getByTestId('property-value-input');
    await expect(valueInput).toBeVisible();
    if (await valueInput.evaluate(element => element.tagName === 'SELECT')) {
        await valueInput.selectOption({label: value});
    } else {
        await valueInput.fill(value);
    }

    await dialog.getByTestId('property-submit').click();
    await expect(dialog).toBeHidden();
};

const createNote = async (page: Page, title: string) => {
    await page.evaluate(() => {
        window.location.hash = '#/notes';
        window.dispatchEvent(new PopStateEvent('popstate'));
    });
    // First run (zero notes): the Header hides New note; the shipped
    // entry is the empty-state primary CTA (#44 probe).
    const cta = page.getByTestId('empty-state-primary-cta');
    if (await cta.waitFor({state: 'visible', timeout: 3_000}).then(() => true).catch(() => false)) {
        await cta.click();
    } else {
        await page.getByRole('button', {name: 'New note'}).first().click();
    }
    const titleInput = page.locator('#note-title-input');
    await expect(titleInput).toBeVisible();
    await titleInput.fill(title);
};

const saveNote = async (page: Page) => {
    await page.keyboard.press('Control+s');
    await expect(page.getByText('Saved', {exact: true})).toBeVisible();
};

test.describe('Local matching journey (two-note matching)', () => {
    test.beforeEach(async ({page}) => {
        await isolateNetwork(page);
    });

    test('a request and an offer composed through the popup match each other', async ({page}) => {
        await seed(page, {notes: [], settings: defaultSettings()});

        await createNote(page, 'Looking for a React developer');
        await addDetail(page, 'intent', 'request');
        await addDetail(page, 'skill', 'React');
        await addDetail(page, 'rate', '800');
        await addDetail(page, 'stack', 'TypeScript');
        await addDetail(page, 'timezone', 'UTC');
        await addDetail(page, 'language', 'English');
        await saveNote(page);

        await createNote(page, 'React developer available');
        await addDetail(page, 'skill', 'React');
        await addDetail(page, 'rate', '1200');
        await addDetail(page, 'stack', 'TypeScript');
        await addDetail(page, 'timezone', 'UTC');
        await addDetail(page, 'language', 'English');

        await saveNote(page);
        await page.evaluate(() => {
            window.location.hash = '#/notes';
            window.dispatchEvent(new PopStateEvent('popstate'));
        });

        await page.getByTestId('note-history-rail').getByRole('button', {name: /Looking for a React developer/}).click();
        const rail = page.getByRole('complementary', {name: 'Note context'});
        await openContextRail(page);
        await openRailSection(page, 'matches');
        // Pre-receipt the rail renders the generated MatchCard, not the
        // hand-built MatchItem (that renders once a receipt chain exists).
        const match = page.getByTestId('note-matches').getByTestId('match-card').first();
        await expect(match).toBeVisible({timeout: 20_000});
        await expect(match).toContainText('React developer available');
    });

    test('match item lists satisfied and missing constraints', async ({page}) => {
        await seed(page, {notes: [], settings: defaultSettings()});

        await createNote(page, 'Looking for a React developer');
        await addDetail(page, 'intent', 'request');
        await addDetail(page, 'skill', 'React');
        await addDetail(page, 'rate', '800');
        await addDetail(page, 'stack', 'TypeScript');
        await addDetail(page, 'timezone', 'UTC');
        await addDetail(page, 'language', 'English');
        await saveNote(page);

        await createNote(page, 'React developer available');
        await addDetail(page, 'skill', 'React');
        await addDetail(page, 'rate', '500'); // 500 vs request 800 under `is`: no-match (missing)
        await addDetail(page, 'stack', 'TypeScript');
        await addDetail(page, 'timezone', 'UTC');
        await addDetail(page, 'language', 'English');

        await saveNote(page);
        await page.evaluate(() => {
            window.location.hash = '#/notes';
            window.dispatchEvent(new PopStateEvent('popstate'));
        });

        await page.getByTestId('note-history-rail').getByRole('button', {name: /Looking for a React developer/}).click();
        const rail = page.getByRole('complementary', {name: 'Note context'});
        await openContextRail(page);
        await openRailSection(page, 'matches');
        const match = page.getByTestId('note-matches').getByTestId('match-card').first();
        await expect(match).toBeVisible({timeout: 20_000});
        await expect(match).toContainText('React developer available');
        // Quiet row (TODO50 §2.3 slice 2): missing constraints sit behind
        // the explanation disclosure — intent (absent on the offer) and
        // rate (800 vs 500 under `is` evaluates to no-match).
        await match.getByTestId('match-card-explanation-toggle').click();
        const details = match.getByTestId('match-card-explanation-details');
        await expect(details).toContainText('MISSING');
        await expect(details).toContainText('rate');
        await expect(details).toContainText('intent');
    });
});