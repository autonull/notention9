/** WebLLM model catalogue, kept free of the web-llm runtime so settings load lazily.
 *  Ordered smallest-first: the default is the smallest model, for older
 *  equipment (#101). */
export const AVAILABLE_MODELS = [
    {id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', label: 'Llama 3.2 1B (Smallest)'},
    {id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', label: 'Llama 3.2 3B (Balanced)'},
    {id: 'RedPajama-INCITE-Chat-3B-v1-q4f16_1-MLC', label: 'RedPajama 3B'},
];

export const DEFAULT_WEBLLM_MODEL_ID = AVAILABLE_MODELS[0]?.id ?? '';

export type AIProviderSelection = 'remote' | 'webllm';

/** Resolve stored settings to a provider selection (#101): the remote
 *  (Gemini) provider is used only when the user explicitly selects it —
 *  legacy wizard values 'gemini'/'openai' count as remote — and every
 *  other value (including unset and 'local') defaults to the local path. */
export const resolveAIProvider = (aiProvider?: string): AIProviderSelection =>
    aiProvider === 'remote' || aiProvider === 'gemini' || aiProvider === 'openai' ? 'remote' : 'webllm';
