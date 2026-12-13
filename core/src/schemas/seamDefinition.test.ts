import {describe, expect, it} from 'vitest';
import {seamDefinitionSchema} from './seamDefinition.js';

const renderSeam = {
    id: 'render-0',
    name: 'Render',
    description: 'Metaphor rendering interface: a note rendered through a UI metaphor',
    role: 'render',
    propsShape: {note: 'Note', metaphor: 'UIMetaphor'},
    components: ['MetaphorRenderer'],
    paramSpec: {},
    evaluator: {type: 'custom', metrics: [], primaryMetric: ''},
    governanceLevel: 'config',
    evidenceClasses: ['measured', 'observed'],
    version: '1.0.0',
    createdAt: '2026-12-09T22:32:05.248Z',
    updatedAt: '2026-12-09T22:32:05.248Z',
};

describe('seamDefinitionSchema role', () => {
    it('accepts the render role used by the render-0 seam', () => {
        expect(seamDefinitionSchema.safeParse(renderSeam).success).toBe(true);
    });

    it('rejects unknown roles', () => {
        expect(seamDefinitionSchema.safeParse({...renderSeam, role: 'bogus'}).success).toBe(false);
    });
});
