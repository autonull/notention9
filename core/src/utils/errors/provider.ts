import { NotentionError, type ErrorFix } from './base.js';

export class ProviderError extends NotentionError {
    constructor(
        message: string,
        public readonly providerId: string,
        public readonly operation: string,
        context?: Record<string, unknown>
    ) {
        super(message, context);
        this.name = 'ProviderError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Check the "${this.providerId}" provider`,
            steps: [
                `Verify the "${this.providerId}" configuration in Settings → AI`,
                'Retry the operation',
                'Switch to a local provider if the service is unavailable',
            ],
            autoFixable: false,
        };
    }
}

export class ProviderNotConfiguredError extends ProviderError {
    constructor(
        providerId: string,
        public readonly missingConfig: string[]
    ) {
        super(
            `Provider '${providerId}' not configured: missing ${missingConfig.join(', ')}`,
            providerId,
            'configure'
        );
        this.name = 'ProviderNotConfiguredError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Configure provider "${this.providerId}"`,
            steps: [
                'Open Settings → AI Assistant',
                `Provide: ${this.missingConfig.join(', ')}`,
                'Save and retry',
            ],
            autoFixable: false,
        };
    }
}

export class ProviderQuotaExceededError extends ProviderError {
    constructor(
        providerId: string,
        quota: string,
        public readonly retryAfter?: number
    ) {
        super(
            `Provider '${providerId}' quota exceeded: ${quota}`,
            providerId,
            'execute',
            { retryAfter }
        );
        this.name = 'ProviderQuotaExceededError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Wait for the "${this.providerId}" quota to reset`,
            steps: [
                this.retryAfter ? `Retry in ${this.retryAfter}s` : 'Retry later',
                'Reduce request volume',
                'Use a local provider meanwhile',
            ],
            autoFixable: false,
        };
    }
}

export class ProviderTimeoutError extends ProviderError {
    constructor(
        providerId: string,
        public readonly timeoutMs: number
    ) {
        super(
            `Provider '${providerId}' timed out after ${timeoutMs}ms`,
            providerId,
            'execute',
            { timeoutMs }
        );
        this.name = 'ProviderTimeoutError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Retry the provider request',
            steps: [
                'Retry the operation',
                'Shorten the prompt to reduce latency',
                'Switch to a faster or local provider',
            ],
            autoFixable: true,
        };
    }
}

export class ProviderModelError extends ProviderError {
    constructor(
        providerId: string,
        public readonly model: string,
        message: string
    ) {
        super(
            `Provider '${providerId}' model '${model}' error: ${message}`,
            providerId,
            'execute',
            { model }
        );
        this.name = 'ProviderModelError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Fix the model "${this.model}" selection`,
            steps: [
                `Check that model "${this.model}" is available for "${this.providerId}"`,
                'Select a supported model in Settings → AI',
                'Retry the operation',
            ],
            autoFixable: false,
        };
    }
}
