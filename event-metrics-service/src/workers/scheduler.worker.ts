import { Queue, Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { config } from '../config/env';
import { MetricsService } from '../services/metrics.service';
import { Batch } from '../models/Batch';
import { logger } from '../utils/logger';

const redisConnection = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password,
  maxRetriesPerRequest: null
});

const schedulerQueue = new Queue('scheduler', {
  connection: redisConnection
});

export async function setupScheduledJobs() {
  // Schedule daily reprocessing at midnight UTC
  await schedulerQueue.add(
    'reprocess-daily-metrics',
    {},
    {
      repeat: {
        pattern: '0 0 * * *', // Cron: Every day at midnight
        tz: 'UTC'
      }
    }
  );

  logger.info('Scheduled jobs configured');
}

export function startSchedulerWorker() {
  const worker = new Worker(
    'scheduler',
    async (job) => {
      logger.info({ jobName: job.name }, 'Running scheduled job');

      if (job.name === 'reprocess-daily-metrics') {
        const metricsService = new MetricsService();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const dateStr = yesterday.toISOString().split('T')[0];

        // Find all completed batches from yesterday
        const batches = await Batch.find({
          status: 'completed',
          processedAt: {
            $gte: new Date(yesterday.setHours(0, 0, 0, 0)),
            $lt: new Date(yesterday.setHours(23, 59, 59, 999))
          }
        });

        logger.info({ batchCount: batches.length, date: dateStr }, 'Reprocessing metrics');

        for (const batch of batches) {
          await metricsService.computeDailyMetrics(batch.batchId, `scheduler-${job.id}`);
        }

        logger.info({ date: dateStr }, 'Daily metrics reprocessing completed');
      }
    },
    {
      connection: redisConnection,
      concurrency: 1
    }
  );

  worker.on('completed', (job) => {
    logger.info({ jobId: job.id }, 'Scheduled job completed');
  });

  worker.on('failed', (job, error) => {
    logger.error({ jobId: job?.id, error }, 'Scheduled job failed');
  });

  logger.info('Scheduler worker started');
  return worker;
}