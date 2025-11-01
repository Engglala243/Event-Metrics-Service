import { useState, useCallback } from 'react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export function useBatches() {
  const [isProcessing, setIsProcessing] = useState(false);

  const processBatch = useCallback(async (batchId: string) => {
    setIsProcessing(true);

    try {
      const response = await api.processBatch(batchId);
      toast.success(`Batch processing started! Job ID: ${response.jobId}`);
      return response;
    } catch (error: any) {
      toast.error(`Failed to process batch: ${error.message}`);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    processBatch,
    isProcessing,
  };
}