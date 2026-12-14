import {test, expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {appendFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {seed} from '../support/seed';
import {openContextRail, openRailSection} from '../support/selectors';
import {settle} from '../support/settle';
import {defaultSettings, demoNotes} from '../fixtures/workspace';

// §3.5 screen-reader cell: matrix contexts whose a11yConstraints carry
// 'screen-reader' seed the AccessibilityProvider store; the cell asserts the
// shipped screen-reader-optimized mode activates, then axe must stay clean.
const uisgContext = process.env.NOTENTION_CONTEXT ?? '';
const isSrContext = ['desktop-a11y-high-contrast', 'desktop-novice-dark', 'mobile-novice-dark', 'tablet-multilingual'].includes(uisgContext);
const SR_A11Y_STORAGE = {reducedMotion: false, highContrast: true, screenReaderOptimized: true, keyboardNavigation: true, fontSize: 'medium', focusIndicator: true, announceChanges: true};
const srSeed = isSrContext ? {storage: {'notention-accessibility': SR_A11Y_STORAGE}} : {};

// Evidence for metric.a11y-critical/serious-violations: one JSON line per
// view appended to doc/uisg/axe-audit.jsonl; `collectGraphMetrics` sums
// the last 24h.
const AXE_AUDIT_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../doc/uisg/axe-audit.jsonl');
const recordAxe = (view: string, theme: string, critical: number, serious: number) => {
    try {
        appendFileSync(AXE_AUDIT_FILE, JSON.stringify({at: new Date().toISOString(), theme, view, critical, serious}) + '\n');
    } catch {
        // Evidence write must never fail the audit itself.
    }
};

const VIEWS = [
    {name: 'Notes', hash: '#/notes'},
    {name: 'Note', hash: '#/notes/demo-request-react'},
    {name: 'Settings', hash: '#/settings'},
    {name: 'Skills', hash: '#/settings/skills'},
];

async function openRail(page: any) {
    await openContextRail(page);
    await openRailSection(page, 'matches');
    await settle(page);
}

for (const theme of ['dark', 'light'] as const) {
    for (const view of VIEWS) {
        test(`axe: ${theme} ${view.name} has no serious or critical violations`, async ({page}) => {
            await seed(page, {notes: demoNotes(), settings: defaultSettings({theme}), hash: view.hash, ...srSeed});
            if (isSrContext) await expect(page.locator('html')).toHaveClass(/screen-reader-optimized/);

            const results = await new AxeBuilder({page})
                .withTags(['wcag2aa', 'wcag21aa', 'best-practice'])
                .analyze();

            const serious = results.violations.filter(v => v.impact === 'serious');
            const critical = results.violations.filter(v => v.impact === 'critical');

            if (serious.length > 0 || critical.length > 0) {
                console.log(`\n=== ${theme} ${view.name} violations ===`);
                for (const v of [...critical, ...serious]) {
                    console.log(`  [${(v.impact ?? 'unknown').toUpperCase()}] ${v.id}: ${v.description}`);
                    console.log(`    Nodes: ${v.nodes.length}`);
                    for (const node of v.nodes.slice(0, 25)) {
                        console.log(`      ${node.target.join(' ')}`);
                        console.log(`      ${node.html.slice(0, 220)}`);
                        console.log(`      ${node.failureSummary?.split('\n').slice(0, 3).join(' | ')}`);
                    }
                }
            }

            recordAxe(view.name, theme, critical.length, serious.length);

            expect(critical.length, `Critical violations on ${theme} ${view.name}`).toBe(0);
            expect(serious.length, `Serious violations on ${theme} ${view.name}`).toBe(0);
        });
    }

    // Note with rail (matches tab) open
    test(`axe: ${theme} Note with rail open has no serious or critical violations`, async ({page}) => {
        await seed(page, {notes: demoNotes(), settings: defaultSettings({theme}), hash: '#/notes/demo-request-react', ...srSeed});
        await openRail(page);

        const results = await new AxeBuilder({page})
            .withTags(['wcag2aa', 'wcag21aa', 'best-practice'])
            .analyze();

        const serious = results.violations.filter(v => v.impact === 'serious');
        const critical = results.violations.filter(v => v.impact === 'critical');

        if (serious.length > 0 || critical.length > 0) {
            console.log(`\n=== ${theme} Note with rail open violations ===`);
            for (const v of [...critical, ...serious]) {
                console.log(`  [${(v.impact ?? 'unknown').toUpperCase()}] ${v.id}: ${v.description}`);
                console.log(`    Nodes: ${v.nodes.length}`);
                for (const node of v.nodes.slice(0, 25)) {
                    console.log(`      ${node.target.join(' ')}`);
                    console.log(`      ${node.html.slice(0, 220)}`);
                    console.log(`      ${node.failureSummary?.split('\n').slice(0, 3).join(' | ')}`);
                }
            }
        }

        recordAxe('Note with rail open', theme, critical.length, serious.length);

        expect(critical.length, `Critical violations on ${theme} Note with rail open`).toBe(0);
        expect(serious.length, `Serious violations on ${theme} Note with rail open`).toBe(0);
    });
}
