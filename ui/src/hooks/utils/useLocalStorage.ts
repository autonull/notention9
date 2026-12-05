import {useCallback, useEffect, useRef, useState} from 'react';

export interface UseLocalStorageOptions<T> {
    /** Function to serialize value for storage */
    serialize?: (value: T) => string;
    /** Function to deserialize value from storage */
    deserialize?: (value: string) => T;
    /** Listen for changes from other tabs/windows */
    listenToStorageEvents?: boolean;
}

/**
 * Hook for persisting state to localStorage with React state synchronization.
 * Handles serialization/deserialization and cross-tab updates.
 */
export function useLocalStorage<T>(
    key: string,
    initialValue: T | (() => T),
    options: UseLocalStorageOptions<T> = {}
): [T, React.Dispatch<React.SetStateAction<T>>, () => void] {
    const {
        serialize = JSON.stringify,
        deserialize = JSON.parse,
        listenToStorageEvents = true,
    } = options;

    const initialValueRef = useRef(initialValue);
    const isInitializedRef = useRef(false);

    // Initialize state from localStorage (only runs once)
    const [storedValue, setStoredValue] = useState<T>(() => {
        if (typeof window === 'undefined') {
            return initialValueRef.current instanceof Function 
                ? initialValueRef.current() 
                : initialValueRef.current;
        }

        try {
            const item = window.localStorage.getItem(key);
            if (item === null) {
                return initialValueRef.current instanceof Function 
                    ? initialValueRef.current() 
                    : initialValueRef.current;
            }
            return deserialize(item);
        } catch (error) {
            console.warn(`Error reading localStorage key "${key}":`, error);
            return initialValueRef.current instanceof Function 
                ? initialValueRef.current() 
                : initialValueRef.current;
        }
    });

    // Sync to localStorage when value changes
    const setValue = useCallback((value: T | ((prev: T) => T)) => {
        setStoredValue(prev => {
            const valueToStore = value instanceof Function ? value(prev) : value;
            
            if (typeof window !== 'undefined') {
                try {
                    window.localStorage.setItem(key, serialize(valueToStore));
                } catch (error) {
                    console.warn(`Error setting localStorage key "${key}":`, error);
                }
            }
            
            return valueToStore;
        });
    }, [key, serialize]);

    // Listen for changes from other tabs
    useEffect(() => {
        if (!listenToStorageEvents || typeof window === 'undefined') return;

        const handleStorageChange = (event: StorageEvent) => {
            if (event.key !== key) return;
            if (event.newValue === null) return;

            try {
                const newValue = deserialize(event.newValue);
                setStoredValue(newValue);
            } catch (error) {
                console.warn(`Error parsing localStorage change for key "${key}":`, error);
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [key, deserialize, listenToStorageEvents]);

    // Mark as initialized after first render
    useEffect(() => {
        isInitializedRef.current = true;
    }, []);

    const remove = useCallback(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem(key);
        }
        setStoredValue(
            initialValueRef.current instanceof Function 
                ? initialValueRef.current() 
                : initialValueRef.current
        );
    }, [key]);

    return [storedValue, setValue, remove];
}

/**
 * Hook for persisting boolean state to localStorage.
 */
export function useLocalStorageBoolean(
    key: string,
    initialValue: boolean = false
): [boolean, () => void, () => void, () => void] {
    const [value, setValue, remove] = useLocalStorage<boolean>(key, initialValue);
    
    const setTrue = useCallback(() => setValue(true), [setValue]);
    const setFalse = useCallback(() => setValue(false), [setValue]);
    const toggle = useCallback(() => setValue(prev => !prev), [setValue]);
    
    return [value, setTrue, setFalse, toggle];
}

/**
 * Hook for persisting a number to localStorage.
 */
export function useLocalStorageNumber(
    key: string,
    initialValue: number = 0
): [number, (value: number | ((prev: number) => number)) => void, () => void] {
    return useLocalStorage<number>(key, initialValue, {
        serialize: String,
        deserialize: Number,
    });
}

/**
 * Hook for persisting a string to localStorage (no JSON overhead).
 */
export function useLocalStorageString(
    key: string,
    initialValue: string = ''
): [string, (value: string | ((prev: string) => string)) => void, () => void] {
    return useLocalStorage<string>(key, initialValue, {
        serialize: v => v,
        deserialize: v => v,
    });
}