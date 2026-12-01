import { NotentionError, type ErrorFix } from './base.js';

export class ExtractionError extends NotentionError {
    constructor(
        message: string,
        public readonly stage?: string,
        public readonly input?: string,
        context?: Record<string, unknown>
    ) {
        super(message, context);
        this.name = 'ExtractionError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Simplify the input and retry',
            steps: [
                'Shorten the text or remove ambiguous phrasing',
                this.stage ? `Check the "${this.stage}" extraction stage` : 'Check the extraction settings',
                'Retry extraction',
            ],
            autoFixable: false,
        };
    }
}

export class PipelineError extends ExtractionError {
    constructor(message: string, public readonly failedStage: string, context?: Record<string, unknown>) {
        super(message, failedStage, undefined, context);
        this.name = 'PipelineError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: `Fix the failing pipeline stage "${this.failedStage}"`,
            steps: [
                `Inspect stage "${this.failedStage}"`,
                'Simplify the input',
                'Retry the pipeline',
            ],
            autoFixable: false,
        };
    }
}

export class OntologyAlignmentError extends ExtractionError {
    constructor(message: string, public readonly nodeId?: string, context?: Record<string, unknown>) {
        super(message, undefined, undefined, context);
        this.name = 'OntologyAlignmentError';
    }

    override defaultFix(): ErrorFix {
        return {
            description: 'Align the note with the ontology',
            steps: [
                this.nodeId ? `Check ontology node "${this.nodeId}"` : 'Check the ontology mapping',
                'Add the missing property or tag',
                'Retry alignment',
            ],
            autoFixable: false,
        };
    }
}
