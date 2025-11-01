import axios, { AxiosError } from 'axios';
import type {
  UploadResponse,
  ProcessBatchResponse,
  MetricsResponse,
  DeadLetterJob,
  ApiError,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
const ADMIN_API_KEY = process.env.NEXT_PUBLIC_ADMIN_API_KEY;

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for correlation ID
apiClient.interceptors.request.use((config) => {
  const correlationId = `ui-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  config.headers['x-correlation-id'] = correlationId;
  return config;
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
    throw new Error(errorMessage);
  }
);

export const api = {
  // Upload CSV file
  uploadCSV: async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<UploadResponse>('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  // Get all batches
  getBatches: async (params?: {
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{
    batches: any[];
    total: number;
    limit: number;
    offset: number;
  }> => {
    const response = await apiClient.get('/batches', { params });
    return response.data;
  },

  // Process batch
  processBatch: async (batchId: string): Promise<ProcessBatchResponse> => {
    const response = await apiClient.post<ProcessBatchResponse>(
      `/batches/${batchId}/process`
    );
    return response.data;
  },

  // Get metrics by date
  getMetrics: async (date: string): Promise<MetricsResponse> => {
    const response = await apiClient.get<MetricsResponse>('/metrics', {
      params: { date },
    });
    return response.data;
  },

  // Get dead letter queue (admin only)
  getDeadLetterQueue: async (queueName: string): Promise<DeadLetterJob[]> => {
    const response = await apiClient.get(`/queues/${queueName}/dlq`, {
      headers: {
        'x-api-key': ADMIN_API_KEY,
      },
    });
    return response.data.deadLetterJobs;
  },

  // Health check
  healthCheck: async (): Promise<{ status: string; timestamp: string }> => {
    const response = await apiClient.get('/health');
    return response.data;
  },
};