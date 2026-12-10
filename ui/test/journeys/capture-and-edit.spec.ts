import {test, expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings} from '../fixtures/workspace';

const AI_HOSTS = /generativelanguage\.googleapis\.com|huggingface\.co|mlc\.ai|openai\.com|anthropic\.com/;

// Variant evidence (TODO46 §3.3 Capture): matrix passes
// NOTENTION_UISG_VARIANT_SURFACE_DESCRIBEITCOMPOSER; seed converts it to
// the hash param the shipped composer resolves.
const composerVariant = process.env.NOTENTION_UISG_VARIANT_SURFACE_DESCRIBEITCOMPOSER;

const trackAiRequests = (page: Page): string[] => {
    const requests: string[] = [];
    page.on('request', request => {
        if (AI_HOSTS.test(request.url())) requests.push(request.url());
    });
    return requests;
};

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('describe it proposes details that only reach the note when accepted', async ({page}) => {
    const aiRequests = trackAiRequests(page);
    await seed(page, {notes: [], settings: defaultSettings()});

    // Empty workspace: the empty-state CTA creates the first note (the
    // sidebar New note button the spec originally clicked no longer
    // opens an editor from this state).
    const createFirst = page.getByRole('button', {name: 'Create your first note'});
    if (await createFirst.isVisible()) await createFirst.click();
    else await page.getByRole('button', {name: 'New note'}).first().click();
    await page.locator('#note-title-input').fill('Looking for a React developer');
    await expect(page.locator('[contenteditable="true"]')).toBeVisible();

    await page.getByTestId('describe-it').click();
    const composer = page.getByRole('dialog');

    // The run must prove the requested variant rendered, not merely that
    // the journey passes under whatever default is active.
    if (composerVariant) {
        await expect(composer.locator(`[data-uisg-variant="${composerVariant}"]`)).toBeVisible();
    }
    if (composerVariant === 'contextual-hint') {
        await expect(composer.getByTestId('describe-it-contextual-hint')).toBeVisible();
    }
    if (composerVariant === 'static-hint') {
        await expect(composer.getByTestId('describe-it-contextual-hint')).toHaveCount(0);
        await expect(composer.getByText('No suggestions yet. Describe the note and ask for details.')).toBeVisible();
    }

    await composer.getByTestId('describe-it-input').fill('Looking for a React developer, budget under 900 USD');
    await composer.getByTestId('describe-it-suggest').click();

    const suggestions = composer.getByTestId('describe-it-suggestion');
    await expect(suggestions.first()).toBeVisible();

    await suggestions.first().getByTestId('describe-it-accept').click();
    await composer.getByTestId('describe-it-apply').click();
    await expect(composer).toBeHidden();

    await expect(page.locator('.ProseMirror .node-property').first()).toBeVisible();

    const editorText = await page.locator('.ProseMirror').innerText();
    expect(editorText).not.toContain('[');
    expect(editorText).not.toContain(']');

    expect(aiRequests).toEqual([]);
});
