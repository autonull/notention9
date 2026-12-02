import {describe, expect, it} from 'vitest';
import {MatchEngine} from '../../matching/MatchEngine.js';
import {createNote} from '../../notes/notes.js';
import type {MatchResult} from '../../matching/types.js';
import type {Property} from '../../types/index.js';

const constraint = (key: string, values: string[], extra: Partial<Property> = {}): Property => ({
    key,
    operator: 'is',
    values,
    role: 'constraint',
    ...extra,
});

const fact = (key: string, values: string[]): Property => ({
    key,
    operator: 'is',
    values,
    role: 'fact',
});

const observable = (result: MatchResult) => ({
    summary: result.summary,
    breakdown: result.scoreBreakdown,
    unmet: result.unmet,
    assumptions: result.assumptions,
});

describe('match snapshots', () => {
    const engine = new MatchEngine();

    it('exact result', () => {
        const request = createNote({title: 'Need React', properties: [constraint('skill', ['react'])]});
        const offer = createNote({title: 'React developer', properties: [fact('skill', ['react'])]});

        const result = engine.calculateMatchScore(request, offer);

        expect(result.matches[0]?.details?.type).toBe('exact');
        expect(observable(result)).toMatchInlineSnapshot(`
          {
            "assumptions": [],
            "breakdown": {
              "conflicts": 0,
              "matched": 1,
              "priority": 1,
              "required": 1,
            },
            "summary": "Matched 1 of 1 requirements.",
            "unmet": [],
          }
        `);
    });

    it('fuzzy result', () => {
        const request = createNote({title: 'Need React', properties: [constraint('skill', ['reakt'])]});
        const offer = createNote({title: 'React developer', properties: [fact('skill', ['react'])]});

        const result = engine.calculateMatchScore(request, offer);

        expect(result.matches[0]?.details?.type).toBe('fuzzy');
        expect(result.score).toBeCloseTo(0.8);
        expect(observable(result)).toMatchInlineSnapshot(`
          {
            "assumptions": [],
            "breakdown": {
              "conflicts": 0,
              "matched": 1,
              "priority": 1,
              "required": 1,
            },
            "summary": "Matched 1 of 1 requirements.",
            "unmet": [],
          }
        `);
    });

    it('range result', () => {
        const request = createNote({
            title: 'Budget range',
            properties: [constraint('rate', ['900', '1200'], {operator: 'between'})],
        });
        const offer = createNote({title: 'Rate', properties: [fact('rate', ['1000'])]});

        const result = engine.calculateMatchScore(request, offer);

        expect(result.matches[0]?.details?.type).toBe('range');
        expect(observable(result)).toMatchInlineSnapshot(`
          {
            "assumptions": [],
            "breakdown": {
              "conflicts": 0,
              "matched": 1,
              "priority": 1,
              "required": 1,
            },
            "summary": "Matched 1 of 1 requirements.",
            "unmet": [],
          }
        `);
    });

    it('conflict result', () => {
        const request = createNote({
            title: 'Exclude React',
            properties: [constraint('skill', ['react'], {operator: 'excludes'})],
        });
        const offer = createNote({title: 'React developer', properties: [fact('skill', ['react'])]});

        const result = engine.calculateMatchScore(request, offer);

        expect(result.score).toBe(0);
        expect(observable(result)).toMatchInlineSnapshot(`
          {
            "assumptions": [],
            "breakdown": {
              "conflicts": 1,
              "matched": 0,
              "priority": 1,
              "required": 1,
            },
            "summary": "Matched 0 of 1 requirements.",
            "unmet": [],
          }
        `);
    });

    it('missing result', () => {
        const request = createNote({title: 'Need with budget', properties: [constraint('budget', ['500'])]});
        const offer = createNote({title: 'React developer', properties: [fact('skill', ['react'])]});

        const result = engine.calculateMatchScore(request, offer);

        expect(observable(result)).toMatchInlineSnapshot(`
          {
            "assumptions": [],
            "breakdown": {
              "conflicts": 0,
              "matched": 0,
              "priority": 1,
              "required": 1,
            },
            "summary": "Matched 0 of 1 requirements; missing budget.",
            "unmet": [
              {
                "key": "budget",
                "reason": "Not satisfied by the offer",
              },
            ],
          }
        `);
    });
});
