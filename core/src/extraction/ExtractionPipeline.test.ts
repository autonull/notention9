import { describe, it, expect } from 'vitest';
import {
    getStagePriority,
    getStageConfidence,
    EXTRACTION_STAGE_PRIORITIES,
    EXTRACTION_STAGE_CONFIDENCE,
    DEFAULT_EXTRACTION_OPTIONS,
    alignToOntology,
    explainAlignment,
} from './ExtractionPipeline.js';
import type { OntologyNode, Property } from '../types/index.js';
import { FuzzyStage } from './stages/fuzzy.js';
import { PropertyExtractor } from '../notes/propertyExtractor/PropertyExtractor.js';
import { DEFAULT_ONTOLOGY } from '../ontology/ontology.default.js';

const MOCK_ONTOLOGY: OntologyNode[] = [
    {
        id: 'test',
        label: 'Test',
        attributes: {
            budget: { type: 'number', operators: { real: ['is', 'less than', 'greater than'], imaginary: [] } },
            deadline: { type: 'date', operators: { real: ['is', 'before', 'after'], imaginary: [] } },
            status: { type: 'enum', operators: { real: ['is', 'is not'], imaginary: [] }, options: ['active', 'done'] },
            price: { type: 'number', operators: { real: ['is', 'less than', 'greater than'], imaginary: [] } },
        },
    },
];

describe('ExtractionPipeline', () => {
    describe('stage priorities', () => {
        it('returns correct priority for each stage', () => {
            expect(getStagePriority('deterministic')).toBe(10);
            expect(getStagePriority('pattern')).toBe(20);
            expect(getStagePriority('ai')).toBe(30);
            expect(getStagePriority('fuzzy')).toBe(40);
        });

        it('returns default priority for unknown stage', () => {
            expect(getStagePriority('unknown' as any)).toBe(50);
        });

        it('EXTRACTION_STAGE_PRIORITIES has correct values', () => {
            expect(EXTRACTION_STAGE_PRIORITIES.deterministic).toBe(10);
            expect(EXTRACTION_STAGE_PRIORITIES.pattern).toBe(20);
            expect(EXTRACTION_STAGE_PRIORITIES.ai).toBe(30);
            expect(EXTRACTION_STAGE_PRIORITIES.fuzzy).toBe(40);
        });
    });

    describe('stage confidence', () => {
        it('returns correct confidence for each stage', () => {
            expect(getStageConfidence('deterministic')).toBe(0.95);
            expect(getStageConfidence('pattern')).toBe(0.85);
            expect(getStageConfidence('ai')).toBe(0.8);
            expect(getStageConfidence('fuzzy')).toBe(0.6);
        });

        it('returns default confidence for unknown stage', () => {
            expect(getStageConfidence('unknown' as any)).toBe(0.5);
        });

        it('EXTRACTION_STAGE_CONFIDENCE has correct values', () => {
            expect(EXTRACTION_STAGE_CONFIDENCE.deterministic).toBe(0.95);
            expect(EXTRACTION_STAGE_CONFIDENCE.pattern).toBe(0.85);
            expect(EXTRACTION_STAGE_CONFIDENCE.ai).toBe(0.8);
            expect(EXTRACTION_STAGE_CONFIDENCE.fuzzy).toBe(0.6);
        });
    });

    describe('DEFAULT_EXTRACTION_OPTIONS', () => {
        it('has all expected options', () => {
            expect(DEFAULT_EXTRACTION_OPTIONS.intents).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.patterns).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.ontologyKeys).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.fuzzy).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.price).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.dates).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.roles).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.ranges).toBe(true);
            expect(DEFAULT_EXTRACTION_OPTIONS.maxProperties).toBe(50);
            expect(DEFAULT_EXTRACTION_OPTIONS.fuzzyThreshold).toBe(0.8);
        });
    });

    describe('alignToOntology', () => {
        it('extracts properties from text and aligns to ontology', () => {
            const text = 'I need a $100 budget and $50 price';
            const aligned = alignToOntology(text, MOCK_ONTOLOGY);

            // Debug: log extracted properties
            console.log('Extracted properties:', aligned.map(p => p.key));
            
            expect(aligned.length).toBeGreaterThan(0);
            const budgetProp = aligned.find(p => p.key === 'budget');
            expect(budgetProp).toBeDefined();
        });

        it('preserves property values and confidence', () => {
            const text = 'budget $100';
            const aligned = alignToOntology(text, MOCK_ONTOLOGY);

            const budgetProp = aligned.find(p => p.key === 'budget');
            expect(budgetProp).toBeDefined();
            expect(budgetProp?.values).toEqual(['100']);
            expect(budgetProp?.confidence).toBeGreaterThan(0);
        });

        it('handles empty text', () => {
            const aligned = alignToOntology('', MOCK_ONTOLOGY);
            expect(aligned).toEqual([]);
        });

        it('handles empty ontology', () => {
            const text = 'budget under 100';
            const aligned = alignToOntology(text, []);
            // Should still extract but not align to ontology
            expect(Array.isArray(aligned)).toBe(true);
        });
    });

    describe('explainAlignment', () => {
        it('explains how properties were matched', () => {
            const properties: Property[] = [
                { key: 'budget', operator: 'less than', values: ['100'], confidence: 0.8, provenance: 'deterministic' },
                { key: 'deadline', operator: 'is', values: ['2024-12-31'], confidence: 0.7, provenance: 'pattern' },
            ];

            const text = 'I need a budget under 100 by end of year';
            const explanations = explainAlignment(text, properties);

            expect(explanations).toHaveLength(2);
            expect(explanations[0].property.key).toBe('budget');
            expect(explanations[0].matchedBy).toBeDefined();
            expect(explanations[1].property.key).toBe('deadline');
        });

        it('handles empty properties', () => {
            const explanations = explainAlignment('some text', []);
            expect(explanations).toEqual([]);
        });

        it('handles empty text', () => {
            const properties: Property[] = [
                { key: 'budget', operator: 'less than', values: ['100'], confidence: 0.8, provenance: 'deterministic' },
            ];

            const explanations = explainAlignment('', properties);
            expect(explanations).toHaveLength(1);
        });
    });
});

describe('fuzzy extraction hygiene (#64)', () => {
    const ontology: OntologyNode[] = [{
        id: 'test',
        label: 'Test',
        attributes: {
            location: { type: 'geo', description: 'Where it happens', operators: { real: ['is'], imaginary: [] } },
            remote: { type: 'boolean', description: 'Remote or on-site', operators: { real: ['is'], imaginary: [] } },
            batteryLife: { type: 'number', description: 'Budget of hours', operators: { real: ['is'], imaginary: [] } },
        },
    }];

    it('variant spelling yields a contains property; exact key word does not', () => {
        const properties = new FuzzyStage().extract('remote welcome loca Berlin', ontology);
        expect(properties).toEqual([
            expect.objectContaining({ key: 'location', operator: 'contains', values: ['Berlin'] }),
        ]);
    });

    it('description-only words yield no properties', () => {
        const properties = new FuzzyStage().extract('Budget hours flexible', ontology);
        expect(properties.some(p => p.key === 'batteryLife')).toBe(false);
    });

    it('plain-English need extracts no spurious fuzzy properties', async () => {
        const properties = await new PropertyExtractor(DEFAULT_ONTOLOGY).extract(
            'Looking for a React developer in Berlin. Two weeks of work, flexible hours. Budget between 900 and 1200 USD, remote welcome.',
        );
        expect(properties.some(p => p.key === 'batteryLife')).toBe(false);
        expect(properties.some(p => p.key === 'remote')).toBe(false);
        expect(properties).toEqual(expect.arrayContaining([
            expect.objectContaining({ key: 'intent', values: ['request'] }),
            expect.objectContaining({ key: 'price', operator: 'between', values: ['900', '1200'] }),
        ]));
    });
});

describe('budget range extraction (#72)', () => {
    it('budget between X and Y emits budget between, not is upper bound', async () => {
        const properties = await new PropertyExtractor(DEFAULT_ONTOLOGY).extract(
            'Looking for a React developer in Berlin. Budget between 900 and 1200 USD, remote welcome.',
        );
        expect(properties).toEqual(expect.arrayContaining([
            expect.objectContaining({ key: 'budget', operator: 'between', values: ['900', '1200'] }),
            expect.objectContaining({ key: 'price', operator: 'between', values: ['900', '1200'] }),
        ]));
        expect(properties.some(p => p.key === 'budget' && p.operator === 'is')).toBe(false);
    });

    it('budget X to Y USD emits budget and price between', async () => {
        const properties = await new PropertyExtractor(DEFAULT_ONTOLOGY).extract(
            'Budget 900 to 1200 USD for two weeks of React work.',
        );
        expect(properties).toEqual(expect.arrayContaining([
            expect.objectContaining({ key: 'budget', operator: 'between', values: ['900', '1200'] }),
            expect.objectContaining({ key: 'price', operator: 'between', values: ['900', '1200'] }),
        ]));
    });

    it('single budget amount stays exact', async () => {
        const properties = await new PropertyExtractor(DEFAULT_ONTOLOGY).extract(
            'Budget: 1200 USD for a React developer.',
        );
        expect(properties).toEqual(expect.arrayContaining([
            expect.objectContaining({ key: 'budget', operator: 'is', values: ['1200'] }),
        ]));
    });
});

describe('budget comparative extraction (#73)', () => {
    it('budget under X emits budget less than, not is', async () => {
        const properties = await new PropertyExtractor(DEFAULT_ONTOLOGY).extract(
            'Budget under 900 USD, React developer needed in Berlin.',
        );
        expect(properties).toEqual(expect.arrayContaining([
            expect.objectContaining({ key: 'budget', operator: 'less than', values: ['900'] }),
        ]));
        expect(properties.some(p => p.key === 'budget' && p.operator === 'is')).toBe(false);
    });

    it('budget over X emits budget greater than, not is', async () => {
        const properties = await new PropertyExtractor(DEFAULT_ONTOLOGY).extract(
            'Budget over 900 USD, React developer needed.',
        );
        expect(properties).toEqual(expect.arrayContaining([
            expect.objectContaining({ key: 'budget', operator: 'greater than', values: ['900'] }),
        ]));
        expect(properties.some(p => p.key === 'budget' && p.operator === 'is')).toBe(false);
    });
});
