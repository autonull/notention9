import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {getInferenceRouter, initializeAI} from '../../../services/ai/init';

describe('initializeAI provider preference (#101)', () => {
    beforeEach(() => {
        // Capability probes must never reach the network in tests.
        vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline in test')));
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        for (const name of ['heuristic', 'webllm', 'gemini']) {
            getInferenceRouter().unregisterProvider(name);
        }
    });

    it('ranks Gemini below the local model (priority 1) and above heuristic last resort (2)', async () => {
        await initializeAI({remoteApiKey: 'test-key', enableRemote: true, enableWebLLM: false, enableHeuristic: true});
        const providers = getInferenceRouter().getAvailableProviders();
        expect(providers.map(p => [p.name, p.priority])).toEqual([['gemini', 1], ['heuristic', 2]]);
    });

    it('does not register Gemini when remote is not enabled', async () => {
        await initializeAI({remoteApiKey: 'test-key', enableRemote: false, enableWebLLM: false, enableHeuristic: true});
        expect(getInferenceRouter().getAvailableProviders().map(p => p.name)).toEqual(['heuristic']);
    });
});
