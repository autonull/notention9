import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

// flow.help-system-completion: open → browse → select → advance
// through every step → topic completed → rate. The topic's guided
// action targets (`quick-capture-*`, `note-item-0`) exist in no
// shipped view, so those steps execute-fail on arrival and are
// skipped through the renderer's Skip path (TODO46 #30: failed
// steps previously disabled Continue — a dead end — and the
// displayed step index was desynced from the executor). Performing
// the guided actions themselves remains executor redesign (product
// work); this journey proves the topic can be completed honestly
// with skips recorded as abandonments, not fake successes.
test('user completes a help topic from start to finish', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});

    await expect(page.getByTestId('help-system')).toBeVisible();

    // Browse: topic sidebar lists topics by category.
    const topicButton = page.getByTestId('sidebar-topic-create-first-note');
    await expect(topicButton).toBeVisible();

    // Select: the step renderer mounts step 1 of the topic.
    await topicButton.click();
    await expect(page.getByText('Step 1 of 4')).toBeVisible();
    await expect(page.getByTestId('step-next')).toBeVisible();
    await expect(page.getByText(/1 in progress/i).first()).toBeVisible();

    // Advance through all four steps: action steps 1-3 fail their
    // absent targets and skip; validation step 4 fails its absent
    // list item and skips via the validation Skip button.
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 2 of 4', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 3 of 4', {exact: true})).toBeVisible();
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Step 4 of 4', {exact: true})).toBeVisible();
    await page.getByTestId('step-skip').click();

    await expect(page.getByText('Topic Completed!')).toBeVisible();

    // Rate: the topic card stars record the rating (selected star
    // takes the accent class; HelpFeedback's radiogroup is unwired
    // in the wrapper, which passes it no topic).
    await page.getByTestId('rating-star-5').click();
    await expect(page.getByText('Your rating:')).toBeVisible();
});
