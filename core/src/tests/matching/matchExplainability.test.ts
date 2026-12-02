import {describe, expect, it} from 'vitest';
import {MatchEngine} from '../../matching/MatchEngine.js';
import {createNote} from '../../notes/notes.js';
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

describe('match explainability', () => {
    const engine = new MatchEngine();
    const request = createNote({
        title: 'Need a React developer',
        properties: [constraint('skill', ['react']), constraint('budget', ['500'])],
    });
    const offer = createNote({
        title: 'React developer',
        properties: [fact('skill', ['react'])],
    });

    it('summarizes matched, missing, and required counts without expanding', () => {
        const result = engine.calculateMatchScore(request, offer);

        expect(result.scoreBreakdown).toEqual({matched: 1, required: 2, conflicts: 0, priority: 1});
        expect(result.provenance).toBe('deterministic');
        expect(result.summary).toBe('Matched 1 of 2 requirements; missing budget.');
    });

    it('reports unmet requirements with a reason', () => {
        const result = engine.calculateMatchScore(request, offer);

        expect(result.unmet).toEqual([{key: 'budget', reason: 'Not satisfied by the offer'}]);
        expect(result.assumptions).toEqual([]);
    });

    it('reports inferred properties as assumptions', () => {
        const inferred = createNote({
            title: 'Need a React developer',
            properties: [
                constraint('skill', ['react']),
                constraint('location', ['Berlin'], {provenance: 'inferred', confidence: 0.6}),
            ],
        });

        const result = engine.calculateMatchScore(inferred, offer);

        expect(result.assumptions).toEqual([{key: 'location', value: 'Berlin', confidence: 0.6, source: 'inferred'}]);
        expect(result.unmet).toEqual([]);
        expect(result.summary).toContain('assumed location from inferred');
    });
});
