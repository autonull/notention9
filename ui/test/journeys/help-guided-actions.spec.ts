import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

// Guided topic actions performed in shipped UI (TODO46 #34): help
// mounts as an overlay over the notes view (#33), so executor steps
// click/fill real controls. Each test advances a topic and asserts the
// shipped effect of every action step — completion alone proves
// nothing (the renderer advances past failed steps), so assertions
// target the note editor, composer, modal, and palette states.

test('describe-it-basics: opens a note, fills the composer, suggests and accepts a detail', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-ai-features').click();
    await page.getByTestId('sidebar-topic-describe-it-basics').click();
    await expect(page.getByText('Step 1 of 7', {exact: true})).toBeVisible();
    // step-0 opened the first history note in the shipped editor.
    await expect(page.getByTestId('note-title-input')).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 2 of 7', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 3 of 7', {exact: true})).toBeVisible();
    // step-2 clicked the editor's Describe it button: composer is open.
    await expect(page.getByTestId('describe-it-input')).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 4 of 7', {exact: true})).toBeVisible();
    await expect(page.getByTestId('describe-it-input')).toHaveValue('Looking for a React developer, budget under 900 USD');

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 5 of 7', {exact: true})).toBeVisible();
    await expect(page.getByTestId('describe-it-suggestion').first()).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 6 of 7', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 7 of 7', {exact: true})).toBeVisible();
    // step-6 accepted the first suggestion: Apply is now enabled.
    await expect(page.getByTestId('describe-it-apply')).toBeEnabled();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Topic Completed!')).toBeVisible();
});

test('edit-note-properties: adds a mood detail through the shipped modal', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-topic-edit-note-properties').click();
    await expect(page.getByText('Step 1 of 7', {exact: true})).toBeVisible();
    await expect(page.getByTestId('note-title-input')).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 2 of 7', {exact: true})).toBeVisible();
    await expect(page.getByTestId('property-key-input')).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 3 of 7', {exact: true})).toBeVisible();
    await expect(page.getByTestId('property-key-input')).toHaveValue('mood');

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 4 of 7', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 5 of 7', {exact: true})).toBeVisible();
    // Key+value accepted: the modal's submit is enabled.
    await expect(page.getByTestId('property-submit')).toBeEnabled();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 6 of 7', {exact: true})).toBeVisible();
    await expect(page.getByTestId('property-key-input')).toBeHidden();
    await expect(page.locator('[aria-label^="Edit detail mood"]')).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 7 of 7', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Topic Completed!')).toBeVisible();
});

test('search-basics: opens the palette and fills both queries', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-topic-search-basics').click();
    await expect(page.getByText('Step 1 of 6', {exact: true})).toBeVisible();
    await expect(page.getByTestId('command-palette-input')).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 2 of 6', {exact: true})).toBeVisible();
    await expect(page.getByTestId('command-palette-input')).toHaveValue('project alpha');

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 3 of 6', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 4 of 6', {exact: true})).toBeVisible();
    await expect(page.getByTestId('command-palette-input')).toHaveValue('tag:#project-alpha property:status=active');

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 5 of 6', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 6 of 6', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Topic Completed!')).toBeVisible();
});

test('property-types-reference: final step opens the command palette', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-reference').click();
    await page.getByTestId('sidebar-topic-property-types-reference').click();
    await expect(page.getByText('Step 1 of 6', {exact: true})).toBeVisible();

    for (const step of ['Step 2 of 6', 'Step 3 of 6', 'Step 4 of 6', 'Step 5 of 6', 'Step 6 of 6']) {
        await page.getByTestId('step-next').click();
        await expect(page.getByText(step, {exact: true})).toBeVisible();
    }
    await expect(page.getByTestId('command-palette-input')).toBeVisible();

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Topic Completed!')).toBeVisible();
});
