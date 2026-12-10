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
