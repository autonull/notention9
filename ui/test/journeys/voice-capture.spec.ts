import {test, expect, type Page} from '@playwright/test';
import {seed} from '../support/seed';
import {defaultSettings, noteWithDetails} from '../fixtures/workspace';

// TODO50 §2.0 slice 3: voice capture into the first-note capture
// field and the editor where the browser supports speech
// recognition; the control is absent where unsupported.

const noDictation = (page: Page) => page.addInitScript(() => {
    const dictationWindow = window as unknown as Record<string, unknown>;
    delete dictationWindow.SpeechRecognition;
    delete dictationWindow.webkitSpeechRecognition;
});

const fakeDictation = (page: Page, phrase: string) => page.addInitScript((text) => {
    class FakeRecognition {
        lang = '';
        continuous = false;
        interimResults = false;
        onresult: ((event: {resultIndex: number; results: Array<{isFinal: boolean; 0: {transcript: string}}>}) => void) | null = null;
        onerror: ((event: {error: string}) => void) | null = null;
        onend: (() => void) | null = null;
        start() {
            this.onresult?.({resultIndex: 0, results: [{isFinal: true, 0: {transcript: text}}]});
        }
        stop() {
            this.onend?.();
        }
        abort() {}
    }
    const dictationWindow = window as unknown as Record<string, unknown>;
    dictationWindow.SpeechRecognition = FakeRecognition;
    dictationWindow.webkitSpeechRecognition = FakeRecognition;
}, phrase);

test('voice capture: control is absent where speech recognition is unsupported', async ({page}) => {
    await noDictation(page);
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/notes'});

    await expect(page.getByTestId('first-note-capture')).toBeVisible();
    await expect(page.getByTestId('dictation-toggle')).toHaveCount(0);
});

test('voice capture: dictation fills the first-note capture field', async ({page}) => {
    await fakeDictation(page, 'Buy oat milk');
    await seed(page, {notes: [], settings: defaultSettings(), hash: '#/notes'});

    const capture = page.getByTestId('first-note-capture');
    await expect(capture).toBeVisible();
    const toggle = page.getByTestId('dictation-toggle');
    await expect(toggle).toBeVisible();

    await toggle.click();
    await expect(capture).toHaveValue('Buy oat milk');

    await capture.press('Enter');
    await expect(page.locator('#note-title-input')).toHaveValue('Buy oat milk', {timeout: 15000});
});

test('voice capture: dictation inserts into the open editor', async ({page}) => {
    await fakeDictation(page, 'remember the soup');
    await seed(page, {notes: [noteWithDetails()], settings: defaultSettings(), hash: '#/notes/scene-editor-note'});

    await expect(page.locator('.ProseMirror p').filter({hasText: 'Keep it simple and local.'})).toBeVisible();
    const toggle = page.getByTestId('editor-dictation-toggle');
    await expect(toggle).toBeVisible();

    await page.locator('.ProseMirror p').filter({hasText: 'Keep it simple and local.'}).click();
    await toggle.click();

    await expect(page.locator('.ProseMirror')).toContainText('remember the soup', {timeout: 15000});
});
