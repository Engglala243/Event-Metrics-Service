import { renderHook, waitFor, act } from '@testing-library/react';
import { useMetrics } from '@/hooks/useMetrics';
import { api } from '@/lib/api';

jest.mock('@/lib/api');

describe('useMetrics Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with correct default values', () => {
    const { result } = renderHook(() => useMetrics(null));

    expect(result.current.metrics).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('does not fetch metrics when date is null', () => {
    renderHook(() => useMetrics(null));
    expect(api.getMetrics).not.toHaveBeenCalled();
  });

  it('fetches metrics successfully', async () => {
    const mockMetrics = {
      date: '2025-01-15',
      metrics: [
        {
          eventType: 'click',
          totalEvents: 100,
          uniqueUsers: 50,
          eventsByHour: {},
        },
      ],
    };

    (api.getMetrics as jest.Mock).mockResolvedValue(mockMetrics);

    const { result } = renderHook(() => useMetrics('2025-01-15'));

    await waitFor(() => {
      expect(result.current.metrics).toEqual(mockMetrics);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.error).toBeNull();
    });
  });

  it('handles fetch errors', async () => {
    const error = new Error('Fetch failed');
    (api.getMetrics as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useMetrics('2025-01-15'));

    await waitFor(() => {
      expect(result.current.error).toBe('Fetch failed');
      expect(result.current.metrics).toBeNull();
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('refetches metrics when refetch is called', async () => {
    const mockMetrics = {
      date: '2025-01-15',
      metrics: [],
    };

    (api.getMetrics as jest.Mock).mockResolvedValue(mockMetrics);

    const { result } = renderHook(() => useMetrics('2025-01-15'));

    await waitFor(() => {
      expect(result.current.metrics).toEqual(mockMetrics);
    });

    (api.getMetrics as jest.Mock).mockClear();

    await act(async () => {
      await result.current.refetch();
    });

    await waitFor(() => {
      expect(api.getMetrics).toHaveBeenCalledWith('2025-01-15');
    });
  });

  it('sets loading state during fetch', async () => {
    (api.getMetrics as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ date: '2025-01-15', metrics: [] }), 100))
    );

    const { result } = renderHook(() => useMetrics('2025-01-15'));

    expect(result.current.isLoading).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it('updates metrics when date changes', async () => {
    const mockMetrics1 = { date: '2025-01-15', metrics: [] };
    const mockMetrics2 = { date: '2025-01-16', metrics: [] };

    (api.getMetrics as jest.Mock)
      .mockResolvedValueOnce(mockMetrics1)
      .mockResolvedValueOnce(mockMetrics2);

    const { result, rerender } = renderHook(
      ({ date }) => useMetrics(date),
      { initialProps: { date: '2025-01-15' } }
    );

    await waitFor(() => {
      expect(result.current.metrics).toEqual(mockMetrics1);
    });

    rerender({ date: '2025-01-16' });

    await waitFor(() => {
      expect(result.current.metrics).toEqual(mockMetrics2);
    });

    expect(api.getMetrics).toHaveBeenCalledTimes(2);
  });
});