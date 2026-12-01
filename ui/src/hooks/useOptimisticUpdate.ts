import {useCallback, useRef, useState} from 'react';
import {useToast} from './useToast';

export interface OptimisticUpdateOptions<T> {
    /** Function to perform the actual update */
    updateFn: (data: T) => Promise<void>;
    /** Function to rollback the optimistic update */
    rollbackFn?: (data: T) => Promise<void>;
    /** Success message */
    successMessage?: string;
    /** Error message */
    errorMessage?: string;
    /** Show toast on success */
    showSuccessToast?: boolean;
    /** Show toast on error */
    showErrorToast?: boolean;
}

export interface OptimisticUpdateState<T> {
    isPending: boolean;
    pendingData: T | null;
    error: Error | null;
}

export function useOptimisticUpdate<T = unknown>() {
    const {addToast} = useToast();
    const [state, setState] = useState<OptimisticUpdateState<T>>({
        isPending: false,
        pendingData: null,
        error: null,
    });
    const pendingUpdates = useRef<Map<string, T>>(new Map());

    const execute = useCallback(async (
        data: T,
        options: OptimisticUpdateOptions<T>,
        updateId?: string
    ): Promise<boolean> => {
        const id = updateId ?? Math.random().toString(36).slice(2);
        
        // Store for potential rollback
        pendingUpdates.current.set(id, data);
        
        setState(prev => ({
            ...prev,
            isPending: true,
            pendingData: data,
            error: null,
        }));

        try {
            await options.updateFn(data);
            
            if (options.showSuccessToast !== false && options.successMessage) {
                addToast(options.successMessage, 'success');
            }
            
            pendingUpdates.current.delete(id);
            setState(prev => ({
                ...prev,
                isPending: false,
                pendingData: null,
            }));
            
            return true;
        } catch (error) {
            const err = error instanceof Error ? error : new Error(String(error));
            
            // Attempt rollback
            if (options.rollbackFn) {
                try {
                    await options.rollbackFn(data);
                } catch (rollbackError) {
                    console.error('Rollback failed:', rollbackError);
                }
            }
            
            if (options.showErrorToast !== false) {
                addToast(options.errorMessage || err.message, 'error');
            }
            
            pendingUpdates.current.delete(id);
            setState(prev => ({
                ...prev,
                isPending: false,
                pendingData: null,
                error: err,
            }));
            
            return false;
        }
    }, [addToast]);

    const rollback = useCallback(async (updateId: string, rollbackFn: (data: T) => Promise<void>) => {
        const data = pendingUpdates.current.get(updateId);
        if (!data) return false;
        
        try {
            await rollbackFn(data);
            pendingUpdates.current.delete(updateId);
            setState(prev => ({
                ...prev,
                isPending: false,
                pendingData: null,
            }));
            return true;
        } catch (error) {
            console.error('Rollback failed:', error);
            return false;
        }
    }, []);

    const clearError = useCallback(() => {
        setState(prev => ({...prev, error: null}));
    }, []);

    return {
        ...state,
        execute,
        rollback,
        clearError,
        pendingCount: pendingUpdates.current.size,
    };
}

/**
 * Hook for managing a list with optimistic updates
 */
export function useOptimisticList<T extends {id: string}>(initialItems: T[] = []) {
    const [items, setItems] = useState<T[]>(initialItems);
    const {execute, ...rest} = useOptimisticUpdate<{action: 'add' | 'update' | 'delete'; item: T; previousItems?: T[]}>();

    const addItem = useCallback(async (item: T, apiCall: (item: T) => Promise<T>) => {
        const previousItems = [...items];
        const optimisticItem = {...item, id: item.id ?? `temp-${Date.now()}`};
        
        setItems(prev => [...prev, optimisticItem]);
        
        const success = await execute(
            {action: 'add', item: optimisticItem, previousItems},
            {
                updateFn: async ({item}) => {
                    const saved = await apiCall(item);
                    setItems(prev => prev.map(i => i.id === optimisticItem.id ? saved : i));
                },
                rollbackFn: async () => {
                    setItems(previousItems);
                },
                successMessage: 'Item added',
                errorMessage: 'Failed to add item',
            }
        );
        
        return success;
    }, [items, execute]);

    const updateItem = useCallback(async (id: string, updates: Partial<T>, apiCall: (id: string, updates: Partial<T>) => Promise<T>) => {
        const previousItems = [...items];
        const originalItem = items.find(i => i.id === id);
        
        if (!originalItem) return false;
        
        setItems(prev => prev.map(i => i.id === id ? {...i, ...updates} : i));
        
        const success = await execute(
            {action: 'update', item: {...originalItem, ...updates}, previousItems},
            {
                updateFn: async ({item}) => {
                    await apiCall(item.id, updates);
                },
                rollbackFn: async () => {
                    setItems(previousItems);
                },
                successMessage: 'Item updated',
                errorMessage: 'Failed to update item',
            }
        );
        
        return success;
    }, [items, execute]);

    const deleteItem = useCallback(async (id: string, apiCall: (id: string) => Promise<void>) => {
        const previousItems = [...items];
        const deletedItem = items.find(i => i.id === id);
        
        if (!deletedItem) return false;
        
        setItems(prev => prev.filter(i => i.id !== id));
        
        const success = await execute(
            {action: 'delete', item: deletedItem, previousItems},
            {
                updateFn: async ({item}) => {
                    await apiCall(item.id);
                },
                rollbackFn: async () => {
                    setItems(previousItems);
                },
                successMessage: 'Item deleted',
                errorMessage: 'Failed to delete item',
            }
        );
        
        return success;
    }, [items, execute]);

    return {
        items,
        setItems,
        addItem,
        updateItem,
        deleteItem,
        ...rest,
    };
}