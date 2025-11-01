export interface EventRow {
  userId: string;
  eventType: 'click' | 'view' | 'purchase' | 'signup' | 'login';
  timestamp: string;
  metadata?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  row?: EventRow;
}

export interface ProcessBatchJobData {
  batchId: string;
  correlationId: string;
}

export interface MetricData {
  date: string;
  eventType: string;
  totalEvents: number;
  uniqueUsers: number;
  eventsByHour: Record<string, number>;
}

export interface BatchStatus {
  batchId: string;
  filename: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  uploadedAt: Date;
  processedAt?: Date;
  errors?: string[];
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
  correlationId?: string;
}

export interface UploadResponse {
  batchId: string;
  message: string;
}

export interface ProcessBatchResponse {
  message: string;
  batchId: string;
  jobId: string;
}

export interface MetricsResponse {
  date: string;
  metrics: MetricData[];
}

export interface DeadLetterJob {
  id: string;
  data: any;
  error: {
    message: string;
    stack?: string;
  };
  failedAt: string;
}