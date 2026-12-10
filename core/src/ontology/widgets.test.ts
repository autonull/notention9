import { describe, expect, it } from 'vitest';
import { buildWidgetMetadata, WIDGET_MAPPING } from './widgets.js';
import { DEFAULT_ONTOLOGY } from './domains.js';
import type { OntologyAttribute, OntologyNode } from '../types/index.js';

const attributeTypes = (nodes: readonly OntologyNode[]): string[] => [
    ...new Set(nodes.flatMap(node => [
        ...Object.values(node.attributes ?? {}).map(a => a.type),
        ...attributeTypes(node.children ?? []),
    ])),
];

describe('widget mapping (§3.6)', () => {
    it('maps boolean attributes to the toggle widget', () => {
        const attribute = { type: 'boolean' } as OntologyAttribute;
        expect(buildWidgetMetadata(attribute).type).toBe('toggle');
    });

    it('maps relationship attributes to the contact selector', () => {
        const attribute = { type: 'relationship' } as OntologyAttribute;
        expect(buildWidgetMetadata(attribute).type).toBe('contact-selector');
    });

    it('covers every attribute type used by the default ontology', () => {
        const unmapped = attributeTypes(DEFAULT_ONTOLOGY).filter(t => !(t in WIDGET_MAPPING));
        expect(unmapped).toEqual([]);
    });
});
