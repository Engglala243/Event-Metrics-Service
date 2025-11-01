export interface UploadResponse {
  batchId: string;
  message: string;
}

export interface Batch {
  batchId: string;
  filename: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  uploadedAt: string;
  processedAt?: string;
  errors?: string[];
}

export interface ProcessBatchResponse {
  message: string;
  batchId: string;
  jobId: string;
}

export interface Metric {
  eventType: string;
  totalEvents: number;
  uniqueUsers: number;
  eventsByHour: Record<string, number>;
  date?: string;
}

export interface MetricsResponse {
  date: string;
  metrics: Metric[];
}

export interface DeadLetterJob {
  id: string;
  name: string;
  data: any;
  failedReason: string;
  timestamp: string;
}

export interface ApiError {
  error: string;
  message: string;
  correlationId?: string;
}

export interface LogEntry {
  level: 'info' | 'error' | 'warn' | 'debug';
  message: string;
  timestamp: string;
  correlationId?: string;
  [key: string]: any;
}