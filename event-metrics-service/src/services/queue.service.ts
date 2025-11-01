import { Queue, Worker, Job } from "bullmq";
import { Redis } from "ioredis";
import { config } from "../config/env";
import { logger } from "../utils/logger";

const redisConnection = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: null,
});

export interface ProcessBatchJobData {
  batchId: string;
  correlationId: string;
}

export class QueueService {
  private static eventQueue: Queue<ProcessBatchJobData>;
  private static deadLetterQueue: Queue;

  static initialize() {
    this.eventQueue = new Queue("event-processing", {
      connection: redisConnection,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 2000,
        },
        removeOnComplete: {
          count: 100,
          age: 3600,
        },
        removeOnFail: false,
      },
    });

    this.deadLetterQueue = new Queue("dead-letter", {
      connection: redisConnection,
    });

    logger.info("Queues initialized");
  }

  static async addProcessingJob(
    batchId: string,
    correlationId: string
  ): Promise<string> {
    const job = await this.eventQueue.add(
      "process-batch",
      { batchId, correlationId },
      {
        jobId: `batch-${batchId}`, // Idempotency key
        removeOnComplete: true,
      }
    );

    logger.info(
      { batchId, jobId: job.id, correlationId },
      "Job added to queue"
    );
    return job.id!;
  }

  static async moveToDeadLetter(job: Job, error: Error): Promise<void> {
    await this.deadLetterQueue.add("failed-job", {
      originalJob: job.asJSON(),
      error: {
        message: error.message,
        stack: error.stack,
      },
      failedAt: new Date().toISOString(),
    });
  }

  static async getDeadLetterJobs(queueName: string): Promise<any[]> {
    if (queueName !== "event-processing") {
      throw new Error("Invalid queue name");
    }

    const jobs = await this.deadLetterQueue.getJobs(["completed", "waiting"]);
    return jobs.map((job) => job.asJSON());
  }

  static getQueue() {
    return this.eventQueue;
  }
}
