import {useCallback, useRef, useState} from 'react';

export interface AsyncState<T> {
    data: T | null;
    error: Error | null;
    isLoading: boolean;
    isError: boolean;
    isSuccess: boolean;
}

export interface UseAsyncStateOptions<T> {
    /** Initial data */
    initialData?: T | null;
    /** Callback when data is successfully fetched */
    onSuccess?: (data: T) => void;
    /** Callback when an error occurs */
    onError?: (error: Error) => void;
    /** Whether to throw errors instead of catching them */
    throwOnError?: boolean;
}

export interface UseAsyncStateReturn<T> extends AsyncState<T> {
    /** Execute the async function */
    execute: (...args: any[]) => Promise<T | null>;
    /** Reset state to initial */
    reset: () => void;
    /** Set data directly (bypassing async function) */
    setData: (data: T | null) => void;
    /** Set error directly */
    setError: (error: Error | null) => void;
}

/**
 * Generic hook for managing async state with loading, error, and data.
 * Replaces manual useState patterns for async operations.
 */
export function useAsyncState<T>(
    asyncFn: (...args: any[]) => Promise<T>,
    options: UseAsyncStateOptions<T> = {}
): UseAsyncStateReturn<T> {
    const {initialData = null, onSuccess, onError, throwOnError = false} = options;
    
    const [state, setState] = useState<AsyncState<T>>({
        data: initialData,
        error: null,
        isLoading: false,
        isError: false,
        isSuccess: false,
    });

    const isMountedRef = useRef(true);
    const asyncFnRef = useRef(asyncFn);
    asyncFnRef.current = asyncFn;

    useCallback(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
        };
    }, []);

    const execute = useCallback(async (...args: any[]): Promise<T | null> => {
        if (!isMountedRef.current) return null;

        setState(prev => ({...prev, isLoading: true, isError: false, error: null}));

        try {
            const data = await asyncFnRef.current(...args);
            
            if (!isMountedRef.current) return null;

            setState({
                data,
                error: null,
                isLoading: false,
                isError: false,
                isSuccess: true,
            });

            onSuccess?.(data);
            return data;
        } catch (error) {
            if (!isMountedRef.current) return null;

            const err = error instanceof Error ? error : new Error(String(error));
            
            setState({
                data: initialData,
                error: err,
                isLoading: false,
                isError: true,
                isSuccess: false,
            });

            onError?.(err);
            
            if (throwOnError) {
                throw err;
            }
            
            return null;
        }
    }, [initialData, onSuccess, onError, throwOnError]);

    const reset = useCallback(() => {
        setState({
            data: initialData,
            error: null,
            isLoading: false,
            isError: false,
            isSuccess: false,
        });
    }, [initialData]);

    const setData = useCallback((data: T | null) => {
        setState(prev => ({
            ...prev,
            data,
            isSuccess: data !== null,
            isError: false,
            error: null,
        }));
    }, []);

    const setError = useCallback((error: Error | null) => {
        setState(prev => ({
            ...prev,
            error,
            isError: error !== null,
            isLoading: false,
        }));
    }, []);

    return {
        ...state,
        execute,
        reset,
        setData,
        setError,
    };
}

/**
 * Hook for async state that automatically executes on mount.
 */
export function useAsyncStateImmediate<T>(
    asyncFn: () => Promise<T>,
    options: UseAsyncStateOptions<T> = {}
): UseAsyncStateReturn<T> {
    const {execute, ...rest} = useAsyncState(asyncFn, options);
    
    const isExecutedRef = useRef(false);
    
    useCallback(() => {
        if (!isExecutedRef.current) {
            isExecutedRef.current = true;
            execute();
        }
    }, [execute]);
    
    return {execute, ...rest};
}