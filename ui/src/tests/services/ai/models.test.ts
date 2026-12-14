import {describe, expect, it} from 'vitest';
import {AVAILABLE_MODELS, DEFAULT_WEBLLM_MODEL_ID, resolveAIProvider} from '../../../services/ai/models';

describe('model catalogue (#101)', () => {
    it('orders models smallest-first and defaults to the smallest', () => {
        expect(AVAILABLE_MODELS.map(m => m.id)).toEqual([
            'Llama-3.2-1B-Instruct-q4f16_1-MLC',
            'Llama-3.2-3B-Instruct-q4f16_1-MLC',
            'RedPajama-INCITE-Chat-3B-v1-q4f16_1-MLC',
        ]);
        expect(DEFAULT_WEBLLM_MODEL_ID).toBe('Llama-3.2-1B-Instruct-q4f16_1-MLC');
    });

    it('resolves remote only on explicit remote selection (incl. legacy wizard values)', () => {
        expect(resolveAIProvider('remote')).toBe('remote');
        expect(resolveAIProvider('gemini')).toBe('remote');
        expect(resolveAIProvider('openai')).toBe('remote');
        expect(resolveAIProvider('webllm')).toBe('webllm');
        expect(resolveAIProvider('local')).toBe('webllm');
        expect(resolveAIProvider(undefined)).toBe('webllm');
        expect(resolveAIProvider('')).toBe('webllm');
    });
});
