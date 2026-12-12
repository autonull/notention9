import {describe, expect, it} from 'vitest';
import {InferenceRouter} from '../../../services/ai/inference';
import {LocalAIProvider} from '../../../services/ai/LocalProvider';
import {DEFAULT_ONTOLOGY} from '@notention/core';

describe('InferenceRouter.alignToOntology', () => {
    it('preserves the between operator instead of repairing it to is (#65)', async () => {
        const router = new InferenceRouter();
        router.registerProvider(new LocalAIProvider(), {
            name: 'Local (Heuristic)',
            kind: 'heuristic',
            priority: 1,
            capabilities: {
                structuredOutput: false,
                maxContextTokens: 4096,
                supportsTools: false,
                supportsImages: false,
                streaming: false,
            },
        });

        const result = await router.alignToOntology('Budget between 900 and 1200 USD', DEFAULT_ONTOLOGY);

        expect(result.error).toBeNull();
        expect(result.data).toEqual(expect.arrayContaining([
            expect.objectContaining({key: 'price', operator: 'between', values: ['900', '1200']}),
        ]));
    });
});
