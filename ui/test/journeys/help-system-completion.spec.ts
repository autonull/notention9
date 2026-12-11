import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

// flow.help-system-completion: open → browse → select → guided steps
// perform in the shipped notes view (help mounts as an overlay over
// NotesView, TODO46 #33) → topic completed → rate. No step is skipped:
// step 1 clicks the header New note button, step 2 fills the note
// title (React-controlled, via the executor's native-setter fill),
// step 3 validates the created note at the top of the notes list.
test('user completes a help topic from start to finish', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});

    await expect(page.getByTestId('help-system')).toBeVisible();
    await expect(page.getByTestId('help-overlay')).toBeVisible();

    // Browse: topic sidebar lists topics by category.
    const topicButton = page.getByTestId('sidebar-topic-create-first-note');
    await expect(topicButton).toBeVisible();

    // Select: step 1 executes on arrival — its click creates a note in
    // the shipped notes view underneath the overlay.
    await topicButton.click();
    await expect(page.getByText('Step 1 of 3')).toBeVisible();
    await expect(page.getByTestId('step-next')).toBeVisible();
    await expect(page.getByText(/1 in progress/i).first()).toBeVisible();
    await expect(page.getByTestId('note-title-input')).toBeVisible();

    // Step 2 fills the title in the shipped editor.
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 2 of 3', {exact: true})).toBeVisible();
    await expect(page.getByTestId('note-title-input')).toHaveValue('My first note in Notention!');

    // Step 3 validates the created note as the selected notes-list item.
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 3 of 3', {exact: true})).toBeVisible();
    await expect(page.getByTestId('note-item-selected')).toBeVisible();
    await expect(page.getByTestId('note-item-selected')).toContainText('My first note in Notention!');

    await page.getByTestId('step-next').click();
    await expect(page.getByText('Topic Completed!')).toBeVisible();

    // Rate: the topic card stars record the rating (selected star
    // takes the accent class; HelpFeedback's radiogroup is unwired
    // in the wrapper, which passes it no topic).
    await page.getByTestId('rating-star-5').click();
    await expect(page.getByText('Your rating:')).toBeVisible();
});

// Variant selection (TODO47 §1.7 revival, #42): useSurfaceVariant resolves
// hash URL > env > graph default (generatedMatchCard, TODO46 §3.1) and the
// shipped HelpSystemWrapper renders a different configuration per
// selection. seed's variants option puts variant.<surface> params in the
// hash fragment. Each selection is its own test: a hash-only reseed in one
// page would not remount the wrapper.

test('help-system default variant shows search', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await expect(page.getByTestId('help-system')).toBeVisible();
    await expect(page.getByTestId('help-search-input')).toBeVisible();
});

test('help-system searchable variant renders search only', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help', variants: {'surface.help-system': 'searchable'}});
    await expect(page.getByTestId('help-system')).toBeVisible();
    await expect(page.getByTestId('help-system')).toHaveAttribute('data-help-variant', 'searchable');
    await expect(page.getByTestId('help-search-input')).toBeVisible();
});

test('help-system interactive variant hides search', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help', variants: {'surface.help-system': 'interactive'}});
    await expect(page.getByTestId('help-system')).toBeVisible();
    await expect(page.getByTestId('help-system')).toHaveAttribute('data-help-variant', 'interactive');
    await expect(page.getByTestId('help-search-input')).toHaveCount(0);
});

// Describe-it composer variant (#42): contextual-hint (graph default,
// promoted) renders ontology hint chips; static-hint (experimental)
// renders the static empty-state hint instead. Both walk the shipped
// describe-it-basics tour to where the composer opens (step 3 arrival).

const openComposer = async (page: import('@playwright/test').Page, variants?: Record<string, string>) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help', ...(variants ? {variants} : {})});
    await page.getByTestId('sidebar-category-ai-features').click();
    await page.getByTestId('sidebar-topic-describe-it-basics').click();
    await expect(page.getByText(/^Step 1 of \d+$/)).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText(/^Step 2 of \d+$/)).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText(/^Step 3 of \d+$/)).toBeVisible();
    await expect(page.getByTestId('describe-it-input')).toBeVisible();
};

test('describe-it composer default variant shows contextual hints', async ({page}) => {
    await openComposer(page);
    await expect(page.locator('[data-uisg-variant="contextual-hint"]')).toBeVisible();
    await expect(page.getByTestId('describe-it-contextual-hint')).toBeVisible();
});

test('describe-it composer static-hint variant hides contextual hints', async ({page}) => {
    await openComposer(page, {'surface.describeitcomposer': 'static-hint'});
    await expect(page.locator('[data-uisg-variant="static-hint"]')).toBeVisible();
    await expect(page.getByTestId('describe-it-contextual-hint')).toHaveCount(0);
    await expect(page.locator('[data-uisg-variant="static-hint"]').getByText('No suggestions yet. Describe the note and ask for details.')).toBeVisible();
});
