import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {generateSecretKey} from 'nostr-tools';
import {seed} from '../support/seed';
import {RELAY_URL} from '../support/relay';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings, property} from '../fixtures/workspace';
import type {Note} from '../fixtures/workspace';

const DEMO_DATE = new Date().toISOString().slice(0, 10);
const EVIDENCE = resolve('../doc/evidence', `demo-${DEMO_DATE}`);
const CLIPS = resolve(EVIDENCE, 'clips');
// 8fps frames + a gliding visible pointer (below) replace the 3fps
// slideshow: smooth enough to follow, still frame-pipeline cheap.
const FPS = 8;

type Page = import('@playwright/test').Page;
type Locator = import('@playwright/test').Locator;

const capture = (page: Page, dir: string) => {
    mkdirSync(dir, {recursive: true});
    let index = 0;
    // Mutable target: the tour coda (#81) films a second browser client
    // publishing through the shipped UI, then cuts back to page 1.
    let target = page;
    return {
        shot: () => target.screenshot({path: resolve(dir, `f${String(index++).padStart(4, '0')}.png`)}),
        hold: async (ms: number) => {
            for (let elapsed = 0; elapsed < ms; elapsed += 1000 / FPS) {
                await target.screenshot({path: resolve(dir, `f${String(index++).padStart(4, '0')}.png`)});
                await target.waitForTimeout(1000 / FPS);
            }
        },
        setPage: (next: Page) => { target = next; },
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

// Red-dot pointer that follows the real mouse (init script, so it
// survives the seed reload); glideClick moves along steps so the
// pointer visibly travels to each control before acting.
const installCursor = async (page: Page) => {
    await page.addInitScript(() => {
        document.addEventListener('mousemove', (e) => {
            let el = document.getElementById('demo-cursor');
            if (!el) {
                el = document.createElement('div');
                el.id = 'demo-cursor';
                el.style.cssText = 'position:fixed;left:0;top:0;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid #fff;border-radius:50%;background:rgba(255,60,60,.9);z-index:2147483647;pointer-events:none;';
                document.documentElement.appendChild(el);
            }
            el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        });
    });
};

const glideClick = async (page: Page, locator: Locator) => {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {steps: 14});
    await page.waitForTimeout(200);
    await locator.click();
};

// Hover without clicking: parks the visible pointer on the shipped
// receipt (Respond, matched status) while its hold frames record.
const glideTo = async (page: Page, locator: Locator) => {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (box) await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, {steps: 14});
};

const caption = (page: Page, text: string) => page.evaluate((t) => {
    let el = document.getElementById('demo-caption');
    if (!el) {
        el = document.createElement('div');
        el.id = 'demo-caption';
        el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:rgba(0,0,0,.82);color:#fff;font:500 20px system-ui,sans-serif;padding:10px 22px;border-radius:999px;z-index:2147483646;pointer-events:none;max-width:80%;text-align:center;';
        document.documentElement.appendChild(el);
    }
    el.textContent = t;
}, text);

const seedDemo = async (page: Page, hash?: string) => {
    await installCursor(page);
    await seed(page, {
        notes: demoNotes(),
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
        ...(hash ? {hash} : {}),
    });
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

    await seedDemo(page);

    // type the need live (extracted + matched by shipped behaviour,
    // as in the tour since #70; the seeded offer is the counterpart)
    const newNote = page.getByRole('button', {name: 'New note'}).first();
    await expect(newNote).toBeVisible();
    await glideClick(page, newNote);
    await page.locator('#note-title-input').fill('Looking for a React developer in Berlin');
    const body = page.locator('[contenteditable="true"]').first();
    await expect(body).toBeVisible();
    await glideClick(page, body);
    await page.keyboard.type('Looking for a React developer in Berlin. Two weeks of work, flexible hours. Budget between 900 and 1200 USD, remote welcome.', {delay: 20});
    await caption(page, 'A request: a React developer in Berlin');
    await hold(4000);

    const rail = page.getByRole('complementary', {name: 'Note context'});
    await glideClick(page, page.getByTestId('context-toggle'));
    await expect(rail.getByTestId('note-section-matches-toggle')).toBeVisible({timeout: 15_000});
    await glideTo(page, rail.getByTestId('note-section-matches-toggle'));
    await expect(page.getByTestId('note-matches')).toBeVisible({timeout: 15_000});
    await expect(page.getByTestId('match-card').filter({hasText: 'React developer available'})).toBeVisible({timeout: 15_000});
    const railAxe = await new AxeBuilder({page})
        .include('[data-testid="note-context-pane"]')
        .withTags(['wcag2aa', 'wcag21aa'])
        .analyze();
    expect(railAxe.violations.filter(v => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);
    await shot();
    await hold(6000);

    // explain the match: the rail renders the generated MatchCard, whose
    // details list MISSING requirements as text (no match-correct-* rows)
    await caption(page, 'The match, explained');
    const toggle = rail.getByTestId('match-card-explanation-toggle').first();
    await expect(toggle).toBeVisible();
    await glideClick(page, toggle);
    const details = rail.getByTestId('match-card-explanation-details').first();
    await expect(details).toBeVisible();
    await expect(details).toContainText('How this match works');
    // #78: details span the card below the inline list; scroll the rail
    // as a user would so the hold frames the full explanation.
    await details.scrollIntoViewIfNeeded();
    await glideTo(page, details);
    await hold(9000);

    // review and send a response
    await caption(page, 'Respond');
    const respond = rail.getByRole('button', {name: /Respond/}).first();
    await expect(respond).toBeVisible();
    await glideClick(page, respond);
    await expect(page.getByTestId('note-status')).toContainText('matched', {timeout: 10_000});
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
    await expect(page.getByRole('button', {name: 'View response'})).toBeVisible();
    await hold(3000);

    // the receipt stays reversible from the toast
    await caption(page, 'The response is a note of its own');
    await glideClick(page, page.getByRole('button', {name: 'View response'}));
    await expect(page.locator('#note-title-input')).toHaveValue(/^Re: /);
    await hold(7000);

    await glideClick(page, page.getByRole('button', {name: /^Looking for a React developer in Berlin/}).first());
    await expect(page.getByTestId('note-status')).toContainText('matched', {timeout: 15_000});
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
    await hold(3000);

    // generated and hand-built cards compare at ?uisg=1&parity=1
    await page.goto('/?uisg=1&parity=1');
    await caption(page, 'Generated vs hand-built card — same match');
    await expect(page.getByTestId('match-card-parity')).toBeVisible({timeout: 15_000});
    const generated = page.getByTestId('parity-generated');
    const handBuilt = page.getByTestId('parity-hand-built');
    // Quiet rows (TODO50 §2.3 slice 2): score + missing detail sit behind
    // each card's explanation disclosure.
    await generated.getByTestId('match-card-explanation-toggle').click();
    await handBuilt.getByTestId('match-explanation-toggle').click();
    await expect(generated).toContainText('92%');
    await expect(handBuilt).toContainText('92%');
    await expect(generated).toContainText('MISSING');
    await expect(handBuilt).toContainText('availability');

    const results = await new AxeBuilder({page})
        .include('[data-testid="match-card-parity"]')
        .withTags(['wcag2aa', 'wcag21aa'])
        .analyze();
    expect(results.violations.filter(v => v.impact === 'critical' || v.impact === 'serious')).toEqual([]);
    await hold(9000);

    expect(consoleErrors).toEqual([]);
    console.log('CLIP', encode(dir, '01-loop.mp4'));
});

// Permanent system-tour scene (TODO49 §1.8 T1/T2; narrative rebuilt
// #63 per user verdict: #62 front-loaded map/settings and read dull,
// the #61 climax-first spine was stronger). One click-driven journey
// with tight holds and pointer parked on each receipt: notes ->
// map glimpse -> create from scratch (typed) -> request -> matches
// -> explanation -> Respond -> response note -> matched receipt.
// Settings segments are dropped from the tour (admin surface, still
// covered by journeys/gallery). The match segment is live-typed
// since #70: extraction hygiene (#64), bidirectional contains
// (#67), shipped-UI journey proof (#68) and same-intent exclusion
// (#69) made a typed plain-English need find the seeded offer
// (the #63 attempt failed on spurious chips + request-to-request
// top match). Video stays local/gitignored.
test('demo video: the system tour', {tag: '@capture'}, async ({page, browser}) => {
    const consoleErrors: string[] = [];
    const watchConsole = (p: Page) => p.on('console', message => {
        if (message.type() === 'error') consoleErrors.push(message.text());
    });
    watchConsole(page);

    const dir = resolve(CLIPS, '.frames-tour');
    rmSync(dir, {recursive: true, force: true});
    const {hold, setPage} = capture(page, dir);

    await seedDemo(page);

    // the community workspace, and its map, in a breath
    await caption(page, 'Notes — everything starts as a note');
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible({timeout: 15_000});
    await hold(3000);

    const viewToggle = page.getByTestId('sidebar-view-toggle');
    if (await viewToggle.isVisible()) await glideClick(page, viewToggle);
    await expect(page.getByTestId('arrange-trigger').first()).toBeVisible({timeout: 15_000});
    await glideClick(page, page.getByTestId('arrange-trigger').first());
    await expect(page.getByTestId('arrange-layout-map')).toBeVisible({timeout: 15_000});
    await glideClick(page, page.getByTestId('arrange-layout-map'));
    await caption(page, 'Map — notes with places, plotted');
    await expect(page.getByRole('button', {name: 'Drop a pin to capture a location'})
        .or(page.getByText('No Location Notes'))).toBeVisible({timeout: 15_000});
    await hold(3000);

    if (await viewToggle.isVisible()) await glideClick(page, viewToggle);
    await glideClick(page, page.getByTestId('arrange-trigger').first());
    await expect(page.getByTestId('arrange-layout-list')).toBeVisible({timeout: 15_000});
    await glideClick(page, page.getByTestId('arrange-layout-list'));
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible({timeout: 15_000});

    // create-from-scratch through the shipped New note path: a typed
    // plain-English need, extracted and matched by the shipped
    // behaviour (#70; seeded request note remains in the workspace
    // but same-intent pairs are not candidates, #69)
    const newNote = page.getByRole('button', {name: 'New note'}).first();
    await expect(newNote).toBeVisible();
    await glideClick(page, newNote);
    await page.locator('#note-title-input').fill('Looking for a React developer in Berlin');
    const body = page.locator('[contenteditable="true"]').first();
    await expect(body).toBeVisible();
    await glideClick(page, body);
    await page.keyboard.type('Looking for a React developer in Berlin. Two weeks of work, flexible hours. Budget between 900 and 1200 USD, remote welcome.', {delay: 20});
    await caption(page, 'Type a need — details are extracted for you');
    await hold(4000);

    // the typed note is the open note: its Matches section finds the offer
    const rail = page.getByRole('complementary', {name: 'Note context'});
    await glideClick(page, page.getByTestId('context-toggle'));
    await expect(rail.getByTestId('note-section-matches-toggle')).toBeVisible({timeout: 15_000});
    await glideTo(page, rail.getByTestId('note-section-matches-toggle'));
    await expect(page.getByTestId('note-matches')).toBeVisible({timeout: 15_000});
    await expect(page.getByTestId('match-card').filter({hasText: 'React developer available'})).toBeVisible({timeout: 15_000});
    await expect(rail.getByRole('button', {name: /Respond/}).first()).toBeVisible({timeout: 15_000});
    await caption(page, 'A typed request finds an offer');
    await glideTo(page, rail.getByRole('button', {name: /Respond/}).first());
    await hold(4000);

    // why this match, requirement by requirement
    const toggle = rail.getByTestId('match-card-explanation-toggle').first();
    await expect(toggle).toBeVisible();
    await glideClick(page, toggle);
    const details = rail.getByTestId('match-card-explanation-details').first();
    await expect(details).toBeVisible();
    await expect(details).toContainText('How this match works');
    await caption(page, 'Why this match?');
    // #78: details span the card below the inline list; scroll the rail
    // as a user would so the hold frames the full explanation.
    await details.scrollIntoViewIfNeeded();
    await glideTo(page, details);
    await hold(6000);

    // respond: matched status + timeline receipt
    const respond = rail.getByRole('button', {name: /Respond/}).first();
    await expect(respond).toBeVisible();
    await glideClick(page, respond);
    await expect(page.getByTestId('note-status')).toContainText('matched', {timeout: 10_000});
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
    await caption(page, 'Respond — it becomes a conversation');
    await glideTo(page, page.getByTestId('note-status'));
    await hold(5000);

    // the response is a note of its own
    // Scope to the history rail: the rail Replies section (default-open
    // since #8) carries a second same-named button.
    const viewResponse = page.getByTestId('note-history-rail').getByRole('button', {name: /Re: Looking for a React developer/});
    await expect(viewResponse).toBeVisible({timeout: 15_000});
    await glideClick(page, viewResponse);
    await expect(page.locator('#note-title-input')).toHaveValue(/^Re: /);
    await caption(page, 'The response is a note of its own');
    await hold(4000);

    // end on the payoff, pointer parked on the matched receipt
    await glideClick(page, page.getByRole('button', {name: /^Looking for a React developer in Berlin/}).first());
    await expect(page.getByTestId('note-status')).toContainText('matched', {timeout: 15_000});
    await expect(page.getByTestId('note-timeline')).toContainText('respond');
    await caption(page, 'Matched — and the response is a note of its own');
    await glideTo(page, page.getByTestId('note-status'));
    await hold(5000);

    // second party (#79): publish the request, an offer arrives from
    // the network, save it locally, and it matches — the loop crosses
    // clients instead of stopping at the seeded workspace (T5 #62:
    // a live second party was undemonstrated beyond the sim segment)
    await caption(page, 'Publish it — the network is listening');
    await glideClick(page, page.getByRole('button', {name: 'Publish', exact: true}));
    await expect(page.getByRole('heading', {name: 'Review this share'})).toBeVisible({timeout: 15_000});
    await hold(3000);
    await glideClick(page, page.getByRole('button', {name: /Share with the Nostr network/}));
    await expect(page.getByText(/successful/i)).toBeVisible({timeout: 15_000});
    await hold(3000);

    await page.evaluate(() => { window.location.hash = '#/network'; window.dispatchEvent(new PopStateEvent('popstate')); });

    // #81: the offer is published by a genuine second browser client
    // (own context + identity) through the shipped Publish flow, not
    // relay-side injection as in #79. Page 1's feed subscription is
    // already open (above), mirroring the network-discover journey.
    const offerNote: Note = {
        id: 'tour-second-client-offer',
        title: 'React developer available in Berlin',
        content: '<p>React developer available in Berlin. Two weeks of work, flexible hours. Budget 900 to 1200 USD.</p>',
        tags: ['work'],
        properties: [
            property('intent', ['offer']),
            property('skill', ['React']),
            property('role', ['React developer']),
            property('location', ['Berlin'], 'is near'),
            property('budget', ['900', '1200'], 'between'),
            property('price', ['900', '1200'], 'between'),
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        source: {type: 'user', identifier: 'tour-second-client', timestamp: Date.now()},
        privacy: 'public',
        priority: 0.8,
    };
    const second = await browser.newContext({viewport: {width: 1440, height: 900}});
    const client2 = await second.newPage();
    watchConsole(client2);
    await isolateNetwork(client2);
    await installCursor(client2);
    await seed(client2, {
        notes: [offerNote],
        settings: defaultSettings({nostr: {privkey: Buffer.from(generateSecretKey()).toString('hex'), relays: [RELAY_URL]}}),
    });
    setPage(client2);
    await caption(client2, 'Another client publishes its offer');
    await glideClick(client2, client2.getByRole('button', {name: /^React developer available in Berlin/}).first());
    await expect(client2.locator('#note-title-input')).toHaveValue(/^React developer available in Berlin$/);
    await hold(2500);
    await glideClick(client2, client2.getByRole('button', {name: 'Publish', exact: true}));
    await expect(client2.getByRole('heading', {name: 'Review this share'})).toBeVisible({timeout: 15_000});
    await hold(2500);
    await glideClick(client2, client2.getByRole('button', {name: /Share with the Nostr network/}));
    await expect(client2.getByText(/successful/i)).toBeVisible({timeout: 15_000});
    await hold(2000);
    setPage(page);
    await second.close();

    await caption(page, 'An offer arrives from another client');
    const feedItem = page.getByTestId('network-feed-item').filter({hasText: 'React developer available'}).first();
    await expect(feedItem).toBeVisible({timeout: 20_000});
    await glideTo(page, feedItem);
    await hold(4000);

    await caption(page, 'Save it as a note of your own');
    await glideClick(page, feedItem.getByRole('button', {name: 'Save'}));
    await expect(page.getByText('Note forked successfully!')).toBeVisible({timeout: 15_000});
    await expect(page.locator('#note-title-input')).toHaveValue(/^Fork of React developer available in Berlin$/);
    await hold(3000);

    // the fork lands in notes, but the network sheet stays open over
    // it (Esc close, per its footer); close it before navigating back
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('network-feed-item').first()).toBeHidden({timeout: 15_000});

    await glideClick(page, page.getByRole('button', {name: /^Looking for a React developer in Berlin/}).first());
    await glideTo(page, rail.getByTestId('note-section-matches-toggle'));
    const forkCard = page.getByTestId('match-card').filter({hasText: 'Fork of'}).first();
    await expect(forkCard).toBeVisible({timeout: 15_000});
    await caption(page, 'Discovered on the network, matched locally');
    await glideTo(page, forkCard);
    await hold(4000);

    expect(consoleErrors).toEqual([]);
    console.log('CLIP', encode(dir, '03-system-tour.mp4'));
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
    // The stitched demo is loop + check; the system tour (03-) is the
    // standalone primary track and is not stitched in.
    const clips = readdirSync(CLIPS).filter(name => /^0[12]-.*\.mp4$/.test(name)).sort();
    const list = resolve(CLIPS, '.concat.txt');
    writeFileSync(list, clips.map(name => `file '${resolve(CLIPS, name)}'`).join('\n'));
    execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list,
        '-c', 'copy', resolve(EVIDENCE, `demo-${DEMO_DATE}.mp4`),
    ]);
    rmSync(list);
    console.log('CLIP', resolve(EVIDENCE, `demo-${DEMO_DATE}.mp4`));

    // Extended tour (TODO49 §1.8 T4, presentation fixed #62 per T5
    // verdict): system tour + title card + simulator movie,
    // normalized to the tour's geometry/fps by re-encode
    // (concat-copy cannot join 30fps 1440x900 to the sim's 2fps
    // 1920x1080). The sim segment skips its 3s idle preamble, crops
    // to the dashboard's centre modal + relay feed (removing the
    // empty agent pane and the Agents: 0 header; tied to the
    // current dashboard layout), and freezes its final match frame
    // as a receipt hold. The sim movie is gitignored/local, so its
    // absence skips this output rather than failing the stitch;
    // regenerate it with simulator movie mode (see TODO49 §1.8.1).
    const tour = resolve(CLIPS, '03-system-tour.mp4');
    const sim = resolve('../simulator/movies/simulation.mp4');
    if (!existsSync(tour) || !existsSync(sim)) {
        console.log('SKIP extended tour: 03-system-tour.mp4 or simulator/movies/simulation.mp4 missing');
        return;
    }
    const font = [
        '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
        '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    ].find(path => existsSync(path));
    const card = font
        ? `drawtext=fontfile='${font}':text='Community simulation - a match forms':fontcolor=white:fontsize=44:x=(w-text_w)/2:y=(h-text_h)/2,`
        : '';
    const fit = (input: string, output: string) =>
        `[${input}:v]scale=1440:900:force_original_aspect_ratio=decrease,pad=1440:900:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1[${output}]`;
    const output = resolve(CLIPS, '04-system-tour-with-sim.mp4');
    execFileSync('ffmpeg', [
        '-y', '-loglevel', 'error', '-i', tour,
        '-f', 'lavfi', '-i', 'color=c=0x0b0d10:s=1440x900:d=3',
        '-i', sim,
        '-filter_complex', `${fit('0', 't0')};[1:v]${card}fps=30,setsar=1[t1];[2:v]trim=start=3,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=3,crop=1320:1038:600:42,scale=1440:900:force_original_aspect_ratio=decrease,pad=1440:900:(ow-iw)/2:(oh-ih)/2,fps=30,setsar=1[t2];[t0][t1][t2]concat=n=3:v=1:a=0`,
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-r', '30',
        output,
    ]);
    console.log('CLIP', output);
});
