import { logger } from './logger';

class MetricsCollector {
  private metrics: Map<string, any> = new Map();

  recordJobDuration(jobId: string, duration: number, status: 'success' | 'failure') {
    const key = `job_duration_${status}`;
    if (!this.metrics.has(key)) {
      this.metrics.set(key, []);
    }
    this.metrics.get(key).push({ jobId, duration, timestamp: Date.now() });
  }

  recordJobFailure(jobId: string, error: string) {
    const key = 'job_failures';
    if (!this.metrics.has(key)) {
      this.metrics.set(key, []);
    }
    this.metrics.get(key).push({ jobId, error, timestamp: Date.now() });
  }

  recordUpload(batchId: string, fileSize: number, rowCount: number) {
    const key = 'uploads';
    if (!this.metrics.has(key)) {
      this.metrics.set(key, []);
    }
    this.metrics.get(key).push({ batchId, fileSize, rowCount, timestamp: Date.now() });
  }

  getMetricsSummary() {
    const summary: any = {};
    
    for (const [key, values] of this.metrics.entries()) {
      summary[key] = {
        count: values.length,
        latest: values[values.length - 1]
      };
    }
    
    return summary;
  }

  clearOldMetrics(olderThanMs: number = 3600000) {
    const cutoff = Date.now() - olderThanMs;
    
    for (const [key, values] of this.metrics.entries()) {
      this.metrics.set(
        key,
        values.filter((v: any) => v.timestamp > cutoff)
      );
    }
  }
}

export const metricsCollector = new MetricsCollector();

// Periodically clear old metrics (every hour)
setInterval(() => {
  metricsCollector.clearOldMetrics();
  logger.debug('Old metrics cleared');
}, 3600000);