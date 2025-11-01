import { useState } from 'react';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';

export function useUpload() {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadFile = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Simulate progress (in real app, use axios onUploadProgress)
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + 10, 90));
      }, 200);

      const response = await api.uploadCSV(file);

      clearInterval(progressInterval);
      setUploadProgress(100);

      toast.success(`File uploaded successfully! Batch ID: ${response.batchId}`);
      return response;
    } catch (error: any) {
      toast.error(`Upload failed: ${error.message}`);
      throw error;
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  return {
    uploadFile,
    isUploading,
    uploadProgress,
  };
}