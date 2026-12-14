import {afterEach, describe, expect, it, vi} from 'vitest';
import {RemoteAIProvider} from '../../../services/ai/RemoteProvider';

// The provider speaks to Gemini through the AI SDK's OpenAI-compatible
// endpoint; the fetch stub asserts that wire shape without any network.
describe('RemoteAIProvider transport', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it('sends an OpenAI chat request to the Gemini compat endpoint and trims the reply', async () => {
        const fetchMock = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
            const body = JSON.parse(String(init?.body ?? '{}')) as {model?: string; messages?: Array<{content?: string}>};
            expect(String(url)).toBe('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions');
            expect(body.model).toBe('gemini-1.5-flash');
            expect(body.messages?.[0]?.content).toBe('say hi');
            expect(new Headers(init?.headers).get('authorization')).toBe('Bearer test-key');
            return new Response(JSON.stringify({
                id: 'chatcmpl-test',
                object: 'chat.completion',
                created: 0,
                model: 'gemini-1.5-flash',
                choices: [{index: 0, message: {role: 'assistant', content: ' hello '}, finish_reason: 'stop'}],
                usage: {prompt_tokens: 1, completion_tokens: 1, total_tokens: 2},
            }), {status: 200, headers: {'content-type': 'application/json'}});
        });
        vi.stubGlobal('fetch', fetchMock);

        const provider = new RemoteAIProvider('test-key', false);
        await expect(provider.generateCompletion('say hi')).resolves.toBe('hello');
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('rejects as not configured without a network call when no key is available', async () => {
        vi.stubEnv('API_KEY', '');
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        const provider = new RemoteAIProvider(undefined, false);
        await expect(provider.generateCompletion('say hi')).rejects.toThrow('AI Provider not configured');
        expect(fetchMock).not.toHaveBeenCalled();
    });
});
