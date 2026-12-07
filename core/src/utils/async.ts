/**
 * Async Utilities
 * Promise helpers, retry logic, sleep
 */

// ============================================================================
// Async Utilities
// ============================================================================

/** Sleep utility for async operations */
export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/** Retry options */
export interface RetryOptions {
    maxAttempts?: number;
    baseDelay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, error: unknown) => void;
}

/** Retry async function with exponential backoff */
export async function retry<T>(
    fn: (attempt: number) => Promise<T>,
    options: RetryOptions = {}
): Promise<T> {
    const { maxAttempts = 3, baseDelay = 100, maxDelay = 5000, onRetry } = options;
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await fn(attempt);
        } catch (error) {
            lastError = error as Error;
            if (attempt < maxAttempts) {
                onRetry?.(attempt, error);
                const delay = Math.min(baseDelay * 2 ** (attempt - 1), maxDelay);
                await sleep(delay);
            }
        }
    }

    throw lastError;
}

/**
 * Reject with a timeout error when the promise does not settle in time.
 */
export const withTimeout = <T>(promise: Promise<T>, ms: number, message: string): Promise<T> =>
    new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(message)), ms);
        promise.then(resolve, reject).finally(() => clearTimeout(timer));
    });