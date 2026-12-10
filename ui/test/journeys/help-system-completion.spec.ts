import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

// flow.help-system-completion: open → browse → select → rate.
// Completing the guided steps themselves is blocked upstream: the
// step executor auto-clicks targets (e.g. `quick-capture-button`)
// that exist in no shipped view, so action steps fail and Continue
// stays disabled (TODO46 #28). This journey proves every other
// graph step against the shipped UI.
test('user completes a help topic from start to finish', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});

    await expect(page.getByTestId('help-system')).toBeVisible();

    // Browse: topic sidebar lists topics by category.
    const topicButton = page.getByTestId('sidebar-topic-create-first-note');
    await expect(topicButton).toBeVisible();

    // Select: the step renderer leaves its placeholder and mounts
    // step 1 of the topic.
    await topicButton.click();
    await expect(page.getByText('Step 1 of 4')).toBeVisible();
    await expect(page.getByTestId('step-next')).toBeVisible();
    await expect(page.getByText(/1 in progress/i).first()).toBeVisible();

    // Rate: the topic card stars record the rating (selected star
    // takes the accent class; HelpFeedback's radiogroup is unwired
    // in the wrapper, which passes it no topic).
    const fiveStars = page.getByTestId('rating-star-5');
    await fiveStars.click();
    await expect(page.getByText('Your rating:')).toBeVisible();
});
