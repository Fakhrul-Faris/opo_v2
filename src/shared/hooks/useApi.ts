// API hook - stub for Phase 4 backend integration
// Phase 1-3: No backend calls needed (using mock data)
// Phase 4: Replace with real API calls via fetch/axios

import { useState, useEffect, useCallback } from 'react';

interface UseApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: Error) => void;
}

interface UseApiState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
}

/**
 * Generic API hook for Phase 4 backend integration
 * Currently a stub - will be implemented when backend is ready
 */
export const useApi = <T,>(
  endpoint: string,
  options: UseApiOptions = {}
): UseApiState<T> & { refetch: () => Promise<void> } => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const { immediate = true, onSuccess, onError } = options;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Phase 4: Replace this with actual API call
      // const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`);
      // if (!response.ok) throw new Error(`API error: ${response.status}`);
      // const result = await response.json();
      // setData(result.data);
      // onSuccess?.(result.data);

      // For now, just a placeholder
      console.warn(`[useApi] Endpoint called: ${endpoint} (Phase 4 backend integration pending)`);
    } catch (err) {
      const apiError = err instanceof Error ? err : new Error('Unknown error');
      setError(apiError);
      onError?.(apiError);
    } finally {
      setLoading(false);
    }
  }, [endpoint, onSuccess, onError]);

  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [immediate, fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};

/**
 * Hook for form data mutations (POST/PATCH/DELETE)
 * Phase 4: Will handle form submissions to backend
 */
export const useMutation = <T,>(
  endpoint: string,
  method: 'POST' | 'PATCH' | 'DELETE' = 'POST'
) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = useCallback(
    async (payload?: any) => {
      setLoading(true);
      setError(null);

      try {
        // Phase 4: Replace with actual API call
        // const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}${endpoint}`, {
        //   method,
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(payload),
        // });
        // if (!response.ok) throw new Error(`API error: ${response.status}`);
        // return await response.json();

        console.warn(
          `[useMutation] ${method} ${endpoint} (Phase 4 backend integration pending)`
        );
        return { success: true };
      } catch (err) {
        const apiError = err instanceof Error ? err : new Error('Unknown error');
        setError(apiError);
        throw apiError;
      } finally {
        setLoading(false);
      }
    },
    [endpoint, method]
  );

  return {
    mutate,
    loading,
    error,
  };
};
