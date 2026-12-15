import {useCallback, useRef, useState} from 'react';
import {useAsyncState} from './useAsyncState';

export interface PaginationParams {
    page: number;
    pageSize: number;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
}

export interface UsePaginatedListOptions<T> {
    /** Number of items per page */
    pageSize?: number;
    /** Initial page (0-indexed) */
    initialPage?: number;
    /** Whether to fetch first page immediately */
    immediate?: boolean;
    /** Callback when page loads successfully */
    onPageLoad?: (items: T[], page: number) => void;
    /** Callback when error occurs */
    onError?: (error: Error) => void;
}

export interface UsePaginatedListReturn<T> {
    /** All loaded items (flattened across pages) */
    items: T[];
    /** Current page number (0-indexed) */
    page: number;
    /** Total number of items (from server) */
    total: number;
    /** Whether there are more pages to load */
    hasMore: boolean;
    /** Whether a page is currently loading */
    isLoading: boolean;
    /** Whether loading the first page */
    isLoadingInitial: boolean;
    /** Error if last load failed */
    error: Error | null;
    /** Load the next page */
    loadMore: () => Promise<T[] | null>;
    /** Load a specific page */
    loadPage: (page: number) => Promise<T[] | null>;
    /** Refresh current page */
    refresh: () => Promise<T[] | null>;
    /** Reset to initial state */
    reset: () => void;
    /** Set items directly (for optimistic updates) */
    setItems: (items: T[]) => void;
    /** Prepend items (for prepend pagination) */
    prependItems: (items: T[]) => void;
}

/**
 * Hook for managing paginated/infinite scroll lists.
 * Handles loading states, caching, and provides loadMore/loadPage functions.
 */
export function usePaginatedList<T>(
    fetchFn: (params: PaginationParams) => Promise<PaginatedResponse<T>>,
    options: UsePaginatedListOptions<T> = {}
): UsePaginatedListReturn<T> {
    const {
        pageSize = 20,
        initialPage = 0,
        immediate = true,
        onPageLoad,
        onError,
    } = options;

    const [items, setItems] = useState<T[]>([]);
    const [page, setPage] = useState(initialPage);
    const [total, setTotal] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const isInitialLoadRef = useRef(true);
    const currentParamsRef = useRef<PaginationParams>({page: initialPage, pageSize});

    const {execute, isLoading, error, reset: resetAsync} = useAsyncState(
        async (params: PaginationParams) => {
            currentParamsRef.current = params;
            const response = await fetchFn(params);
            return response;
        },
        {
            onSuccess: (response) => {
                const params = currentParamsRef.current;
                if (params.page === 0) {
                    setItems(response.items);
                } else {
                    setItems(prev => [...prev, ...response.items]);
                }
                setTotal(response.total);
                setHasMore(response.hasMore);
                onPageLoad?.(response.items, response.page);
            },
            onError: (err) => {
                onError?.(err);
            },
        }
    );

    const loadPage = useCallback(async (targetPage: number): Promise<T[] | null> => {
        const response = await execute({page: targetPage, pageSize});
        if (response) {
            setPage(targetPage);
            isInitialLoadRef.current = false;
            return response.items;
        }
        return null;
    }, [execute, pageSize]);

    const loadMore = useCallback(async (): Promise<T[] | null> => {
        if (!hasMore || isLoading) return null;
        return loadPage(page + 1);
    }, [hasMore, isLoading, loadPage, page]);

    const refresh = useCallback(async (): Promise<T[] | null> => {
        isInitialLoadRef.current = true;
        return loadPage(0);
    }, [loadPage]);

    const reset = useCallback(() => {
        setItems([]);
        setPage(initialPage);
        setTotal(0);
        setHasMore(true);
        isInitialLoadRef.current = true;
        currentParamsRef.current = {page: initialPage, pageSize};
        resetAsync();
    }, [initialPage, resetAsync]);

    const setItemsDirect = useCallback((newItems: T[]) => {
        setItems(newItems);
    }, []);

    const prependItems = useCallback((newItems: T[]) => {
        setItems(prev => [...newItems, ...prev]);
        setTotal(prev => prev + newItems.length);
    }, []);

    return {
        items,
        page,
        total,
        hasMore,
        isLoading,
        isLoadingInitial: isLoading && isInitialLoadRef.current,
        error,
        loadMore,
        loadPage,
        refresh,
        reset,
        setItems: setItemsDirect,
        prependItems,
    };
}

/**
 * Hook for infinite scroll with IntersectionObserver.
 * Use with a sentinel element at the bottom of the list.
 */
export function useInfiniteScroll<T>(
    fetchFn: (params: PaginationParams) => Promise<PaginatedResponse<T>>,
    options: UsePaginatedListOptions<T> = {}
): UsePaginatedListReturn<T> & {
    sentinelRef: React.RefObject<HTMLDivElement | null>;
} {
    const paginated = usePaginatedList(fetchFn, options);
    const sentinelRef = useRef<HTMLDivElement>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);
    const isLoadingRef = useRef(paginated.isLoading);
    const hasMoreRef = useRef(paginated.hasMore);

    isLoadingRef.current = paginated.isLoading;
    hasMoreRef.current = paginated.hasMore;

    useCallback(() => {
        if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

        const sentinel = sentinelRef.current;
        if (!sentinel) return;

        observerRef.current = new IntersectionObserver(
            entries => {
                const [entry] = entries;
                if (entry?.isIntersecting && hasMoreRef.current && !isLoadingRef.current) {
                    paginated.loadMore();
                }
            },
            {rootMargin: '12.5rem', threshold: 0.1}
        );

        observerRef.current.observe(sentinel);

        return () => {
            observerRef.current?.disconnect();
        };
    }, [paginated.loadMore]);

    return {
        ...paginated,
        sentinelRef,
    };
}