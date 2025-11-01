import { Worker, Job, Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { config } from '../config/env';
import { ProcessBatchJobData, QueueService } from '../services/queue.service';
import { MetricsService } from '../services/metrics.service';
import { Batch } from '../models/Batch';
import { Event } from '../models/Event';
import { logger } from '../utils/logger';

const redisConnection = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: null
});

interface JobWeight {
  weight: 'light' | 'heavy';
  eventCount: number;
}

async function calculateJobWeight(batchId: string): Promise<JobWeight> {
  const eventCount = await Event.countDocuments({ batchId });
  
  // Define threshold for heavy jobs
  const HEAVY_THRESHOLD = 1000;
  
  return {
    weight: eventCount > HEAVY_THRESHOLD ? 'heavy' : 'light',
    eventCount
  };
}

const metricsService = new MetricsService();

export function startDynamicConcurrencyWorker() {
  // Create separate queues for light and heavy jobs
  const lightJobWorker = new Worker<ProcessBatchJobData>(
    'event-processing-light',
    async (job: Job<ProcessBatchJobData>) => {
      const { batchId, correlationId } = job.data;
      const log = logger.child({ correlationId, batchId, jobId: job.id, weight: 'light' });

      log.info('Processing light batch job');

      try {
        await Batch.findOneAndUpdate({ batchId }, { status: 'processing' });
        await metricsService.computeDailyMetrics(batchId, correlationId);
        await Batch.findOneAndUpdate({ 
          batchId 
        }, { 
          status: 'completed',
          processedAt: new Date()
        });

        log.info('Light batch processing completed');
      } catch (error: any) {
        log.error({ error }, 'Light batch processing failed');
        await Batch.findOneAndUpdate({ batchId }, { 
          status: 'failed',
          $push: { validationErrors: error.message }
        });
        throw error;
      }
    },
    {
      connection: redisConnection,
      concurrency: 50, // High concurrency for light jobs
      limiter: {
        max: 50,
        duration: 1000
      }
    }
  );

  const heavyJobWorker = new Worker<ProcessBatchJobData>(
    'event-processing-heavy',
    async (job: Job<ProcessBatchJobData>) => {
      const { batchId, correlationId } = job.data;
      const log = logger.child({ correlationId, batchId, jobId: job.id, weight: 'heavy' });

      log.info('Processing heavy batch job');

      try {
        await Batch.findOneAndUpdate({ batchId }, { status: 'processing' });
        await metricsService.computeDailyMetrics(batchId, correlationId);
        await Batch.findOneAndUpdate({ 
          batchId 
        }, { 
          status: 'completed',
          processedAt: new Date()
        });

        log.info('Heavy batch processing completed');
      } catch (error: any) {
        log.error({ error }, 'Heavy batch processing failed');
        await Batch.findOneAndUpdate({ batchId }, { 
          status: 'failed',
          $push: { validationErrors: error.message }
        });
        throw error;
      }
    },
    {
      connection: redisConnection,
      concurrency: 5, // Low concurrency for heavy jobs
      limiter: {
        max: 5,
        duration: 1000
      }
    }
  );

  // Error handlers
  lightJobWorker.on('completed', (job) => {
    logger.info({ jobId: job.id, weight: 'light' }, 'Job completed');
  });

  lightJobWorker.on('failed', async (job, error) => {
    logger.error({ jobId: job?.id, error, weight: 'light' }, 'Job failed');
    if (job && job.attemptsMade >= 3) {
      await QueueService.moveToDeadLetter(job, error);
    }
  });

  heavyJobWorker.on('completed', (job) => {
    logger.info({ jobId: job.id, weight: 'heavy' }, 'Job completed');
  });

  heavyJobWorker.on('failed', async (job, error) => {
    logger.error({ jobId: job?.id, error, weight: 'heavy' }, 'Job failed');
    if (job && job.attemptsMade >= 3) {
      await QueueService.moveToDeadLetter(job, error);
    }
  });

  logger.info('Dynamic concurrency workers started');
  return { lightJobWorker, heavyJobWorker };
}

// Update QueueService to route jobs based on weight
export async function addProcessingJobWithWeight(
  batchId: string, 
  correlationId: string
): Promise<string> {
  const { weight, eventCount } = await calculateJobWeight(batchId);
  
  const queueName = weight === 'light' ? 'event-processing-light' : 'event-processing-heavy';
  
  const queue = new Queue(queueName, {
    connection: redisConnection
  });

  const job = await queue.add(
    'process-batch',
    { batchId, correlationId },
    {
      jobId: `batch-${batchId}`,
      removeOnComplete: true
    }
  );

  logger.info({ 
    batchId, 
    jobId: job.id, 
    correlationId, 
    weight,
    eventCount 
  }, 'Job added to weighted queue');

  return job.id!;
}