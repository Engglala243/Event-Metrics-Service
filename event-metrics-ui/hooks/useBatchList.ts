import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import type { Batch } from '@/lib/types';

export function useBatchList() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBatches = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await api.getBatches({ limit: 50 });
      setBatches(response.batches);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch batches');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  const refetch = useCallback(() => {
    fetchBatches();
  }, [fetchBatches]);

  return {
    batches,
    isLoading,
    error,
    refetch,
  };
}