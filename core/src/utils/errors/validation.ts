import { NotentionError, type ErrorFix } from './base.js';

export class ValidationError extends NotentionError {
  constructor(message: string, public readonly details?: unknown, context?: Record<string, unknown>) {
    super(message, context);
    this.name = 'ValidationError';
  }

  override defaultFix(): ErrorFix {
    return {
      description: 'Correct the input and retry',
      steps: ['Check the value against the expected format', 'Correct the invalid field', 'Retry the operation'],
      autoFixable: false,
    };
  }
}

export class PropertyValidationError extends ValidationError {
  constructor(message: string, public readonly propertyKey?: string, context?: Record<string, unknown>) {
    super(message, undefined, context);
    this.name = 'PropertyValidationError';
  }

  override defaultFix(): ErrorFix {
    return {
      description: this.propertyKey
        ? `Fix the "${this.propertyKey}" property value`
        : 'Fix the invalid property value',
      steps: [
        this.propertyKey ? `Review the "${this.propertyKey}" value` : 'Review the property value',
        'Refer to the property schema for the expected format',
        'Correct the value and retry',
      ],
      autoFixable: false,
    };
  }
}
