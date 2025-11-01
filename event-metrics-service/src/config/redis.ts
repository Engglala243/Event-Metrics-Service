import { Redis } from "ioredis";
import { config } from "./env";
import { logger } from "../utils/logger";

let redisClient: Redis;

export function createRedisConnection(): Redis {
  if (!redisClient) {
    redisClient = new Redis({
      host: config.redis.host,
      port: config.redis.port,
      password: config.redis.password,
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
      lazyConnect: true,
      retryStrategy: (times) => Math.min(times * 100, 3000),
    });

    redisClient.on("connect", () => {
      logger.info("Redis connected");
    });

    redisClient.on("error", (error) => {
      logger.error({ error }, "Redis connection error");
    });

    redisClient.on("close", () => {
      logger.info("Redis connection closed");
    });
  }

  return redisClient;
}

export function getRedisClient(): Redis {
  if (!redisClient) {
    throw new Error(
      "Redis client not initialized. Call createRedisConnection() first."
    );
  }
  return redisClient;
}

export async function disconnectRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    logger.info("Redis disconnected");
  }
}
