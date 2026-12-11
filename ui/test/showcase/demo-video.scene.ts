import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync} from 'node:child_process';
import {mkdirSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {RELAY_URL} from '../support/relay';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';
import {STORAGE_KEYS} from '../../src/config/storageKeys';

const CLIPS = resolve('../doc/evidence/demo-2026-12-02/clips');
// Reduced FPS from 6 to 3 to cut screenshot/encoding time in half
const FPS = 3;

type Page = import('@playwright/test').Page;

const capture = (page: Page, dir: string) => {
    mkdirSync(dir, {recursive: true});
    let index = 0;
    return {
        shot: () => page.screenshot({path: resolve(dir, `f${String(index++).padStart(4, '0')}.png`)}),
        hold: async (ms: number) => {
            for (let elapsed = 0; elapsed < ms; elapsed += 1000 / FPS) {
                await page.screenshot({path: resolve(dir, `f${String(index++).padStart(4, '0')}.png`)});
                await page.waitForTimeout(1000 / FPS);
            }
        },
    };
};

const encode = (dir: string, name: string) => {
    const output = resolve(CLIPS, name);
    execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error',
        '-framerate', String(FPS),
        '-i', resolve(dir, 'f%04d.png'),
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', '30',
        output,
    ]);
    rmSync(dir, {recursive: true, force: true});
    return output;
};

test.describe.configure({timeout: 240_000});

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('demo video: the loop from need to response', {tag: '@capture'}, async ({page}) => {
    const consoleErrors: string[] = [];
    page.on('console', message => {
        if (message.type() === 'error') consoleErrors.push(message.text());
    });

    const dir = resolve(CLIPS, '.frames-loop');
    rmSync(dir, {recursive: true, force: true});
    const {shot, hold} = capture(page, dir);

    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
        hash: '#/notes/demo-request-react?tab=matches',
        storage: {[STORAGE_KEYS.contextOpen]: true},
    });

    const rail = page.getByRole('complementary', {name: 'Note context'});

    // 0:00-0:10 — the need is on screen with the offer match
    await expect(page.getByTestId('note-matches')).toBeVisible({timeout: 15_000});
    await expect(rail.getByText('React developer')).toBeVisible();
    const railAxe = await new AxeBuilder({page})
        .include('[data-testid="note-context-pane"]')
        .withTags(['wcag2aa', 'wcag21aa'])
        .analyze();
    expect(railAxe.violations.filter(v => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);
    await shot();
    await hold(8000);

    // 0:10-0:25 — explain the match: badges, unmet property, details
    await rail.getByTestId('match-explanation-toggle').first().click();
    await expect(rail.getByTestId('match-explanation-details').first()).toBeVisible();
    await expect(rail.locator('[data-testid^="match-correct-"]').first()).toContainText('Missing');
    await hold(14_000);

    // 0:25-0:40 — review and send a response
    await rail.getByRole('button', {name: /Respond/}).first().click();
    await expect(page.getByTestId('note-status')).toContainText('matched', {timeout: 10_000});
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
    await expect(page.getByRole('button', {name: 'View response'})).toBeVisible();
    await hold(4000);

    // 0:40-0:55 — the receipt stays reversible from the toast
    await page.getByRole('button', {name: 'View response'}).click();
    await expect(page.locator('#note-title-input')).toHaveValue(/^Re: /);
    await hold(10_000);

    await page.goto('#/notes/demo-request-react?tab=matches');
    await expect(page.getByTestId('note-status')).toContainText('matched', {timeout: 15_000});
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
    await hold(4000);

    // 0:55-0:70 — generated and hand-built cards compare at ?uisg=1&parity=1
    await page.goto('/?uisg=1&parity=1');
    await expect(page.getByTestId('match-card-parity')).toBeVisible({timeout: 15_000});
    const generated = page.getByTestId('parity-generated');
    const handBuilt = page.getByTestId('parity-hand-built');
    await expect(generated).toContainText('92%');
    await expect(handBuilt).toContainText('92%');
    await expect(generated).toContainText('Missing (1)');
    await expect(handBuilt).toContainText('availability');

    const results = await new AxeBuilder({page})
        .include('[data-testid="match-card-parity"]')
        .withTags(['wcag2aa', 'wcag21aa'])
        .analyze();
    expect(results.violations.filter(v => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);
    await hold(15_000);

    expect(consoleErrors).toEqual([]);
    console.log('CLIP', encode(dir, '01-loop.mp4'));
});

test('demo video: graph counts and check', {tag: '@capture'}, async ({page}) => {
    const output = execFileSync('pnpm', ['uisg', 'check', '--compile'], {
        cwd: resolve('..'),
        encoding: 'utf8',
        env: {...process.env, FORCE_COLOR: '0', NO_COLOR: '1'},
    });

    const dir = resolve(CLIPS, '.frames-check');
    rmSync(dir, {recursive: true, force: true});
    const {hold} = capture(page, dir);

    await page.setContent(`<!doctype html><html><body style="margin:0;background:#0b0d10">
<pre style="margin:0;padding:22px 26px;color:#d7dbe0;font:15px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap">${output.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>
</body></html>`);
    await hold(9000);

    console.log('CLIP', encode(dir, '02-check.mp4'));
});

test('demo video: stitch', {tag: '@stitch'}, async () => {
    const clips = readdirSync(CLIPS).filter(name => name.endsWith('.mp4')).sort();
    const list = resolve(CLIPS, '.concat.txt');
    writeFileSync(list, clips.map(name => `file '${resolve(CLIPS, name)}'`).join('\n'));
    execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
        '-c', 'copy', resolve(CLIPS, '..', 'demo-2026-12-02.mp4'),
    ]);
    rmSync(list);
    console.log('CLIP', resolve(CLIPS, '..', 'demo-2026-12-02.mp4'));
});
