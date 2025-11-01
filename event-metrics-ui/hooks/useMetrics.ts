import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import type { MetricsResponse } from '@/lib/types';

export function useMetrics(date: string | null) {
  const [metrics, setMetrics] = useState<MetricsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!date) return;

    const fetchMetrics = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await api.getMetrics(date);
        setMetrics(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMetrics();
  }, [date]);

  const refetch = async () => {
    if (!date) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await api.getMetrics(date);
      setMetrics(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    metrics,
    isLoading,
    error,
    refetch,
  };
}