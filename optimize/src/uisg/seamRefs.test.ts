import { describe, expect, it } from 'vitest';
import {
    mappedWidgetTypes,
    ontologyAttributeTypes,
    unmappedWidgetTypes,
    validateSeamRefs,
    type SeamDefLike,
    type StrategyLike,
} from './seamRefs.js';
import type { UisgGraph } from './types.js';

const graph = {
    nodes: [
        { id: 'surface.notesview', type: 'surface', component: 'NotesView' },
        { id: 'surface.quickcapture', type: 'surface', component: 'QuickCapture' },
    ],
} as unknown as UisgGraph;

const seams: SeamDefLike[] = [
    { id: 'capture-0', components: ['QuickCapture', 'PropertyForm'] },
    { id: 'layout-0', components: ['NotesView', 'ArrangeMenu'] },
];
const strategies: StrategyLike[] = [
    { id: 'quick-capture', seamId: 'capture-0', componentName: 'QuickCapture' },
    { id: 'property-form', seamId: 'capture-0', componentName: 'PropertyForm' },
];

describe('validateSeamRefs (§3.6)', () => {
    it('resolves seam components via surface or strategy components', () => {
        const issues = validateSeamRefs(graph, seams, strategies);
        expect(issues).toEqual([
            'seam layout-0: component ArrangeMenu is neither a graph surface component nor a strategy component',
        ]);
    });

    it('flags strategies naming unknown seams and unlisted components', () => {
        const bad: StrategyLike[] = [
            { id: 'ghost', seamId: 'nope-0', componentName: 'QuickCapture' },
            { id: 'misplaced', seamId: 'layout-0', componentName: 'QuickCapture' },
        ];
        const issues = validateSeamRefs(graph, seams, [...strategies, ...bad]);
        expect(issues).toContain('strategy ghost: seamId nope-0 names no seam definition');
        expect(issues).toContain('strategy misplaced: component QuickCapture not listed in seam layout-0 components');
    });

    it('passes when every seam component resolves to a surface', () => {
        const full = {
            nodes: [
                ...graph.nodes,
                { id: 'surface.arrange-menu', type: 'surface', component: 'ArrangeMenu' },
            ],
        } as unknown as UisgGraph;
        expect(validateSeamRefs(full, seams, strategies)).toEqual([]);
    });
});

describe('ontology widget refs (§3.6)', () => {
    it('collects distinct attribute types across the node tree', () => {
        const types = ontologyAttributeTypes([
            { attributes: { a: { type: 'string' }, b: { type: 'boolean' } } },
            { attributes: { c: { type: 'string' } }, children: [{ attributes: { d: { type: 'geo' } } }] },
        ]);
        expect(types).toEqual(['boolean', 'geo', 'string']);
    });

    it('parses WIDGET_MAPPING keys from source', () => {
        const source = `export const WIDGET_MAPPING: Record<string, WidgetType> = {\n    'string': WidgetType.textInput,\n    'boolean': WidgetType.toggle\n};`;
        expect(mappedWidgetTypes(source)).toEqual(['boolean', 'string']);
    });

    it('reports unmapped attribute types sorted', () => {
        expect(unmappedWidgetTypes(['string', 'boolean', 'geo'], ['string'])).toEqual(['boolean', 'geo']);
    });
});
