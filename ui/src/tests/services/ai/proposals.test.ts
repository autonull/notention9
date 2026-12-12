import {describe, expect, it} from 'vitest';
import {confidenceFor, proposeProperties, roleFor, sourceSpanFor} from '../../../services/ai/proposals';
import {LocalAIProvider} from '../../../services/ai/LocalProvider';
import type {OntologyNode, Property} from '@notention/core';

describe('proposeProperties', () => {
    const provider = new LocalAIProvider();
    const ontology: OntologyNode[] = [
        {
            id: 'root',
            label: 'Root',
            attributes: {
                rate: {type: 'number', description: 'Rate', operators: {real: ['is'], imaginary: []}}
            },
            children: []
        }
    ];

    it('returns structured properties with a confidence and a source', async () => {
        const proposals = await proposeProperties(provider, 'Looking for a React developer, budget under 900 USD', ontology);

        expect(proposals.length).toBeGreaterThan(0);
        proposals.forEach(proposal => {
            expect(proposal.property.key).toBeTruthy();
            expect(proposal.property.values.length).toBeGreaterThan(0);
            expect(proposal.confidence).toBeGreaterThan(0);
            expect(proposal.confidence).toBeLessThanOrEqual(1);
            expect(proposal.source).toBe('heuristic');
            expect(proposal.role).toMatch(/^(fact|constraint)$/);
        });
        expect(proposals.some(proposal => proposal.sourceSpan)).toBe(true);
    });

    it('lets the same sentence propose a fact or a requirement', () => {
        const property: Property = {key: 'role', operator: 'is', values: ['React developer']};
        expect(roleFor('I am a React developer', property)).toBe('fact');
        expect(roleFor('I need a React developer', property)).toBe('constraint');
        expect(sourceSpanFor('I need a React developer', property)).toEqual({
            start: 9, end: 24, text: 'React developer',
        });
    });

    it('finds spans case-insensitively and never falls back to the key', () => {
        const property: Property = {key: 'skill', operator: 'contains', values: ['react developer']};
        expect(sourceSpanFor('I need a React Developer', property)).toEqual({
            start: 9, end: 24, text: 'react developer',
        });
        expect(sourceSpanFor('I need a React Developer', {key: 'skill', operator: 'is', values: ['Python']})).toBeUndefined();
    });

    it('rates a known ontology key above an unknown key', () => {
        expect(confidenceFor('rate', ontology)).toBeGreaterThan(confidenceFor('made-up-key', ontology));
    });
});
