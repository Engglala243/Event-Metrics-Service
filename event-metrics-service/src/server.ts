import { buildApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { QueueService } from "./services/queue.service";
import { startEventWorker } from "./workers/event.worker";
import { setupScheduledJobs, startSchedulerWorker } from "./workers/scheduler.worker";
import { config } from "./config/env";
import { logger } from "./utils/logger";

async function start() {
  try {
    // Connect to MongoDB
    await connectDatabase();

    // Initialize queues
    QueueService.initialize();

    // Start workers
    const worker = startEventWorker();
    const schedulerWorker = startSchedulerWorker();
    await setupScheduledJobs();

    // Build and start Fastify app
    const app = await buildApp();

    await app.listen({
      port: config.port,
      host: "0.0.0.0",
    });

    logger.info(
      {
        port: config.port,
        nodeEnv: config.nodeEnv,
      },
      "Server started successfully"
    );

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info({ signal }, "Shutdown signal received");

      await worker.close();
      await schedulerWorker.close();
      await app.close();
      await disconnectDatabase();

      logger.info("Server shutdown completed");
      process.exit(0);
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    logger.error({ error }, "Failed to start server");
    process.exit(1);
  }
}

start();
