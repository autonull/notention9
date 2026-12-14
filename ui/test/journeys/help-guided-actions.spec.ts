import {test, expect, type Page} from '@playwright/test';
import {seed} from '../support/seed';
import {openSidebarView} from '../support/selectors';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, demoNotes} from '../fixtures/workspace';
import {readFrictionJournal, waitForFrictionEvent} from '../support/journal';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

// Guided topic actions performed in shipped UI (TODO46 #34, #35): help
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

const advanceTo = async (page: Page, step: string) => {
    await page.getByTestId('step-next').click();
    await expect(page.getByText(step, {exact: true})).toBeVisible();
};

test('use-map: adds a location detail and sees its marker on the map', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    // Baseline: markers the demo workspace already renders (parseable
    // lat,lng locations only), so the tour must add exactly one more.
    const trigger = page.getByTestId('arrange-trigger');
    await openSidebarView(page);
    await trigger.click();
    await page.getByRole('button', {name: 'Map', exact: true}).click();
    await expect(page.locator('.leaflet-container')).toBeVisible();
    await expect.poll(() => page.locator('.leaflet-marker-icon').count()).toBeGreaterThan(0);
    const baselineMarkers = await page.locator('.leaflet-marker-icon').count();
    await trigger.click();
    await page.getByRole('button', {name: 'List', exact: true}).click();

    await page.getByTestId('sidebar-category-views').click();
    await page.getByTestId('sidebar-topic-use-map').click();
    await expect(page.getByText('Step 1 of 12', {exact: true})).toBeVisible();
    await expect(page.getByTestId('note-title-input')).toBeVisible();

    await advanceTo(page, 'Step 2 of 12');
    await expect(page.getByTestId('note-title-input')).toHaveValue('Map tour note');
    await advanceTo(page, 'Step 3 of 12');
    await expect(page.getByTestId('property-key-input')).toBeVisible();
    await advanceTo(page, 'Step 4 of 12');
    await expect(page.getByTestId('property-key-input')).toHaveValue('location');
    await advanceTo(page, 'Step 5 of 12');
    await advanceTo(page, 'Step 6 of 12');
    await expect(page.getByTestId('property-value-input')).toHaveValue('52.5200,13.4050');
    await expect(page.getByTestId('property-submit')).toBeEnabled();
    await advanceTo(page, 'Step 7 of 12');
    await expect(page.getByTestId('property-key-input')).toBeHidden();
    await expect(page.locator('[aria-label^="Edit detail location"]')).toBeVisible();
    await advanceTo(page, 'Step 8 of 12');
    await advanceTo(page, 'Step 9 of 12');
    await expect(page.getByTestId('note-title-input')).toBeHidden();
    await advanceTo(page, 'Step 10 of 12');
    await expect(page.getByTestId('arrange-dialog')).toBeVisible();
    await advanceTo(page, 'Step 11 of 12');
    await expect(page.locator('.leaflet-container')).toBeVisible();
    await expect(page.locator('.leaflet-marker-icon')).toHaveCount(baselineMarkers + 1);
    await advanceTo(page, 'Step 12 of 12');
    await expect(page.locator('.leaflet-marker-icon').first()).toBeVisible();
    await advanceTo(page, 'Topic Completed!');
});

test('use-timeline: adds a dueDate detail and sees its event on the timeline', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-views').click();
    await page.getByTestId('sidebar-topic-use-timeline').click();
    await expect(page.getByText('Step 1 of 11', {exact: true})).toBeVisible();
    const titleInput = page.getByTestId('note-title-input');
    await expect(titleInput).toBeVisible();
    const openedTitle = await titleInput.inputValue();
    expect(openedTitle).not.toBe('');

    await advanceTo(page, 'Step 2 of 11');
    await expect(page.getByTestId('property-key-input')).toBeVisible();
    await advanceTo(page, 'Step 3 of 11');
    await expect(page.getByTestId('property-key-input')).toHaveValue('dueDate');
    await advanceTo(page, 'Step 4 of 11');
    await advanceTo(page, 'Step 5 of 11');
    await expect(page.getByTestId('property-value-input')).toHaveValue('2028-01-15');
    await expect(page.getByTestId('property-submit')).toBeEnabled();
    await advanceTo(page, 'Step 6 of 11');
    await expect(page.getByTestId('property-key-input')).toBeHidden();
    await expect(page.locator('[aria-label^="Edit detail dueDate"]')).toBeVisible();
    await advanceTo(page, 'Step 7 of 11');
    await advanceTo(page, 'Step 8 of 11');
    await expect(page.getByTestId('note-title-input')).toBeHidden();
    await advanceTo(page, 'Step 9 of 11');
    await expect(page.getByTestId('arrange-dialog')).toBeVisible();
    await advanceTo(page, 'Step 10 of 11');
    await expect(page.locator('.rbc-event', {hasText: openedTitle}).first()).toBeVisible();
    await advanceTo(page, 'Step 11 of 11');
    await advanceTo(page, 'Topic Completed!');
});

test('semantic-matching: opens the context matches and describes a need', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-ai-features').click();
    await page.getByTestId('sidebar-topic-semantic-matching').click();
    await expect(page.getByText('Step 1 of 8', {exact: true})).toBeVisible();
    await expect(page.getByTestId('note-title-input')).toBeVisible();
    // Invocation-only rail (TODO50 #4): closed beside the open note; the
    // tour's tab-matches step reveals it via the executor (the help
    // overlay covers the toggle for real pointer clicks).
    await expect(page.getByTestId('note-context-pane')).toHaveCount(0);

    await advanceTo(page, 'Step 2 of 8');
    await advanceTo(page, 'Step 3 of 8');
    await expect(page.getByTestId('note-matches')).toBeVisible();
    await expect(page.getByTestId('match-card').first()).toBeVisible();
    await advanceTo(page, 'Step 4 of 8');
    await advanceTo(page, 'Step 5 of 8');
    await expect(page.getByTestId('describe-it-input')).toBeVisible();
    await advanceTo(page, 'Step 6 of 8');
    await expect(page.getByTestId('describe-it-input')).toHaveValue('Notes about project planning and task management');
    await advanceTo(page, 'Step 7 of 8');
    await expect(page.getByTestId('describe-it-suggestion').first()).toBeVisible();
    await advanceTo(page, 'Step 8 of 8');
    await advanceTo(page, 'Topic Completed!');
});

test('match-explanations: opens a match card explanation breakdown', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-ai-features').click();
    await page.getByTestId('sidebar-topic-match-explanations').click();
    await expect(page.getByText('Step 1 of 9', {exact: true})).toBeVisible();
    await expect(page.getByTestId('note-title-input')).toBeVisible();
    await expect(page.getByTestId('note-context-pane')).toHaveCount(0);

    const inStep = (text: string) => page.getByRole('region', {name: /Step \d+ of \d+/}).getByText(text, {exact: true});
    await advanceTo(page, 'Step 2 of 9');
    await expect(inStep('What Are Match Explanations?')).toBeVisible();
    await advanceTo(page, 'Step 3 of 9');
    await expect(inStep('Explanation Components')).toBeVisible();
    await advanceTo(page, 'Step 4 of 9');
    await expect(page.getByTestId('note-matches')).toBeVisible();
    await expect(page.getByTestId('match-card').first()).toBeVisible();
    await advanceTo(page, 'Step 5 of 9');
    await expect(page.getByTestId('match-card-explanation-details').first()).toBeVisible();
    await expect(page.getByTestId('match-card-explanation-details').first()).toContainText('How this match works');
    await advanceTo(page, 'Step 6 of 9');
    await expect(inStep('Semantic Similarity')).toBeVisible();
    await advanceTo(page, 'Step 7 of 9');
    await expect(inStep('Network Proximity')).toBeVisible();
    await advanceTo(page, 'Step 8 of 9');
    await expect(inStep('Skill Complementarity')).toBeVisible();
    await advanceTo(page, 'Step 9 of 9');
    await expect(page.getByTestId('match-card-explanation-details').first()).toBeVisible();
    await advanceTo(page, 'Topic Completed!');

    // Time-to-first-match anchors (#39): the seeded session expresses needs
    // on load, and opening the explanation must journal match_explained in
    // the same session — the pair `pnpm loop latency` measures.
    const explained = await waitForFrictionEvent(page, 'match_explained');
    const events = await readFrictionJournal(page);
    expect(events.some(e => e.kind === 'need_expressed' && e.sessionId === explained.sessionId)).toBe(true);

    // §1.6 instrument join (#50): the paired session also survives the
    // shipped DataTab export — the downloaded artifact carries both
    // anchors with timestamps (a computable sample), and the node CLI
    // accepts the real browser-export bytes in a dry import. Real-user
    // sessions are still what a baseline distribution needs; this
    // journey is instrument proof, not a baseline claim.
    await page.evaluate(() => {
        window.location.hash = '#/settings/data';
        window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page.getByRole('tabpanel', {name: 'Data Management'})).toBeVisible();
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', {name: 'Export Friction Journal (JSONL)'}).click();
    const download = await downloadPromise;
    const file = await download.path();
    expect(file).toBeTruthy();

    const fs = await import('fs/promises');
    const raw = await fs.readFile(file!, 'utf8');
    const exported = raw.trimEnd().split('\n').map(line => JSON.parse(line));
    const sessionNeeds = exported.filter(e => e.kind === 'need_expressed' && e.sessionId === explained.sessionId);
    const sessionExplanations = exported.filter(e => e.kind === 'match_explained' && e.sessionId === explained.sessionId);
    expect(sessionNeeds.length).toBeGreaterThan(0);
    expect(sessionExplanations.length).toBeGreaterThan(0);
    const expressedAt = Math.min(...sessionNeeds.map(e => Date.parse(e.timestamp)));
    const understoodAt = Math.min(...sessionExplanations.map(e => Date.parse(e.timestamp)));
    expect(Number.isFinite(expressedAt)).toBe(true);
    expect(understoodAt).toBeGreaterThanOrEqual(expressedAt);

    const {execFileSync} = await import('node:child_process');
    const {fileURLToPath} = await import('node:url');
    const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
    const out = execFileSync('pnpm', ['loop', 'import-journal', file!, '--dry'], {cwd: repoRoot, encoding: 'utf8', timeout: 180_000});
    expect(out).toContain('Malformed lines: 0');
    expect(out).toMatch(/Pending \(dry run\): [1-9]\d*/);
});

test('keyboard-shortcuts-reference: lists the shipped bindings', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-reference').click();
    await page.getByTestId('sidebar-topic-keyboard-shortcuts-reference').click();
    await expect(page.getByText('Step 1 of 6', {exact: true})).toBeVisible();
    const inStep = (text: string) => page.getByRole('region', {name: /Step \d+ of \d+/}).getByText(text, {exact: true});
    await expect(inStep('Ctrl+N: New note | Ctrl+K: Command palette | Ctrl+Shift+P: Property palette | Ctrl+Shift+/: Describe It | Ctrl+/: Search notes | ?: Shortcuts help')).toBeVisible();

    await advanceTo(page, 'Step 2 of 6');
    await expect(inStep('Alt+1: Notes | Alt+2 or Alt+,: Settings | Alt+ArrowUp/ArrowDown: Previous/next note | Alt+ArrowLeft: Back to notes list')).toBeVisible();
    await advanceTo(page, 'Step 3 of 6');
    await expect(inStep('Ctrl+S: Save note | Ctrl+Enter: Publish | Ctrl+Z: Undo | Ctrl+Shift+Z: Redo | Escape: Back or close | Ctrl+V: Capture copied text as a new note (outside text fields)')).toBeVisible();
    await advanceTo(page, 'Step 4 of 6');
    await expect(inStep('Ctrl+B or Ctrl+\\: Toggle sidebar | Ctrl+Alt+S: Skip to main content | Ctrl+Shift+F: Search notes')).toBeVisible();
    await advanceTo(page, 'Step 5 of 6');
    await expect(inStep('Press ? anywhere to open the shortcuts reference')).toBeVisible();
    await advanceTo(page, 'Step 6 of 6');
    await expect(inStep('Go to Settings → Shortcuts to customize or disable any shortcut')).toBeVisible();
    await advanceTo(page, 'Topic Completed!');
});

test('tags-and-filters: adds a tag chip and finds the note by searching the tag', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-topic-tags-and-filters').click();
    await expect(page.getByText('Step 1 of 12', {exact: true})).toBeVisible();

    await advanceTo(page, 'Step 2 of 12');
    await expect(page.getByTestId('note-title-input')).toBeVisible();
    await advanceTo(page, 'Step 3 of 12');
    await expect(page.getByTestId('note-title-input')).toHaveValue('Tag tour note');
    await advanceTo(page, 'Step 4 of 12');
    await expect(page.getByTestId('tag-input')).toBeVisible();
    await advanceTo(page, 'Step 5 of 12');
    await expect(page.getByTestId('tag-input')).toHaveValue('project-alpha');
    await advanceTo(page, 'Step 6 of 12');
    await advanceTo(page, 'Step 7 of 12');
    // Enter committed the tag: the chip renders under the title.
    await expect(page.getByTestId('tag-chip')).toBeVisible();
    await expect(page.getByTestId('tag-chip')).toContainText('project-alpha');
    await advanceTo(page, 'Step 8 of 12');
    await advanceTo(page, 'Step 9 of 12');
    // Back in the list the header (and its search button) is mounted again.
    await expect(page.getByTestId('note-title-input')).toBeHidden();
    await advanceTo(page, 'Step 10 of 12');
    await advanceTo(page, 'Step 11 of 12');
    await expect(page.getByTestId('command-palette-input')).toHaveValue('project-alpha');
    // Palette results include the just-tagged note (tag-text scoring).
    await expect(page.getByRole('option', {name: /Tag tour note/})).toBeVisible();
    await advanceTo(page, 'Step 12 of 12');
    await advanceTo(page, 'Topic Completed!');
});

test('templates: saves the open note as a named template and slash-inserts it', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-topic-templates').click();
    const expectStepN = async (n: number) =>
        expect(page.getByText(new RegExp(`^Step ${n} of \\d+$`))).toBeVisible();
    const advanceStepN = async (n: number) => {
        await page.getByTestId('step-next').click();
        await expectStepN(n);
    };
    await expectStepN(1);

    await advanceStepN(2);
    await expect(page.getByTestId('note-title-input')).toBeVisible();
    await advanceStepN(3);
    await expect(page.getByTestId('editor-save-template')).toBeVisible();
    await advanceStepN(4);
    await expect(page.getByTestId('template-name-input')).toBeVisible();
    await advanceStepN(5);
    await expect(page.getByTestId('template-name-input')).toHaveValue('Weekly Review');
    await advanceStepN(6);
    // Save committed through the shipped modal: toast confirms, modal closes.
    await expect(page.getByText('Saved as template: Weekly Review')).toBeVisible();
    await expect(page.getByTestId('template-name-input')).toBeHidden();

    // Baseline: the saved template is this note's content, so insertion must
    // duplicate a phrase that occurs once before the slash insert.
    const editor = page.locator('.ProseMirror').first();
    const beforeText = (await editor.textContent()) ?? '';
    const phrase = beforeText.trim().slice(0, 40);
    expect(phrase.length).toBeGreaterThan(0);
    const occurrences = (text: string) => text.split(phrase).length - 1;
    const beforeCount = occurrences(beforeText);
    expect(beforeCount).toBe(1);

    await advanceStepN(7);
    // Slash fill executed on arrival: menu open, template listed.
    await advanceStepN(8);
    await expect(page.locator('.tippy-box').getByText('Weekly Review')).toBeVisible();
    await advanceStepN(9);
    // Enter inserted the template: the saved phrase now occurs twice.
    await expect.poll(async () => occurrences((await editor.textContent()) ?? '')).toBe(beforeCount + 1);
    await advanceStepN(10);
    await page.getByTestId('step-next').click();
    await expect(page.getByText('Topic Completed!')).toBeVisible();
});

test('chat-basics: chat tab shows the identity prompt without a keypair', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-network').click();
    await page.getByTestId('sidebar-topic-chat-basics').click();
    const expectChatStep = async (n: number) =>
        expect(page.getByText(new RegExp(`^Step ${n} of \\d+$`))).toBeVisible();
    await expectChatStep(1);

    await page.getByTestId('step-next').click();
    await expectChatStep(2);
    await expect(page.getByTestId('note-title-input')).toBeVisible();
    await page.getByTestId('step-next').click();
    await expectChatStep(3);
    await expect(page.getByTestId('connect-identity-prompt')).toBeVisible();
    // Identified steps cannot run unseeded (failed validations offer Skip
    // instead of Continue); the tour still completes.
    for (let i = 0; i < 14; i++) {
        if (await page.getByText('Topic Completed!').isVisible().catch(() => false)) break;
        const next = page.getByTestId('step-next');
        const skip = page.getByTestId('step-skip');
        await (await next.isVisible().catch(() => false) ? next : skip).click();
        await page.waitForTimeout(150);
    }
    await expect(page.getByText('Topic Completed!')).toBeVisible();
});

// Seeded-identity spine shared by chat-basics/encrypted-chat (#38): the seed
// generates the keypair in-page, so the identified steps run for real —
// contact row from the npub fill, message text in the conversation after send.
const runSeededChatTopic = async (page: Page, topicTestId: string, identifiedStep: number) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), identity: true, hash: '#/help'});
    await page.getByTestId('sidebar-category-network').click();
    await page.getByTestId(topicTestId).click();
    const expectStep = async (n: number) =>
        expect(page.getByText(new RegExp(`^Step ${n} of \\d+$`))).toBeVisible();
    const advance = async (n: number) => {
        await page.getByTestId('step-next').click();
        await expectStep(n);
    };
    await expectStep(1);
    // Walk explanation/open steps up to the identified-chat validation.
    for (let n = 2; n <= identifiedStep; n++) await advance(n);
    await expect(page.getByTestId('connect-identity-prompt')).toBeHidden();
    await expect(page.locator('[aria-label="Add contact"]')).toBeVisible();

    await advance(identifiedStep + 1);
    await expect(page.locator('[aria-label="Contact npub"]')).toBeVisible();
    await advance(identifiedStep + 2);
    await expect(page.locator('[aria-label="Contact npub"]')).toHaveValue(/^npub1/);
    await advance(identifiedStep + 3);
    await expect(page.getByTestId('contact-row').last()).toContainText('npub1zxkug');
    await advance(identifiedStep + 4);
    await advance(identifiedStep + 5);
    await expect(page.locator('[aria-label="Message"]')).toBeVisible();
    await advance(identifiedStep + 6);
    await expect(page.locator('[aria-label="Message"]')).toHaveValue('Hello from the guided tour');
    await advance(identifiedStep + 7);
    await expect(page.getByTestId('note-chat')).toContainText('Hello from the guided tour');
    await advance(identifiedStep + 8);
    for (let i = 0; i < 4; i++) {
        if (await page.getByText('Topic Completed!').isVisible().catch(() => false)) break;
        await page.getByTestId('step-next').click();
    }
    await expect(page.getByText('Topic Completed!')).toBeVisible();
};

test('chat-basics: seeded identity adds a contact and sends a message', async ({page}) => {
    await runSeededChatTopic(page, 'sidebar-topic-chat-basics', 5);
});

test('encrypted-chat: seeded identity adds a contact and sends a message', async ({page}) => {
    await runSeededChatTopic(page, 'sidebar-topic-encrypted-chat', 6);
});

test('connect-network: generates an identity in the embedded settings view', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-network').click();
    await page.getByTestId('sidebar-topic-connect-network').click();
    await expect(page.getByText('Step 1 of 6', {exact: true})).toBeVisible();

    await advanceTo(page, 'Step 2 of 6');
    // Embedded settings underlay (#36): directory tab is in the document.
    await expect(page.getByTestId('setting-nostr')).toBeVisible();
    await advanceTo(page, 'Step 3 of 6');
    await advanceTo(page, 'Step 4 of 6');
    // Arrival at Step 4 already clicked Generate: the npub field replaces the button.
    await expect(page.getByTestId('nostr-npub-field')).toBeVisible();
    await advanceTo(page, 'Step 5 of 6');
    await expect(page.getByTestId('nostr-npub-field').locator('input')).toHaveValue(/^npub1/);
    await advanceTo(page, 'Step 6 of 6');
    await advanceTo(page, 'Topic Completed!');
});

// ES guided help (TODO49 §1.1; #52 decision 3): the shipped-selector
// language (seeded localStorage `notention-language` before load)
// loads the ES catalogue (per-topic EN fallback for topics without an
// ES copy) and the ES connect-network walk performs the same shipped
// effects as EN. settings.language no longer drives the help locale.
const advanceConnectNetwork = async (page: Page, step1Title: string) => {
    await expect(page.getByText('Step 1 of 6', {exact: true})).toBeVisible();
    await expect(page.getByTestId('topic-step-step-1').getByText(step1Title)).toBeVisible();
    await advanceTo(page, 'Step 2 of 6');
    await advanceTo(page, 'Step 3 of 6');
    await advanceTo(page, 'Step 4 of 6');
    await expect(page.getByTestId('nostr-npub-field')).toBeVisible();
    await advanceTo(page, 'Step 5 of 6');
    await expect(page.getByTestId('nostr-npub-field').locator('input')).toHaveValue(/^npub1/);
    await advanceTo(page, 'Step 6 of 6');
    await advanceTo(page, 'Topic Completed!');
};

test('es connect-network: shipped language=es loads ES catalogue and completes the walk', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), language: 'es', hash: '#/help'});
    await page.getByTestId('sidebar-category-network').click();
    await expect(page.getByTestId('sidebar-topic-connect-network')).toContainText('Conectar a la red');
    // A topic without an ES copy falls back to its EN catalogue entry.
    await expect(page.getByTestId('sidebar-topic-templates')).toContainText('Templates');
    await page.getByTestId('sidebar-topic-connect-network').click();
    await advanceConnectNetwork(page, 'Tu identidad es un par de claves Nostr');
});

test('fr connect-network: unsupported help locale falls back to English help', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), language: 'fr', hash: '#/help'});
    await page.getByTestId('sidebar-category-network').click();
    await expect(page.getByTestId('sidebar-topic-connect-network')).toContainText('Connect to Network');
    await page.getByTestId('sidebar-topic-connect-network').click();
    await advanceConnectNetwork(page, 'Your Identity Is a Nostr Keypair');
});

// Topic system off by default (#57): with helpEnabled false (the
// shipped DEFAULT_APP_SETTINGS value), #/help shows only the enable
// notice — no topic sidebar, no tours. Enabling restores the system.
test('help topics disabled by default: notice only, enable restores topics', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings({helpEnabled: false}), hash: '#/help'});
    await expect(page.getByTestId('help-disabled-notice')).toBeVisible();
    await expect(page.getByTestId('help-overlay')).toHaveCount(0);
    await expect(page.getByTestId('sidebar-topic-connect-network')).toHaveCount(0);

    await page.getByTestId('help-enable-button').click();
    await expect(page.getByTestId('sidebar-category-network')).toBeVisible();
});

// #37 tests use step-number regexes (not exact totals) and assert shipped
// effects (testids, aria-checked, field formats) rather than step copy, so
// topic wording/step insertions fail at the effect assertion, not everywhere.
const expectStep = async (page: Page, n: number) => {
    await expect(page.getByText(new RegExp(`^Step ${n} of \\d+$`))).toBeVisible();
};
const advanceN = async (page: Page, n: number) => {
    await page.getByTestId('step-next').click();
    await expectStep(page, n);
};

// Mobile tour visibility (TODO49 §1.2): the acted-on control sits
// outside the help panel during its step — geometry does not overlap
// the overlay, and a hit-test at the control's centre lands on it.
const expectOutsidePanel = async (page: Page, testId: string) => {
    const box = await page.getByTestId(testId).boundingBox();
    const panel = await page.getByTestId('help-overlay').boundingBox();
    expect(box, `${testId} bounding box`).toBeTruthy();
    expect(panel, 'help-overlay bounding box').toBeTruthy();
    const overlaps = box!.y + box!.height > panel!.y && box!.y < panel!.y + panel!.height;
    expect(overlaps, `${testId} must be visible outside the help panel`).toBe(false);
    const hit = await page.evaluate(({x, y}) => {
        const el = document.elementFromPoint(x, y);
        return el?.closest?.('[data-testid]')?.getAttribute('data-testid') ?? null;
    }, {x: box!.x + box!.width / 2, y: box!.y + box!.height / 2});
    expect(hit, `${testId} hit-test`).toBe(testId);
};

// Hit-test at the control's centre without requiring it to sit outside
// the panel (modal-open case, #52 decision 6): the centre element (or
// its nearest testid ancestor) must be the control itself.
const expectHitTest = async (page: Page, testId: string) => {
    const box = await page.getByTestId(testId).boundingBox();
    expect(box, `${testId} bounding box`).toBeTruthy();
    const hit = await page.evaluate(({x, y}) => {
        const el = document.elementFromPoint(x, y);
        return el?.closest?.('[data-testid]')?.getAttribute('data-testid') ?? null;
    }, {x: box!.x + box!.width / 2, y: box!.y + box!.height / 2});
    expect(hit, `${testId} hit-test`).toBe(testId);
};

test('agent-capabilities: switches to the local provider and enables AI in embedded settings', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-advanced').click();
    await page.getByTestId('sidebar-topic-agent-capabilities').click();
    await expectStep(page, 1);

    await advanceN(page, 2);
    await advanceN(page, 3);
    await expect(page.getByTestId('setting-ai')).toBeVisible();
    await advanceN(page, 4);
    await advanceN(page, 5);
    // Arrival at the fill step sets the provider select to the local model.
    await expect(page.getByTestId('ai-provider-select')).toHaveValue('webllm');
    await advanceN(page, 6);
    await expect(page.getByTestId('ai-local-model-select')).toBeVisible();
    await advanceN(page, 7);
    await expect(page.getByTestId('ai-enable-toggle')).toHaveAttribute('aria-checked', 'true');
    await advanceN(page, 8);
    await expect(page.getByTestId('ai-local-processing')).toBeVisible();
    await advanceN(page, 9);
    await advanceTo(page, 'Topic Completed!');
});

test('automation-basics: enables automation and opens advanced settings in embedded settings', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-advanced').click();
    await page.getByTestId('sidebar-topic-automation-basics').click();
    await expectStep(page, 1);

    await advanceN(page, 2);
    await expect(page.getByTestId('setting-automation')).toBeVisible();
    await advanceN(page, 3);
    await advanceN(page, 4);
    await expect(page.getByTestId('automation-active-banner')).toBeVisible();
    await expect(page.getByTestId('automation-enable-toggle')).toHaveAttribute('aria-checked', 'true');
    await advanceN(page, 5);
    await advanceN(page, 6);
    await expect(page.getByTestId('automation-advanced-section')).toBeVisible();
    await advanceN(page, 7);
    await advanceN(page, 8);
    await advanceTo(page, 'Topic Completed!');
});

test('nostr-keys: generates keys and shows both key fields in embedded settings', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-network').click();
    await page.getByTestId('sidebar-topic-nostr-keys').click();
    await expectStep(page, 1);

    await advanceN(page, 2);
    await expect(page.getByTestId('setting-nostr')).toBeVisible();
    await advanceN(page, 3);
    await advanceN(page, 4);
    await expect(page.getByTestId('nostr-npub-field')).toBeVisible();
    await advanceN(page, 5);
    await expect(page.getByTestId('nostr-npub-field').locator('input')).toHaveValue(/^npub1/);
    await advanceN(page, 6);
    await advanceN(page, 7);
    await expect(page.getByTestId('nostr-nsec-field').locator('input')).toHaveValue(/^nsec1/);
    await advanceN(page, 8);
    await advanceTo(page, 'Topic Completed!');
});

test('relay-management: adds a relay row in the Network Relays section', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-network').click();
    await page.getByTestId('sidebar-topic-relay-management').click();
    await expectStep(page, 1);

    await advanceN(page, 2);
    await expect(page.getByTestId('setting-nostr')).toBeVisible();
    await advanceN(page, 3);
    await advanceN(page, 4);
    await expect(page.getByTestId('relay-new-input')).not.toHaveValue('');
    await advanceN(page, 5);
    // Arrival at the add step already appended the relay row.
    await expect(page.getByTestId('relay-row').last()).toBeVisible();
    await advanceN(page, 6);
    await advanceN(page, 7);
    await advanceN(page, 8);
    await advanceTo(page, 'Topic Completed!');
});

test('skill-management: test run raises the approval dialog in embedded settings', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-advanced').click();
    await page.getByTestId('sidebar-topic-skill-management').click();
    await expectStep(page, 1);

    await advanceN(page, 2);
    await expect(page.getByTestId('setting-skills')).toBeVisible();
    await expect(page.getByTestId('skill-card').first()).toBeVisible();
    await advanceN(page, 3);
    await advanceN(page, 4);
    // Arrival at the test-run step already clicked it: approval comes first.
    await expect(page.getByTestId('skill-approval-dialog')).toBeVisible();
    await advanceN(page, 5);
    // Resolve the pending approval with a real pointer click (the Reject
    // button sits left of the help panel at desktop width).
    await page.getByTestId('skill-approval-reject').click();
    await expect(page.getByTestId('skill-approval-dialog')).toBeHidden();
    await advanceN(page, 6);
    await advanceTo(page, 'Topic Completed!');
});

test('skills-and-ontology: edit mode reveals Add Root Node, then skills cards show', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-advanced').click();
    await page.getByTestId('sidebar-topic-skills-and-ontology').click();
    await expectStep(page, 1);

    await advanceN(page, 2);
    await expect(page.getByTestId('setting-ontology')).toBeVisible();
    await expect(page.getByTestId('ontology-view')).toBeVisible();
    await advanceN(page, 3);
    await advanceN(page, 4);
    // Arrival at the toggle step already turned edit mode on.
    await expect(page.getByTestId('ontology-add-root-button')).toBeVisible();
    await advanceN(page, 5);
    await advanceN(page, 6);
    await advanceN(page, 7);
    await expect(page.getByTestId('skill-card').first()).toBeVisible();
    await advanceN(page, 8);
    await advanceTo(page, 'Topic Completed!');
});

test('metaphor-plugins: if/then details render the Conditional Automation metaphor', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
    await page.getByTestId('sidebar-category-plugins-skills').click();
    await page.getByTestId('sidebar-topic-metaphor-plugins').click();
    await expectStep(page, 1);

    await advanceN(page, 2);
    // Arrival at the open-note step opened the first history note.
    await expect(page.getByTestId('note-title-input')).toBeVisible();
    await advanceN(page, 3);
    await expect(page.getByTestId('property-key-input')).toBeVisible();
    await advanceN(page, 4);
    await advanceN(page, 5);
    await advanceN(page, 6);
    await advanceN(page, 7);
    await advanceN(page, 8);
    await expect(page.getByTestId('property-key-input')).toBeVisible();
    await advanceN(page, 9);
    await advanceN(page, 10);
    await advanceN(page, 11);
    await advanceN(page, 12);
    await advanceN(page, 13);
    const renderer = page.getByTestId('metaphor-renderer');
    await expect(renderer).toBeVisible();
    await expect(renderer).toContainText('Conditional Automation');
    await advanceN(page, 14);
    await advanceTo(page, 'Topic Completed!');
});

// Mobile guided coverage (#38, TODO47 §1.5): the same shipped tours at
// 390px — help overlay is w-[min(640px,94vw)] there and the settings
// underlay layout was previously unverified at this width.
test.describe('mobile 390px', () => {
    test.use({viewport: {width: 390, height: 844}});

    test('mobile describe-it-basics: composer flow completes', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-ai-features').click();
        await page.getByTestId('sidebar-topic-describe-it-basics').click();
        await expectStep(page, 1);
        await expect(page.getByTestId('note-title-input')).toBeVisible();

        await advanceN(page, 2);
        await advanceN(page, 3);
        await expect(page.getByTestId('describe-it-input')).toBeVisible();
        await advanceN(page, 4);
        await expect(page.getByTestId('describe-it-input')).toHaveValue('Looking for a React developer, budget under 900 USD');
        await advanceN(page, 5);
        await expect(page.getByTestId('describe-it-suggestion').first()).toBeVisible();
        await advanceN(page, 6);
        await advanceN(page, 7);
        await expect(page.getByTestId('describe-it-apply')).toBeEnabled();
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('mobile templates: save and slash-insert at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-topic-templates').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        await expect(page.getByTestId('note-title-input')).toBeVisible();
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('template-name-input')).toBeVisible();
        await advanceN(page, 5);
        await expect(page.getByTestId('template-name-input')).toHaveValue('Weekly Review');
        await advanceN(page, 6);
        await expect(page.getByText('Saved as template: Weekly Review')).toBeVisible();

        const editor = page.locator('.ProseMirror').first();
        const beforeText = (await editor.textContent()) ?? '';
        const phrase = beforeText.trim().slice(0, 40);
        const occurrences = (text: string) => text.split(phrase).length - 1;
        expect(occurrences(beforeText)).toBe(1);

        await advanceN(page, 7);
        await advanceN(page, 8);
        await expect(page.locator('.tippy-box').getByText('Weekly Review')).toBeVisible();
        await advanceN(page, 9);
        await expect.poll(async () => occurrences((await editor.textContent()) ?? '')).toBe(2);
        await advanceN(page, 10);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('mobile nostr-keys: settings underlay generates keys at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-network').click();
        await page.getByTestId('sidebar-topic-nostr-keys').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        // Below lg the settings directory is hidden and the Section select
        // is the visible path (SettingsView). The executor's fallbackTarget
        // drives the select (#39); the select value is the shipped effect.
        await expect(page.getByTestId('setting-nostr')).toBeHidden();
        await expect(page.getByTestId('settings-section-select')).toBeVisible();
        await expect(page.getByTestId('settings-section-select')).toHaveValue('nostr');
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('nostr-npub-field')).toBeVisible();
        await advanceN(page, 5);
        await expect(page.getByTestId('nostr-npub-field').locator('input')).toHaveValue(/^npub1/);
        // #52 decision 5: step-4 arrival scrolled the deep identity
        // section above the sheet edge (nostr tab is scrollable), so
        // the generated npub effect is visible during its step.
        await expectOutsidePanel(page, 'nostr-npub-field');
        await advanceN(page, 6);
        await advanceN(page, 7);
        await expect(page.getByTestId('nostr-nsec-field').locator('input')).toHaveValue(/^nsec1/);
        await advanceN(page, 8);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    // Remaining settings topics at 390px (#42): same tours as the desktop
    // embedded-settings tests, proving the Section-select fallback (#39)
    // on every setting-* step — directory button hidden, select visible
    // with the tab id as its value, panel effects unchanged.

    test('mobile connect-network: generates an identity at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-network').click();
        await page.getByTestId('sidebar-topic-connect-network').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        await expect(page.getByTestId('setting-nostr')).toBeHidden();
        await expect(page.getByTestId('settings-section-select')).toBeVisible();
        await expect(page.getByTestId('settings-section-select')).toHaveValue('nostr');
        // §1.2: panel is a bottom sheet (≤45dvh, flush with the viewport
        // bottom); the select this step acted on stays visible above it.
        const panelBox = await page.getByTestId('help-overlay').boundingBox();
        expect(panelBox!.y + panelBox!.height).toBeCloseTo(844, 0);
        expect(panelBox!.height).toBeLessThanOrEqual(844 * 0.45 + 1);
        await expectOutsidePanel(page, 'settings-section-select');
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('nostr-npub-field')).toBeVisible();
        await advanceN(page, 5);
        await expect(page.getByTestId('nostr-npub-field').locator('input')).toHaveValue(/^npub1/);
        // #52 decision 5: step-4 arrival scrolled the deep identity
        // section above the sheet edge (nostr tab is scrollable), so
        // the generated npub effect is visible during its step.
        await expectOutsidePanel(page, 'nostr-npub-field');
        await advanceN(page, 6);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('es mobile connect-network: ES catalogue walk at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), language: 'es', hash: '#/help'});
        await page.getByTestId('sidebar-category-network').click();
        await expect(page.getByTestId('sidebar-topic-connect-network')).toContainText('Conectar a la red');
        await page.getByTestId('sidebar-topic-connect-network').click();
        await expectStep(page, 1);
        await expect(page.getByTestId('topic-step-step-1').getByText('Tu identidad es un par de claves Nostr')).toBeVisible();

        await advanceN(page, 2);
        await expect(page.getByTestId('settings-section-select')).toHaveValue('nostr');
        await expectOutsidePanel(page, 'settings-section-select');
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('nostr-npub-field')).toBeVisible();
        await advanceN(page, 5);
        await expect(page.getByTestId('nostr-npub-field').locator('input')).toHaveValue(/^npub1/);
        // #52 decision 5: step-4 arrival scrolled the deep identity
        // section above the sheet edge (nostr tab is scrollable), so
        // the generated npub effect is visible during its step.
        await expectOutsidePanel(page, 'nostr-npub-field');
        await advanceN(page, 6);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    // Mid-tour language switch (#52, TODO49 decision 9): switching via
    // the shipped selector reloads the open topic in the new language
    // at the same step instead of crashing on the steps-less index
    // entry, and the walk then completes with shipped effects.
    test('mobile mid-tour language switch: ES reloads open topic at same step', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-network').click();
        await page.getByTestId('sidebar-topic-connect-network').click();
        await expectStep(page, 1);
        await advanceN(page, 2);
        await expect(page.getByTestId('topic-step-step-2').getByText('Open Nostr Keys Settings')).toBeVisible();

        await page.getByTestId('settings-section-select').selectOption('language');
        await page.locator('#language-selector-trigger').click();
        await page.getByRole('option', {name: /Español/}).click();

        await expect(page.getByTestId('topic-step-step-2').getByText('Abrir los ajustes de claves Nostr')).toBeVisible();
        await expect(page.getByText('Step 2 of 6', {exact: true})).toBeVisible();

        await page.getByTestId('settings-section-select').selectOption('nostr');
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('nostr-npub-field')).toBeVisible();
        await advanceN(page, 5);
        await expect(page.getByTestId('nostr-npub-field').locator('input')).toHaveValue(/^npub1/);
        // #52 decision 5: step-4 arrival scrolled the deep identity
        // section above the sheet edge (nostr tab is scrollable), so
        // the generated npub effect is visible during its step.
        await expectOutsidePanel(page, 'nostr-npub-field');
        await advanceN(page, 6);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('mobile agent-capabilities: local provider and AI enable at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-advanced').click();
        await page.getByTestId('sidebar-topic-agent-capabilities').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        await advanceN(page, 3);
        await expect(page.getByTestId('setting-ai')).toBeHidden();
        await expect(page.getByTestId('settings-section-select')).toBeVisible();
        await expect(page.getByTestId('settings-section-select')).toHaveValue('ai');
        await advanceN(page, 4);
        await advanceN(page, 5);
        await expect(page.getByTestId('ai-provider-select')).toHaveValue('webllm');
        // §1.2/#52 decision 5: the deep acted-on controls are scrolled
        // above the sheet edge on arrival, visible during their step.
        await expectOutsidePanel(page, 'ai-provider-select');
        await advanceN(page, 6);
        await expect(page.getByTestId('ai-local-model-select')).toBeVisible();
        await advanceN(page, 7);
        await expect(page.getByTestId('ai-enable-toggle')).toHaveAttribute('aria-checked', 'true');
        // No outside-panel assertion here (#52): at 390px the AI tab
        // content exactly fits its panel (no scroll room), so the
        // toggle is layout-fixed below the sheet edge — probed.
        await advanceN(page, 8);
        await expect(page.getByTestId('ai-local-processing')).toBeVisible();
        await advanceN(page, 9);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('mobile automation-basics: enable and advanced section at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-advanced').click();
        await page.getByTestId('sidebar-topic-automation-basics').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        await expect(page.getByTestId('setting-automation')).toBeHidden();
        await expect(page.getByTestId('settings-section-select')).toBeVisible();
        await expect(page.getByTestId('settings-section-select')).toHaveValue('automation');
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('automation-active-banner')).toBeVisible();
        await expect(page.getByTestId('automation-enable-toggle')).toHaveAttribute('aria-checked', 'true');
        await advanceN(page, 5);
        await advanceN(page, 6);
        await expect(page.getByTestId('automation-advanced-section')).toBeVisible();
        await advanceN(page, 7);
        await advanceN(page, 8);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('mobile relay-management: adds a relay row at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-network').click();
        await page.getByTestId('sidebar-topic-relay-management').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        await expect(page.getByTestId('setting-nostr')).toBeHidden();
        await expect(page.getByTestId('settings-section-select')).toBeVisible();
        await expect(page.getByTestId('settings-section-select')).toHaveValue('nostr');
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('relay-new-input')).not.toHaveValue('');
        await advanceN(page, 5);
        await expect(page.getByTestId('relay-row').last()).toBeVisible();
        await advanceN(page, 6);
        await advanceN(page, 7);
        await advanceN(page, 8);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('mobile skill-management: approval dialog at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-advanced').click();
        await page.getByTestId('sidebar-topic-skill-management').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        await expect(page.getByTestId('setting-skills')).toBeHidden();
        await expect(page.getByTestId('settings-section-select')).toBeVisible();
        await expect(page.getByTestId('settings-section-select')).toHaveValue('skills');
        await expect(page.getByTestId('skill-card').first()).toBeVisible();
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('skill-approval-dialog')).toBeVisible();
        await advanceN(page, 5);
        // At 390px the help sheet compacts to a 30dvh top bar while a
        // modal dialog is open (#47 rule; #52 decision 6's bottom-
        // anchored shrink-in-place failed this hit-test and reverted):
        // dialog action and tour Continue are simultaneously
        // hit-testable, and Reject takes a real pointer tap.
        await expectHitTest(page, 'skill-approval-reject');
        await expectHitTest(page, 'step-next');
        await page.getByTestId('skill-approval-reject').click();
        await expect(page.getByTestId('skill-approval-dialog')).toBeHidden();
        await advanceN(page, 6);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });

    test('mobile skills-and-ontology: edit mode and skills cards at 390px', async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#/help'});
        await page.getByTestId('sidebar-category-advanced').click();
        await page.getByTestId('sidebar-topic-skills-and-ontology').click();
        await expectStep(page, 1);

        await advanceN(page, 2);
        await expect(page.getByTestId('setting-ontology')).toBeHidden();
        await expect(page.getByTestId('settings-section-select')).toBeVisible();
        await expect(page.getByTestId('settings-section-select')).toHaveValue('ontology');
        await expect(page.getByTestId('ontology-view')).toBeVisible();
        await advanceN(page, 3);
        await advanceN(page, 4);
        await expect(page.getByTestId('ontology-add-root-button')).toBeVisible();
        await advanceN(page, 5);
        await advanceN(page, 6);
        await advanceN(page, 7);
        await expect(page.getByTestId('skill-card').first()).toBeVisible();
        await advanceN(page, 8);
        await page.getByTestId('step-next').click();
        await expect(page.getByText('Topic Completed!')).toBeVisible();
    });
});
