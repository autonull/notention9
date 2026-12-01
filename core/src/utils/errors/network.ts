import { NotentionError, type ErrorFix } from './base.js';

export class NetworkError extends NotentionError {
    constructor(
        message: string,
        public readonly url?: string,
        public readonly statusCode?: number,
        context?: Record<string, unknown>
    ) {
        super(message, context);
        this.name = 'NetworkError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Restore network connectivity',
            steps: [
                'Check your internet connection',
                this.url ? `Verify "${this.url}" is reachable` : 'Verify the relay endpoint is reachable',
                'Retry the operation',
            ],
            autoFixable: false,
        };
    }
}

export class NetworkTimeoutError extends NetworkError {
    constructor(url: string, timeoutMs: number) {
        super(`Request to '${url}' timed out after ${timeoutMs}ms`, url, 408, { timeoutMs });
        this.name = 'NetworkTimeoutError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Retry, or use a faster relay',
            steps: [
                `Check your connection to "${this.url}"`,
                'Retry the request',
                'Switch to another relay if the timeout persists',
            ],
            autoFixable: true,
        };
    }
}

export class NetworkOfflineError extends NetworkError {
    constructor(message: string = 'Network is offline') {
        super(message, undefined, 0);
        this.name = 'NetworkOfflineError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Reconnect to the network',
            steps: ['Check your internet connection', 'Changes stay local until you reconnect', 'Retry once online'],
            autoFixable: false,
        };
    }
}
