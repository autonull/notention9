/**
 * Actionable fix for an error: what went wrong and how to resolve it.
 */
export interface ErrorFix {
  /** Human-readable description of the fix */
  readonly description: string;
  /** Ordered, actionable steps to resolve the error */
  readonly steps?: readonly string[];
  /** Whether the fix can be applied without user input */
  readonly autoFixable?: boolean;
}

/**
 * Base class for all Notention errors.
 *
 * Every error names a fix via {@link getFix}, so UI surfaces can render
 * "what to do next" instead of a bare message. Subclasses override
 * {@link defaultFix}; a specific instance can override it with {@link withFix}.
 */
export class NotentionError extends Error {
  private customFix?: ErrorFix;

  constructor(
    message: string,
    public readonly context?: Record<string, unknown>,
    cause?: Error
  ) {
    super(message, { cause });
    this.name = 'NotentionError';
  }

  /** Attach a case-specific fix, overriding the type default. */
  withFix(fix: ErrorFix): this {
    this.customFix = fix;
    return this;
  }

  /** Actionable fix for this error. */
  getFix(): ErrorFix {
    return this.customFix ?? this.defaultFix();
  }

  /** Type-level default fix. Subclasses override with specifics. */
  protected defaultFix(): ErrorFix {
    return {
      description: 'Try the operation again',
      steps: ['Retry the action', 'Check the application logs for details'],
      autoFixable: false,
    };
  }

  /** Message plus a "how to fix" hint, safe to show to a person. */
  toUserString(): string {
    const fix = this.getFix();
    const steps = fix.steps?.length
      ? `\n${fix.steps.map((step, i) => `${i + 1}. ${step}`).join('\n')}`
      : '';
    return `${this.message}\n\n${fix.description}${steps}`;
  }

  /** Structured form for logging and error matrices. */
  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      context: this.context,
      cause: (this.cause as Error | undefined)?.message,
      fix: this.getFix(),
      stack: this.stack,
    };
  }
}

/** Whether `error` is any Notention error. */
export function isNotentionError(error: unknown): error is NotentionError {
  return error instanceof NotentionError;
}

/** Build a NotentionError from anything caught, preserving context. */
export function toNotentionError(
  error: unknown,
  message: string,
  context?: Record<string, unknown>
): NotentionError {
  if (error instanceof NotentionError) return error;
  return new NotentionError(message, context, error instanceof Error ? error : undefined);
}
