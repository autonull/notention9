import { NotentionError, type ErrorFix } from './base.js';

export class StorageError extends NotentionError {
    constructor(
        message: string,
        public readonly operation: 'read' | 'write' | 'delete' | 'migrate',
        public readonly key?: string,
        context?: Record<string, unknown>
    ) {
        super(message, context);
        this.name = 'StorageError';
    }

    override defaultFix(): ErrorFix {
        const target = this.key ? `"${this.key}"` : 'storage';
        switch (this.operation) {
            case 'write':
                return {
                    description: `Free space to write ${target}`,
                    steps: ['Delete unused notes', 'Export a backup', 'Retry the save'],
                    autoFixable: false,
                };
            case 'read':
                return {
                    description: `Restore readable data for ${target}`,
                    steps: ['Restore from a backup', 'Reload the app', 'Report corruption if it recurs'],
                    autoFixable: false,
                };
            case 'migrate':
                return {
                    description: 'Complete the storage migration',
                    steps: ['Back up current data', 'Reload to retry the migration', 'Report if it fails again'],
                    autoFixable: false,
                };
            default:
                return {
                    description: `Retry the ${this.operation} operation`,
                    steps: [`Retry the ${this.operation} on ${target}`, 'Reload the app if it persists'],
                    autoFixable: false,
                };
        }
    }
}

export class StorageMigrationError extends StorageError {
    constructor(message: string, public readonly fromVersion: number, public readonly toVersion: number) {
        super(message, 'migrate', undefined, { fromVersion, toVersion });
        this.name = 'StorageMigrationError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Migrate data from v${this.fromVersion} to v${this.toVersion}`,
            steps: ['Back up your data first', 'Reload to retry the migration', 'Report the versions if it fails'],
            autoFixable: false,
        };
    }
}

export class StorageCorruptionError extends StorageError {
    constructor(message: string, key?: string, public readonly details?: unknown) {
        super(message, 'read', key, { details });
        this.name = 'StorageCorruptionError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Restore from a backup',
            steps: ['Open Settings → Data Management', 'Choose a recent backup', 'Restore and verify your notes'],
            autoFixable: false,
        };
    }
}
