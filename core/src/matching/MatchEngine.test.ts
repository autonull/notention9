import { describe, it, expect } from 'vitest';
import { MatchEngine } from './MatchEngine';
import { findLocalMatches } from './bidirectional';
import { Note, OntologyNode, Property } from '../types/index.js';

const ontology: OntologyNode[] = [
    {
        id: 'root',
        label: 'Root',
        attributes: {
            'role': {
                type: 'string',
                description: 'A job role',
                operators: { real: ['is'], imaginary: ['is'] },
            },
            'location': {
                type: 'string',
                description: 'A place',
                operators: { real: ['is'], imaginary: ['is'] },
            },
            'price': {
                type: 'number',
                description: 'Cost',
                operators: { real: ['is', '<', '>'], imaginary: ['is', 'between'] },
            },
            'rate': {
                type: 'currency',
                description: 'Money per unit',
                operators: { real: ['is'], imaginary: [] },
            }
        },
        children: []
    }
];

// Helper to create a partial note for testing
const createNote = (props: Property[]): Note => ({
    id: 'test-note',
    title: 'Test',
    content: '',
    tags: [],
    properties: props.map(p => ({ ...p, values: p.values || [] })), // Ensure values array exists
    publishedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    privacy: 'public',
    priority: 1,
    author: 'user',
    source: { type: 'user', identifier: 'test', timestamp: Date.now() },
    nostrEventId: undefined
});

describe('MatchEngine', () => {
    const engine = new MatchEngine(ontology);

    describe('Fuzzy String Matching', () => {
        it('should detect fuzzy matches for strings', () => {
            const req = createNote([{ key: 'role', operator: 'is', values: ['Wizard'] }]);
            const off = createNote([{ key: 'role', operator: 'is', values: ['Wizrd'] }]);

            const res = engine.calculateMatchScore(req, off);
            const match = res.matches[0];

            expect(match).toBeDefined();
            expect(match.details?.type).toBe('fuzzy');
        });

        it('should return exact match for identical strings', () => {
             const req = createNote([{ key: 'role', operator: 'is', values: ['Wizard'] }]);
             const off = createNote([{ key: 'role', operator: 'is', values: ['Wizard'] }]);

             const res = engine.calculateMatchScore(req, off);
             const match = res.matches[0];

             expect(match).toBeDefined();
             expect(match.details?.type).toBe('exact');
        });
    });

    describe('Numeric Range Matching', () => {
        it('should detect values within a range', () => {
            const req = createNote([{ key: 'price', operator: 'between', values: ['10', '20'] }]);
            const off = createNote([{ key: 'price', operator: 'is', values: ['15'] }]);

            const res = engine.calculateMatchScore(req, off);
            const match = res.matches[0];

            expect(match).toBeDefined();
            expect(match.details?.type).toBe('range');
            expect(match.details?.valueMatch).toBe('in');
            expect(match.compatibility).toBe(1);
        });

        it('should detect values outside a range', () => {
            const req = createNote([{ key: 'price', operator: 'between', values: ['10', '20'] }]);
            const off = createNote([{ key: 'price', operator: 'is', values: ['5'] }]);

            const res = engine.calculateMatchScore(req, off);
            // Conflicts are stored separately
            const conflict = res.conflicts[0];

            expect(conflict).toBeDefined();
            expect(conflict.details?.type).toBe('range');
            expect(conflict.details?.valueMatch).toBe('out');
            expect(conflict.compatibility).toBe(-1);
        });

         it('should handle hyphenated range syntax', () => {
            const req = createNote([{ key: 'price', operator: 'is', values: ['10-20'] }]);
            const off = createNote([{ key: 'price', operator: 'is', values: ['15'] }]);

            const res = engine.calculateMatchScore(req, off);
            const match = res.matches[0];

            expect(match).toBeDefined();
            expect(match.details?.type).toBe('range');
            expect(match.details?.valueMatch).toBe('in');
        });
    });

    describe('Missing Properties', () => {
        it('should identify missing properties in the offer', () => {
            const req = createNote([
                { key: 'role', operator: 'is', values: ['Engineer'] },
                { key: 'location', operator: 'is', values: ['Remote'] },
                { key: 'price', operator: 'is', values: ['100'] }
            ]);

            // Offer only has 'role'
            const off = createNote([{ key: 'role', operator: 'is', values: ['Engineer'] }]);

            const res = engine.calculateMatchScore(req, off);

            expect(res.matches.length).toBe(1);
            expect(res.missing.length).toBe(2);

            const missingKeys = res.missing.map(p => p.key);
            expect(missingKeys).toContain('location');
            expect(missingKeys).toContain('price');
        });

        it('should not mark conflicts as missing', () => {
             const req = createNote([{ key: 'price', operator: 'is', values: ['100'] }]);
             // Offer has price but value mismatch (conflict)
             const off = createNote([{ key: 'price', operator: 'is', values: ['200'] }]);

             const res = engine.calculateMatchScore(req, off);

             expect(res.conflicts.length).toBe(1);
             expect(res.missing.length).toBe(0);
        });

        it('treats currency properties as numeric constraints', () => {
             const req = createNote([{ key: 'rate', operator: 'is', values: ['800'] }]);
             const off = createNote([{ key: 'rate', operator: 'is', values: ['1200'] }]);

             const res = engine.calculateMatchScore(req, off);

             expect(res.conflicts.length).toBe(1);
             expect(res.missing.length).toBe(0);
        });
    });

    describe('Marker properties are excluded from matching', () => {
        it('should not evaluate marker properties as constraints', () => {
            const req = createNote([
                { key: 'intent', operator: 'is', values: ['request'], role: 'marker' },
                { key: 'role', operator: 'is', values: ['Engineer'], role: 'constraint' },
            ]);
            const off = createNote([
                { key: 'intent', operator: 'is', values: ['offer'], role: 'marker' },
                { key: 'role', operator: 'is', values: ['Engineer'], role: 'constraint' },
            ]);

            const res = engine.calculateMatchScore(req, off);

            // intent is a marker, should not be evaluated
            // role matches exactly
            expect(res.matches.length).toBe(1);
            expect(res.matches[0].requestProp.key).toBe('role');
            expect(res.missing.length).toBe(0);
            // Score should be 1.0 (1 constraint matched / 1 required)
            expect(res.score).toBe(1.0);
        });
    });
});

describe('contains operator direction (#67)', () => {
    const engine67 = new MatchEngine(ontology);
    const skillNote = (operator: string, values: string[]) =>
        createNote([{ key: 'skill', operator, values }]);

    it('forward: offer term contains the request phrase', () => {
        const res = engine67.calculateMatchScore(
            skillNote('contains', ['React']),
            skillNote('is', ['React']),
        );
        expect(res.score).toBe(1);
    });

    it('reverse: request fan-out phrase contains the offer term', () => {
        const res = engine67.calculateMatchScore(
            skillNote('contains', ['React developer']),
            skillNote('is', ['React']),
        );
        expect(res.score).toBe(1);
        expect(res.matches.map(m => m.requestProp.key)).toContain('skill');
    });

    it('unrelated offer term does not match', () => {
        const res = engine67.calculateMatchScore(
            skillNote('contains', ['React developer']),
            skillNote('is', ['Python']),
        );
        expect(res.score).toBe(0);
    });
});

describe('same-intent exclusion in match listing (#69)', () => {
    const engine69 = new MatchEngine(ontology);
    let seq = 0;
    const noted = (intent: string | undefined, values: string[], operator = 'is'): Note => ({
        ...createNote([
            ...(intent ? [{ key: 'intent', operator: 'is', values: [intent], role: 'marker' as const }] : []),
            { key: 'skill', operator, values },
        ]),
        id: `noted-${++seq}`,
    });
    const ids = (note: Note, others: Note[]) => findLocalMatches(engine69, note, others, 0.3).map(m => m.note.id);

    it('excludes request/request pairs', () => {
        const req = noted('request', ['React developer'], 'contains');
        const other = noted('request', ['React']);
        expect(ids(req, [other])).toEqual([]);
    });

    it('excludes offer/offer pairs', () => {
        const off = noted('offer', ['React']);
        const other = noted('offer', ['React']);
        expect(ids(off, [other])).toEqual([]);
    });

    it('keeps request/offer pairs', () => {
        const req = noted('request', ['React developer'], 'contains');
        const off = noted('offer', ['React']);
        expect(ids(req, [off]).length).toBe(1);
    });

    it('keeps pairs where either side has no explicit intent', () => {
        const req = noted('request', ['React developer'], 'contains');
        const plain = noted(undefined, ['React']);
        expect(ids(req, [plain]).length).toBe(1);
    });
});
