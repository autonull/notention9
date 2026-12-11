import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, property} from '../fixtures/workspace';
import type {Note} from '../fixtures/workspace';

const FIXED_NOW = new Date('2026-10-20T12:00:00.000Z').getTime();

const jobRequestNote = (): Note => ({
    id: 'journey-job-request-mobile',
    title: 'Frontend developer needed',
    content: '<p>Looking for a React developer for a two-week project. Remote work preferred.</p>',
    tags: ['request', 'work'],
    properties: [
        property('type', ['work/job-request']),
        property('role', ['frontend developer']),
        property('remote', ['true'])
    ],
    createdAt: new Date(FIXED_NOW - 2 * 3600_000).toISOString(),
    updatedAt: new Date(FIXED_NOW - 1800_000).toISOString(),
    source: {type: 'user', identifier: 'journey', timestamp: FIXED_NOW},
    privacy: 'private',
    priority: 0.8,
});

test.beforeEach(async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await isolateNetwork(page);
});

test('next steps strip appears on mobile note detail', async ({page}) => {
    await seed(page, {
        notes: [jobRequestNote()],
        settings: defaultSettings({aiEnabled: false, developerMode: true}),
        hash: '#notes/journey-job-request-mobile',
    });

    const rail = page.getByRole('complementary', {name: 'Note context'});
    // No blind Context toggle (#44): the rail auto-opens when
    // contextCount > 0 (EditorManager effect), and toggling on a stale
    // isVisible() check raced that auto-open shut. Wait for the editor,
    // then for the auto-opened rail (mirrors next-steps.spec.ts).
    await expect(page.getByTestId('note-title-input')).toBeVisible();
    await expect(rail).toBeVisible({timeout: 15_000});
    await rail.getByRole('tab', {name: 'Next'}).click();

    await expect(rail.locator('[data-testid="next-step-strip"]')).toBeVisible({timeout: 15_000});
    await expect(rail.locator('[data-testid^="next-step-card-"]').first()).toBeVisible();
});
