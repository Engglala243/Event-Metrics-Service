import { renderHook, act, waitFor } from '@testing-library/react';
import { useUpload } from '@/hooks/useUpload';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

jest.mock('@/lib/api');
jest.mock('react-hot-toast');

describe('useUpload Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with correct default values', () => {
    const { result } = renderHook(() => useUpload());

    expect(result.current.isUploading).toBe(false);
    expect(result.current.uploadProgress).toBe(0);
  });

  it('uploads file successfully', async () => {
    const mockResponse = { batchId: 'test-batch-id', message: 'Success' };
    (api.uploadCSV as jest.Mock).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useUpload());
    const file = new File(['test'], 'test.csv', { type: 'text/csv' });

    let response;
    await act(async () => {
      response = await result.current.uploadFile(file);
    });

    expect(response).toEqual(mockResponse);
    expect(toast.success).toHaveBeenCalled();
  });

  it('sets isUploading to true during upload', async () => {
    (api.uploadCSV as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ batchId: 'test' }), 100))
    );

    const { result } = renderHook(() => useUpload());
    const file = new File(['test'], 'test.csv', { type: 'text/csv' });

    act(() => {
      result.current.uploadFile(file);
    });

    expect(result.current.isUploading).toBe(true);

    await waitFor(() => {
      expect(result.current.isUploading).toBe(false);
    });
  });

  it('handles upload errors', async () => {
    const error = new Error('Upload failed');
    (api.uploadCSV as jest.Mock).mockRejectedValue(error);

    const { result } = renderHook(() => useUpload());
    const file = new File(['test'], 'test.csv', { type: 'text/csv' });

    await act(async () => {
      try {
        await result.current.uploadFile(file);
      } catch (e) {
        expect(e).toEqual(error);
      }
    });

    expect(toast.error).toHaveBeenCalledWith('Upload failed: Upload failed');
    expect(result.current.isUploading).toBe(false);
  });

  it('updates upload progress', async () => {
    (api.uploadCSV as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ batchId: 'test' }), 300))
    );

    const { result } = renderHook(() => useUpload());
    const file = new File(['test'], 'test.csv', { type: 'text/csv' });

    act(() => {
      result.current.uploadFile(file);
    });

    await waitFor(() => {
      expect(result.current.uploadProgress).toBeGreaterThan(0);
    });

    await waitFor(() => {
      expect(result.current.isUploading).toBe(false);
    });
  });
});