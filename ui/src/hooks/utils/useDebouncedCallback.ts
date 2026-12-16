import {useCallback, useEffect, useRef} from 'react';

export interface UseDebouncedCallbackOptions {
    /** Delay in milliseconds */
    delayMs: number;
    /** Whether to invoke on the leading edge of the timeout */
    leading?: boolean;
    /** Whether to invoke on the trailing edge of the timeout */
    trailing?: boolean;
    /** Maximum time to wait before forcing invocation (ms) */
    maxWait?: number;
}

/**
 * Creates a debounced version of a callback function.
 * Supports leading/trailing edge invocation and maxWait.
 */
export function useDebouncedCallback<T extends (...args: unknown[]) => unknown>(
    callback: T,
    options: UseDebouncedCallbackOptions
): T & {cancel: () => void; flush: () => void; pending: () => boolean} {
    const {delayMs, leading = false, trailing = true, maxWait} = options;

    const callbackRef = useRef(callback);
    callbackRef.current = callback;

    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const lastArgsRef = useRef<Parameters<T> | null>(null);
    const lastCallTimeRef = useRef<number>(0);
    const lastInvokeTimeRef = useRef<number>(0);
    const maxWaitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const invokeFunc = useCallback(() => {
        const args = lastArgsRef.current;
        if (args) {
            lastArgsRef.current = null;
            lastInvokeTimeRef.current = Date.now();
            callbackRef.current(...args);
        }
    }, []);

    const startMaxWaitTimer = useCallback(() => {
        if (maxWait && maxWait > 0 && !maxWaitTimeoutRef.current) {
            maxWaitTimeoutRef.current = setTimeout(() => {
                maxWaitTimeoutRef.current = null;
                if (trailing && lastArgsRef.current) {
                    invokeFunc();
                }
            }, maxWait);
        }
    }, [maxWait, trailing, invokeFunc]);

    const cancel = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        if (maxWaitTimeoutRef.current) {
            clearTimeout(maxWaitTimeoutRef.current);
            maxWaitTimeoutRef.current = null;
        }
        lastArgsRef.current = null;
    }, []);

    const flush = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        if (maxWaitTimeoutRef.current) {
            clearTimeout(maxWaitTimeoutRef.current);
            maxWaitTimeoutRef.current = null;
        }
        if (lastArgsRef.current) {
            invokeFunc();
        }
    }, [invokeFunc]);

    const pending = useCallback(() => {
        return timeoutRef.current !== null || maxWaitTimeoutRef.current !== null;
    }, []);

    const debouncedFn = useCallback((...args: Parameters<T>) => {
        const now = Date.now();
        const isFirstCall = !timeoutRef.current && !maxWaitTimeoutRef.current;
        
        lastArgsRef.current = args;
        lastCallTimeRef.current = now;

        const shouldInvokeLeading = leading && isFirstCall;
        const shouldInvokeTrailing = trailing && !isFirstCall;

        if (shouldInvokeLeading) {
            invokeFunc();
        }

        if (!timeoutRef.current) {
            const remaining = delayMs - (now - lastCallTimeRef.current);
            
            if (remaining <= 0) {
                if (shouldInvokeTrailing) {
                    invokeFunc();
                }
                return;
            }

            timeoutRef.current = setTimeout(() => {
                timeoutRef.current = null;
                const timeSinceLastCall = Date.now() - lastCallTimeRef.current;
                
                if (timeSinceLastCall >= delayMs) {
                    if (trailing && lastArgsRef.current) {
                        invokeFunc();
                    }
                } else if (lastArgsRef.current) {
                    // Restart timer with remaining time
                    debouncedFn(...lastArgsRef.current);
                }
            }, remaining);
        }

        startMaxWaitTimer();
    }, [delayMs, leading, trailing, invokeFunc, startMaxWaitTimer]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            cancel();
        };
    }, [cancel]);

    return Object.assign(debouncedFn, {cancel, flush, pending}) as T & {
        cancel: () => void;
        flush: () => void;
        pending: () => boolean;
    };
}

/**
 * Creates a debounced callback that only invokes on the trailing edge.
 * Most common use case - waits for user to stop calling before executing.
 */
export function useDebouncedCallbackTrailing<T extends (...args: unknown[]) => unknown>(
    callback: T,
    delayMs: number
): T & {cancel: () => void; flush: () => void; pending: () => boolean} {
    return useDebouncedCallback(callback, {delayMs, leading: false, trailing: true});
}

/**
 * Creates a debounced callback that invokes on both leading and trailing edges.
 * Useful for immediate feedback with delayed follow-up.
 */
export function useDebouncedCallbackBoth<T extends (...args: unknown[]) => unknown>(
    callback: T,
    delayMs: number
): T & {cancel: () => void; flush: () => void; pending: () => boolean} {
    return useDebouncedCallback(callback, {delayMs, leading: true, trailing: true});
}

/**
 * Creates a debounced callback with a maximum wait time.
 * Ensures the callback fires at least every `maxWait` ms even if calls continue.
 */
export function useDebouncedCallbackMaxWait<T extends (...args: unknown[]) => unknown>(
    callback: T,
    delayMs: number,
    maxWait: number
): T & {cancel: () => void; flush: () => void; pending: () => boolean} {
    return useDebouncedCallback(callback, {delayMs, leading: false, trailing: true, maxWait});
}