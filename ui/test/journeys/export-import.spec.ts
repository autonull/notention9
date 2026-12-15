import {test, expect} from '@playwright/test';
import type {Page} from '@playwright/test';
import {Buffer} from 'node:buffer';
import {seed, clearStorage} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {demoNotes, defaultSettings} from '../fixtures/workspace';

const openDataTab = async (page: Page) => {
    await page.evaluate(() => {
        window.location.hash = '#/settings/data';
        window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page.getByRole('tabpanel', {name: 'Data Management'})).toBeVisible();
};

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('export, clear, and restore a backup', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#settings'});
    await openDataTab(page);

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', {name: 'Export JSON'}).click();
    const download = await downloadPromise;
    const file = await download.path();
    expect(file).toBeTruthy();

    const fs = await import('fs/promises');
    const raw = await fs.readFile(file!, 'utf8');
    const backup = JSON.parse(raw);
    expect(backup.version).toBe(1);
    expect(backup.notes).toHaveLength(demoNotes().length);
    expect(backup.settings.nostr.privkey).toBeNull();
    expect(raw).not.toMatch(/"privkey"\s*:\s*"[0-9a-f]{16,}"/i);

    await clearStorage(page);
    // Cleared storage lands on the first-run empty notebook (no New-note action there).
    await expect(page.getByRole('button', {name: 'Create your first note'})).toBeVisible();

    await openDataTab(page);
    await page.setInputFiles('input[type="file"]', {
        name: 'notention-backup.json',
        mimeType: 'application/json',
        buffer: Buffer.from(raw),
    });
    await page.getByRole('button', {name: 'Restore & Overwrite'}).click();

    await page.evaluate(() => {
        window.location.hash = '#/notes';
        window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page.getByText('Looking for a React developer').first()).toBeVisible({timeout: 15_000});
});

test('exports the friction journal as complete JSONL', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#settings'});
    await openDataTab(page);

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', {name: 'Export Friction Journal (JSONL)'}).click();
    const download = await downloadPromise;
    const file = await download.path();
    expect(file).toBeTruthy();

    const fs = await import('fs/promises');
    const raw = await fs.readFile(file!, 'utf8');
    expect(raw.endsWith('\n')).toBe(true);

    const events = raw.trimEnd().split('\n').map(line => JSON.parse(line));
    expect(events.length).toBeGreaterThan(0);
    const needs = events.filter(event => event.kind === 'need_expressed');
    expect(needs.length).toBeGreaterThan(0);
    expect(new Set(needs.map(event => event.noteId)).size).toBe(needs.length);
    expect(events.every(event => event.sessionId && event.timestamp)).toBe(true);
});

test('malformed import is rejected without overwriting', async ({page}) => {
    await seed(page, {notes: demoNotes(), settings: defaultSettings(), hash: '#settings'});
    await openDataTab(page);

    await page.setInputFiles('input[type="file"]', {
        name: 'broken.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({version: 1, notes: 'nope', settings: {}})),
    });

    await expect(page.getByText(/Import failed/)).toBeVisible();
    await expect(page.getByRole('button', {name: 'Restore & Overwrite'})).toHaveCount(0);
});
