import type {OntologyNode, Property, PropertyRole} from '@notention/core';
import {findAttributeDefInTree} from '@notention/core';
import type {AIProvider, PropertyProposal, PropertySourceSpan} from './types';

const ONTOLOGY_CONFIDENCE = 0.85;
const UNKNOWN_KEY_CONFIDENCE = 0.6;
const FACT_CUES = /\b(?:i am|i have|i'm|we are|we have|based in|works? (?:as|at)|is a|are a)\b/i;
const CONSTRAINT_CUES = /\b(?:need|needs|looking for|want|wants?|require|requires?|must|should|up to|under|before|after|within)\b/i;

/**
 * Confidence is estimated from ontology coverage: a key the ontology already
 * knows is a safer proposal than a key invented from the text.
 */
export const confidenceFor = (key: string, ontology: OntologyNode[]): number =>
    findAttributeDefInTree(key, ontology) ? ONTOLOGY_CONFIDENCE : UNKNOWN_KEY_CONFIDENCE;

export const roleFor = (text: string, property: Property): PropertyRole => {
    if (property.role && property.role !== 'marker') return property.role;
    const sentence = text.trim();
    if (FACT_CUES.test(sentence) && !CONSTRAINT_CUES.test(sentence)) return 'fact';
    return 'constraint';
};

export const sourceSpanFor = (text: string, property: Property): PropertySourceSpan | undefined => {
    // Case-insensitive grounding in the source text. No value match means
    // no span: falling back to the key word would point the user at text
    // that does not support the proposal (#65).
    const lowerText = text.toLowerCase();
    for (const value of property.values) {
        if (!value) continue;
        const start = lowerText.indexOf(value.toLowerCase());
        if (start >= 0) return { start, end: start + value.length, text: value };
    }
    return undefined;
};

/**
 * Turn free text into structured property proposals.
 * The provider stays behind its interface; no component sees bracket syntax.
 */
export const proposeProperties = async (
    provider: AIProvider,
    text: string,
    ontology: OntologyNode[]
): Promise<PropertyProposal[]> => {
    const properties = await provider.alignToOntology(text, ontology);

    return properties.map(property => ({
        property,
        confidence: confidenceFor(property.key, ontology),
        source: provider.kind,
        role: roleFor(text, property),
        sourceSpan: sourceSpanFor(text, property),
    }));
};
