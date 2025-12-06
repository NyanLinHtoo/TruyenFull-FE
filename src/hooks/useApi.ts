import { useState, useEffect, useCallback } from 'react';
import {type ApiError } from '../types/api';
import { handleApiError } from '../utils/api';

export interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  execute: (...args: unknown[]) => Promise<T | null>;
}

// Specific interface for paginated API state to avoid the generic issue
export interface UsePaginatedApiState<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  execute: (currentPage?: number) => Promise<T[] | null>;
  page: number;
  totalPages: number;
  total: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  nextPage: () => Promise<void>;
  prevPage: () => Promise<void>;
  goToPage: (page: number) => Promise<void>;
}

/**
 * Custom hook for API calls with loading, error, and data state management
 */
export function useApi<T = unknown>(
  apiFunction: (...args: unknown[]) => Promise<{ data: T } | T>,
  executeOnMount: boolean = false,
  ...initialArgs: unknown[]
): UseApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (...args: unknown[]): Promise<T | null> => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await apiFunction(...args);
      const result = (response && typeof response === 'object' && 'data' in response) 
        ? (response as { data: T }).data 
        : response as T;
      
      setData(result);
      return result;
    } catch (err) {
      const errorMessage = handleApiError(err as ApiError);
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [apiFunction]);

  const refresh = useCallback(async () => {
    await execute(...initialArgs);
  }, [execute, initialArgs]);

  useEffect(() => {
    if (executeOnMount) {
      execute(...initialArgs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [executeOnMount]); // Intentionally excluding execute and initialArgs to prevent infinite loops

  return {
    data,
    loading,
    error,
    refresh,
    execute,
  };
}

/**
 * Hook for paginated API calls
 */

export function usePaginatedApi<T = unknown>(
  apiFunction: (...args: unknown[]) => Promise<{ data: T[]; meta?: { totalPages: number; total: number } } | T[]>,
  pageSize: number = 20,
  executeOnMount: boolean = true,
  ...initialArgs: unknown[]
): UsePaginatedApiState<T> {
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const {
    data,
    loading,
    error,
    execute: baseExecute,
  } = useApi<T[]>(apiFunction, false);

  const execute = useCallback(async (currentPage: number = page) => {
    const baseParams = initialArgs[0] && typeof initialArgs[0] === 'object' ? initialArgs[0] as Record<string, unknown> : {};
    const params = {
      page: currentPage,
      pageSize,
      ...baseParams,
    };

    const response = await baseExecute(params);
    
    if (response && typeof response === 'object' && 'meta' in response) {
      const meta = (response as { meta: { totalPages: number; total: number } }).meta;
      setTotalPages(meta.totalPages);
      setTotal(meta.total);
      setPage(currentPage);
    }

    return response;
  }, [baseExecute, page, pageSize, initialArgs]);

  const nextPage = useCallback(async () => {
    if (page < totalPages) {
      await execute(page + 1);
    }
  }, [page, totalPages, execute]);

  const prevPage = useCallback(async () => {
    if (page > 1) {
      await execute(page - 1);
    }
  }, [page, execute]);

  const goToPage = useCallback(async (targetPage: number) => {
    if (targetPage >= 1 && targetPage <= totalPages) {
      await execute(targetPage);
    }
  }, [totalPages, execute]);

  const refresh = useCallback(async () => {
    await execute(page);
  }, [execute, page]);

  useEffect(() => {
    if (executeOnMount) {
      execute(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [executeOnMount]); // Intentionally excluding execute to prevent infinite loops

  return {
    data: data || [],
    loading,
    error,
    refresh,
    execute,
    page,
    totalPages,
    total,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
    nextPage,
    prevPage,
    goToPage,
  };
}

/**
 * Hook for search API calls with debouncing
 */
export function useSearchApi<T = unknown>(
  searchFunction: (query: string, ...args: unknown[]) => Promise<{ data: T[] } | T[]>,
  debounceMs: number = 300,
  minQueryLength: number = 2
): UseApiState<T[]> & { query: string; setQuery: (query: string) => void } {
  const [query, setQuery] = useState('');
  
  // Create a wrapper function that matches the expected signature
  const wrappedSearchFunction = useCallback(
    (...args: unknown[]) => {
      const [firstArg, ...restArgs] = args;
      return searchFunction(firstArg as string, ...restArgs);
    },
    [searchFunction]
  );
  
  const { data, loading, error, execute } = useApi<T[]>(wrappedSearchFunction, false);

  useEffect(() => {
    if (query.length >= minQueryLength) {
      const timeoutId = setTimeout(() => {
        execute(query);
      }, debounceMs);

      return () => clearTimeout(timeoutId);
    }
  }, [query, minQueryLength, debounceMs, execute]);

  const refresh = useCallback(async () => {
    await execute(query);
  }, [execute, query]);

  return {
    data: data || [],
    loading,
    error,
    refresh,
    execute,
    query,
    setQuery,
  };
}
