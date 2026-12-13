import {describe, expect, it} from 'vitest';
import {NotePipeline} from '../../notes/notes.js';
import {replacePropertyInContent, removePropertyFromContent} from '../../notes/parsing/parsing.js';
import {buildDemoWorkspace} from '../../fixtures/demoWorkspace.js';

const SPAN = (name: string, value: string) =>
    `<span data-type="property" data-name="${name}" data-operator="is" data-value="${value}"></span>`;

describe('property merge', () => {
    it('keeps the properties the note already had when the content states none', async () => {
        const [note] = buildDemoWorkspace(0);

        const updated = await NotePipeline.updateContent(note, '<p>Edited prose.</p>');

        for (const property of note.properties) {
            const kept = updated.properties.find(p => p.key === property.key);
            expect(kept?.values).toEqual(property.values);
        }
    });

    it('lets the content win for the keys it states', async () => {
        const [note] = buildDemoWorkspace(0);

        const updated = await NotePipeline.updateContent(note, `<p>Prose.</p><p>${SPAN('status', 'done')}</p>`);

        expect(updated.properties.find(p => p.key === 'status')?.values).toEqual(['done']);
    });

    it('does not auto-apply fuzzy-guess properties on autosave', async () => {
        const [note] = buildDemoWorkspace(0);
        const fresh = {...note, properties: []};
        const ontology = [{
            id: 'test', label: 'Test',
            attributes: {location: {type: 'geo' as const, description: 'Where', operators: {real: ['is'], imaginary: []}}},
        }];

        // 'loca' is a fuzzy variant spelling of the location key: the
        // pipeline proposes it, autosave must not silently apply it.
        const fuzzyOnly = await NotePipeline.updateContent(fresh, '<p>loca Berlin</p>', ontology);
        expect(fuzzyOnly.properties.some(p => p.key === 'location')).toBe(false);

        // Deterministic extraction still applies on autosave.
        const deterministic = await NotePipeline.updateContent(fresh, '<p>Looking for a developer in Berlin</p>', ontology);
        expect(deterministic.properties.some(p => p.key === 'intent')).toBe(true);
    });

    it('re-derives properties as typed text grows instead of freezing mid-typing fragments (#77)', async () => {
        const [seed] = buildDemoWorkspace(0);
        const fresh = {...seed, properties: [], content: ''};
        const text = 'Looking for a React developer in Berlin. Two weeks of work, flexible hours. Budget between 900 and 1200 USD, remote welcome.';

        // Autosave runs per keystroke, so every prefix is extracted in turn;
        // the final state must equal extracting the finished text at once.
        let typed = fresh;
        for (let i = 1; i <= text.length; i++) {
            typed = await NotePipeline.updateContent(typed, `<p>${text.slice(0, i)}</p>`);
        }
        const single = await NotePipeline.updateContent(fresh, `<p>${text}</p>`);

        expect(typed.properties).toHaveLength(single.properties.length);
        for (const property of single.properties) {
            const derived = typed.properties.find(p => p.key === property.key);
            expect(derived?.operator).toBe(property.operator);
            expect(derived?.values).toEqual(property.values);
        }
        expect(typed.properties.find(p => p.key === 'role')?.values).toEqual(['React developer']);
        expect(typed.properties.find(p => p.key === 'need')?.values).toEqual(['React developer']);
        expect(typed.properties.find(p => p.key === 'location')?.values).toEqual(['Berlin']);
        expect(typed.properties.find(p => p.key === 'budget')?.values).toEqual(['900', '1200']);
    });

    it('drops derived properties the edited text no longer states (#77)', async () => {
        const [seed] = buildDemoWorkspace(0);
        const derived = await NotePipeline.updateContent(
            {...seed, properties: [], content: ''},
            '<p>Looking for a React developer in Berlin. Budget between 900 and 1200 USD.</p>'
        );
        expect(derived.properties.some(p => p.key === 'location')).toBe(true);

        const edited = await NotePipeline.updateContent(derived, '<p>Looking for a React developer.</p>');

        expect(edited.properties.some(p => p.key === 'location')).toBe(false);
        expect(edited.properties.some(p => p.key === 'budget')).toBe(false);
        expect(edited.properties.find(p => p.key === 'role')?.values).toEqual(['React developer']);
    });

    it('does not let implicit extraction displace carried properties (#77)', async () => {
        const [note] = buildDemoWorkspace(0);

        const updated = await NotePipeline.updateContent(note, '<p>Looking for a developer in Berlin</p>');

        expect(updated.properties.find(p => p.key === 'skill')?.values).toEqual(['React']);
    });

    it('lets a stated property win over implicit extraction, on later saves too (#77)', async () => {
        const [seed] = buildDemoWorkspace(0);
        const fresh = {...seed, properties: [], content: ''};

        // A derived value, then stated explicitly by the user.
        const derived = await NotePipeline.updateContent(fresh, '<p>Looking for a developer</p>');
        const stated = await NotePipeline.updateContent(derived, `<p>Looking for a developer</p><p>${SPAN('role', 'wizard')}</p>`);
        expect(stated.properties.find(p => p.key === 'role')?.values).toEqual(['wizard']);

        // The stated value is no longer derived, so re-extraction from
        // changed prose cannot silently replace or drop it.
        const edited = await NotePipeline.updateContent(stated, '<p>Looking for a React developer in Berlin</p>');
        expect(edited.properties.find(p => p.key === 'role')?.values).toEqual(['wizard']);

        const withSpan = await NotePipeline.updateContent(fresh, `<p>Budget between 900 and 1200 USD</p><p>${SPAN('budget', '500')}</p>`);
        expect(withSpan.properties.find(p => p.key === 'budget')?.values).toEqual(['500']);
    });

    it('removes a property from the note and its content', async () => {
        const [note] = buildDemoWorkspace(0);
        const withProperty = {...note, content: `<p>Prose.</p><p>${SPAN('status', 'open')}</p>`};

        const updated = await NotePipeline.removeProperty(withProperty, 'status');

        expect(updated.properties.find(p => p.key === 'status')).toBeUndefined();
        expect(updated.content).not.toContain('data-type="property"');
    });
});

describe('property serialization in content', () => {
    it('replaces a canonical span in place', () => {
        const content = `<p>Prose.</p><p>${SPAN('status', 'open')}</p>`;

        const replaced = replacePropertyInContent(content, {key: 'status', operator: 'is', values: ['open']}, {key: 'status', operator: 'is', values: ['done']});

        expect(replaced).toBe(`<p>Prose.</p><p>${SPAN('status', 'done')}</p>`);
    });

    it('replaces a bracket tag in place', () => {
        const content = '<p>Prose [status:is:open]</p>';

        const replaced = replacePropertyInContent(content, {key: 'status', operator: 'is', values: ['open']}, {key: 'status', operator: 'is', values: ['done']});

        expect(replaced).toBe('<p>Prose [status:is:done]</p>');
    });

    it('removes every serialization of a property', () => {
        const content = `<p>${SPAN('status', 'open')}</p><p>[status:is:open]</p>`;

        expect(removePropertyFromContent(content, 'status')).toBe('<p></p><p></p>');
    });
});
