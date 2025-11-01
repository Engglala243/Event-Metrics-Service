import { Worker, Job } from "bullmq";
import { Redis } from "ioredis";
import { config } from "../config/env";
import { ProcessBatchJobData, QueueService } from "../services/queue.service";
import { MetricsService } from "../services/metrics.service";
import { Batch } from "../models/Batch";
import { metricsCollector } from "../utils/metrics";
import { logger } from "../utils/logger";

const redisConnection = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: null,
});

const metricsService = new MetricsService();

export function startEventWorker() {
  const worker = new Worker<ProcessBatchJobData>(
    "event-processing",
    async (job: Job<ProcessBatchJobData>) => {
      const startTime = Date.now();
      const { batchId, correlationId } = job.data;
      const log = logger.child({ correlationId, batchId, jobId: job.id });

      log.info("Processing batch job started");

      try {
        // Update batch status
        await Batch.findOneAndUpdate({ batchId }, { status: "processing" });

        // Compute metrics
        await metricsService.computeDailyMetrics(batchId, correlationId);

        // Update batch status
        await Batch.findOneAndUpdate(
          { batchId },
          {
            status: "completed",
            processedAt: new Date(),
          }
        );

        const duration = Date.now() - startTime;
        metricsCollector.recordJobDuration(job.id!, duration, 'success');
        
        log.info({ duration }, "Batch processing completed successfully");
      } catch (error: any) {
        const duration = Date.now() - startTime;
        metricsCollector.recordJobDuration(job.id!, duration, 'failure');
        metricsCollector.recordJobFailure(job.id!, error.message);
        
        log.error({ error, duration }, "Batch processing failed");

        await Batch.findOneAndUpdate(
          { batchId },
          {
            status: "failed",
            $push: { validationErrors: error.message },
          }
        );

        throw error;
      }
    },
    {
      connection: redisConnection,
      concurrency: 5,
      limiter: {
        max: 10,
        duration: 1000,
      },
    }
  );

  worker.on("completed", (job) => {
    logger.info({ jobId: job.id }, "Job completed");
  });

  worker.on("failed", async (job, error) => {
    logger.error({ jobId: job?.id, error }, "Job failed");

    if (job && job.attemptsMade >= 3) {
      await QueueService.moveToDeadLetter(job, error);
    }
  });

  worker.on("error", (error) => {
    logger.error({ error }, "Worker error");
  });

  logger.info("Event worker started");
  return worker;
}
