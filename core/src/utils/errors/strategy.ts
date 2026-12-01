import { NotentionError, type ErrorFix } from './base.js';

export class StrategyError extends NotentionError {
    constructor(
        message: string,
        public readonly strategyId?: string,
        public readonly seamId?: string,
        context?: Record<string, unknown>
    ) {
        super(message, context);
        this.name = 'StrategyError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Review the strategy configuration',
            steps: [
                this.strategyId ? `Check strategy "${this.strategyId}"` : 'Check the strategy',
                'Confirm the input notes have the required properties',
                'Retry the operation',
            ],
            autoFixable: false,
        };
    }
}

export class StrategyNotFoundError extends StrategyError {
    constructor(seamId: string, strategyId: string) {
        super(`Strategy '${strategyId}' not found for seam '${seamId}'`, strategyId, seamId);
        this.name = 'StrategyNotFoundError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Register or select an available strategy',
            steps: [
                `Check that strategy "${this.strategyId}" is registered for seam "${this.seamId}"`,
                'Choose another strategy for this seam',
                'Retry the operation',
            ],
            autoFixable: false,
        };
    }
}

export class StrategyExecutionError extends StrategyError {
    constructor(
        message: string,
        strategyId: string,
        public readonly originalError: Error,
        seamId?: string
    ) {
        super(message, strategyId, seamId, { cause: originalError });
        this.name = 'StrategyExecutionError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Fix the strategy input and retry',
            steps: [
                `Inspect strategy "${this.strategyId}" against the input`,
                'Correct the input notes',
                'Retry; if it persists, simplify the input',
            ],
            autoFixable: false,
        };
    }
}
