import {LocalAIProvider} from './LocalProvider';
import {RemoteAIProvider, isGeminiApiKeyAvailable} from './RemoteProvider';
import {DEFAULT_WEBLLM_MODEL_ID} from './models';
import {inferenceRouter, type ProviderConfig, type ModelCapabilities} from './inference';

const HEURISTIC_CAPABILITIES: ModelCapabilities = {
    structuredOutput: false,
    maxContextTokens: Infinity,
    supportsTools: false,
    supportsImages: false,
    streaming: false,
};

const REMOTE_CAPABILITIES: ModelCapabilities = {
    structuredOutput: true,
    maxContextTokens: 1000000,
    supportsTools: true,
    supportsImages: true,
    streaming: true,
};

const LOCAL_MODEL_CAPABILITIES: ModelCapabilities = {
    structuredOutput: true,
    maxContextTokens: 4096,
    supportsTools: false,
    supportsImages: false,
    streaming: false,
};

export interface AIInitOptions {
    remoteApiKey?: string | undefined;
    webllmModelId?: string | undefined;
    enableRemote?: boolean | undefined;
    enableWebLLM?: boolean | undefined;
    enableHeuristic?: boolean | undefined;
    piiRedactionEnabled?: boolean | undefined;
    piiOverrideEnabled?: boolean | undefined;
}

/** Signature of the provider set a configuration asks for. */
function configSignature(options: AIInitOptions): string {
    return JSON.stringify([
        options.remoteApiKey ?? '',
        options.webllmModelId ?? DEFAULT_WEBLLM_MODEL_ID,
        options.enableRemote ?? true,
        options.enableWebLLM ?? true,
        options.enableHeuristic ?? true,
        options.piiRedactionEnabled ?? true,
        options.piiOverrideEnabled ?? false,
    ]);
}

let appliedSignature: string | null = null;
let pendingInit: Promise<void> = Promise.resolve();

/**
 * Register the AI providers for a configuration.
 * Idempotent: repeated calls with an equivalent configuration are no-ops, so
 * components that each initialize AI do not re-probe capabilities or re-log.
 */
export function initializeAI(options: AIInitOptions = {}): Promise<void> {
    const signature = configSignature(options);
    if (signature === appliedSignature) return pendingInit;

    pendingInit = pendingInit.then(async () => {
        if (signature === appliedSignature) return;
        await applyProviders(options);
        appliedSignature = signature;
    });

    return pendingInit;
}

async function applyProviders(options: AIInitOptions): Promise<void> {
    const {
        remoteApiKey,
        webllmModelId = DEFAULT_WEBLLM_MODEL_ID,
        enableRemote = true,
        enableWebLLM = true,
        enableHeuristic = true,
        piiRedactionEnabled = true,
        piiOverrideEnabled = false,
    } = options;

    const enabled = new Set<string>();

    // 1. Heuristic (deterministic rules) - always available, lowest priority (fallback)
    if (enableHeuristic) {
        const heuristicProvider = new LocalAIProvider();
        inferenceRouter.registerProvider(heuristicProvider, {
            name: 'heuristic',
            kind: 'heuristic',
            capabilities: HEURISTIC_CAPABILITIES,
            priority: 2, // Lowest priority = last resort
        });
        enabled.add('heuristic');
    }

    // 2. WebLLM (in-browser local model) - smallest model, tried first (#101)
    // Loaded dynamically: the LLM is optional and must not cost startup bandwidth.
    if (enableWebLLM) {
        try {
            const {WebLLMProvider} = await import('./WebLLMProvider');
            const webllmProvider = new WebLLMProvider(webllmModelId);
            // Test if WebGPU is available
            if (typeof navigator !== 'undefined' && navigator.gpu) {
                inferenceRouter.registerProvider(webllmProvider, {
                    name: 'webllm',
                    kind: 'local-model',
                    capabilities: LOCAL_MODEL_CAPABILITIES,
                    priority: 0, // First: smallest local model (#101)
                });
                enabled.add('webllm');
            } else {
                console.warn('WebGPU not available, skipping WebLLM provider');
            }
        } catch (e) {
            console.warn('Failed to initialize WebLLM:', e);
        }
    }

    // 3. Remote (Gemini) - user-selected option, ranked below the local model (#101)
    if (enableRemote && isGeminiApiKeyAvailable(remoteApiKey)) {
        const remoteProvider = new RemoteAIProvider(remoteApiKey, piiRedactionEnabled, piiOverrideEnabled);
        inferenceRouter.registerProvider(remoteProvider, {
            name: 'gemini',
            kind: 'remote',
            capabilities: REMOTE_CAPABILITIES,
            priority: 1, // Below WebLLM: no preference over other models (#101)
        });
        enabled.add('gemini');
    } else if (enableRemote) {
        console.warn('Gemini API key not available, skipping remote provider');
    }

    // Drop providers that the current configuration no longer enables
    for (const name of ['heuristic', 'webllm', 'gemini']) {
        if (!enabled.has(name)) inferenceRouter.unregisterProvider(name);
    }

    // Probe capabilities for all registered providers
    for (const config of inferenceRouter.getAvailableProviders()) {
        const provider = (inferenceRouter as any).providers.get(config.name);
        if (provider) {
            const capabilities = await inferenceRouter.probeCapabilities(provider);
            config.capabilities = {...config.capabilities, ...capabilities};
        }
    }

    console.log('AI providers initialized:', inferenceRouter.getAvailableProviders().map(p => `${p.name}(${p.kind}) priority:${p.priority}`));
}

export function getInferenceRouter() {
    return inferenceRouter;
}

export {inferenceRouter} from './inference';
export type {InferenceResult, InferenceOptions, ModelCapabilities, ProviderConfig} from './inference';
export type {AIProvider, ProviderKind, InferredAttribute, PropertyProposal} from './types';