import {test, expect} from '@playwright/test';
import {seed} from '../support/seed';
import {isolateNetwork} from '../fixtures/routes';
import {defaultSettings, property} from '../fixtures/workspace';

test.beforeEach(async ({page}) => {
    await isolateNetwork(page);
});

test('verify ontology conflict detection', async ({page}) => {
    const now = new Date().toISOString();
    // `employees` is a number-typed ontology attribute; a textual value
    // must surface as a type conflict in the ontology Conflicts tab.
    const note = {
        id: 'journey-conflict-note',
        title: 'Conflict demo org',
        content: '<p>An organization with a textual employee count.</p>',
        tags: ['demo'],
        properties: [property('employees', ['many'])],
        createdAt: now,
        updatedAt: now,
        source: {type: 'user' as const, identifier: 'journey', timestamp: Date.now()},
        privacy: 'private' as const,
        priority: 1,
    };

    await seed(page, {notes: [note], settings: defaultSettings(), hash: '#/ontology'});

    const conflictsTab = page.getByRole('tab', {name: /Conflicts/});
    await expect(conflictsTab).toBeVisible();
    await conflictsTab.click();

    await expect(page.getByText('Conflict demo org')).toBeVisible();
    await expect(page.getByText('Not a number')).toBeVisible();
});
