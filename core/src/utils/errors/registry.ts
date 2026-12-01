import { NotentionError, type ErrorFix } from './base.js';

export class RegistryError extends NotentionError {
    constructor(
        message: string,
        public readonly registryName: string,
        public readonly itemName?: string,
        context?: Record<string, unknown>
    ) {
        super(message, context);
        this.name = 'RegistryError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Check the "${this.registryName}" registry`,
            steps: [
                this.itemName ? `Verify "${this.itemName}" is registered` : 'Verify the registry entry exists',
                'Register it before use',
                'Retry the operation',
            ],
            autoFixable: false,
        };
    }
}

export class AlreadyRegisteredError extends RegistryError {
    constructor(registryName: string, itemName: string) {
        super(`${registryName} '${itemName}' already registered`, registryName, itemName);
        this.name = 'AlreadyRegisteredError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Remove the duplicate entry "${this.itemName}"`,
            steps: [
                `Pick a unique name instead of "${this.itemName}"`,
                `Or unregister the existing "${this.itemName}" first`,
                'Retry registration',
            ],
            autoFixable: false,
        };
    }
}

export class NotRegisteredError extends RegistryError {
    constructor(
        registryName: string,
        itemName: string,
        public readonly available: string[]
    ) {
        super(`Unknown ${registryName}: ${itemName}. Available: ${available.join(', ')}`, registryName, itemName, { available });
        this.name = 'NotRegisteredError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Use a registered "${this.registryName}" entry`,
            steps: [
                `Choose one of: ${this.available.join(', ') || '(none registered)'}`,
                'Register the missing entry if it should exist',
                'Retry the operation',
            ],
            autoFixable: false,
        };
    }
}
