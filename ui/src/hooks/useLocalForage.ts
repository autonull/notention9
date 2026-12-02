import type {Dispatch, SetStateAction} from 'react';
import {useCallback, useEffect, useRef, useState} from 'react';
import type {KeyValueDriver} from '@notention/core';
import {getStorageDriver} from '../services/workspaceStorage';
import {createScopedLogger} from './logging.js';

const log = createScopedLogger('useLocalForage');

export function useLocalForage<T>(
    key: string,
    initialValue: T,
    driver?: KeyValueDriver // Optional custom driver/instance
): [T, Dispatch<SetStateAction<T>>, boolean] {
    const [storedValue, setStoredValue] = useState<T>(initialValue);
    const [loading, setLoading] = useState(true);

    // Use a ref to access the latest initialValue inside useEffect without adding it to dependencies.
    const initialValueRef = useRef(initialValue);

    // Update ref if initialValue changes
    useEffect(() => {
        initialValueRef.current = initialValue;
    }, [initialValue]);

    useEffect(() => {
        let isMounted = true;
        setLoading(true);

        const storage = driver || getStorageDriver();

        storage
            .getItem<T>(key)
            .then((value) => {
                if (!isMounted) return;

                if (value !== null) {
                    // Check if it's a plain object for merging
                    const initVal = initialValueRef.current;
                    const isInitObject = Object.prototype.toString.call(initVal) === '[object Object]';
                    const isValueObject = Object.prototype.toString.call(value) === '[object Object]';

                    if (isInitObject && isValueObject) {
                        setStoredValue({
                            ...(initVal as object),
                            ...(value as object),
                        } as T);
                    } else {
                        setStoredValue(value);
                    }
                } else {
                    // If nothing is stored, use the initial value
                    setStoredValue(initialValueRef.current);
                }
                setLoading(false);
            })
            .catch((err) => {
                log.error(`Error reading from localForage key "${key}"`, err);
                if (isMounted) {
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [key, driver]);

    const setValue: Dispatch<SetStateAction<T>> = useCallback(
        (value) => {
            setStoredValue((prevStoredValue) => {
                const valueToStore =
                    value instanceof Function ? value(prevStoredValue) : value;

                const storage = driver || getStorageDriver();
                storage.setItem(key, valueToStore).catch((err) => {
                    log.error(`Error writing to localForage key "${key}"`, err);
                    if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('storage-error', {
                            detail: {key, message: err instanceof Error ? err.message : String(err)}
                        }));
                    }
                });

                return valueToStore;
            });
        },
        [key, driver]
    );

    return [storedValue, setValue, loading];
}
