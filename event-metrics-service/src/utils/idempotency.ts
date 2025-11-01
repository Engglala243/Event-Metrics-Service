import { Redis } from 'ioredis';
import { config } from '../config/env';
import { logger } from './logger';

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password
});

export class IdempotencyService {
  private static readonly TTL = 3600; // 1 hour

  static async checkAndSet(key: string, value: string): Promise<boolean> {
    try {
      const result = await redis.set(key, value, 'EX', this.TTL, 'NX');
      return result === 'OK';
    } catch (error) {
      logger.error({ error, key }, 'Idempotency check failed');
      return false;
    }
  }

  static async get(key: string): Promise<string | null> {
    try {
      return await redis.get(key);
    } catch (error) {
      logger.error({ error, key }, 'Idempotency get failed');
      return null;
    }
  }

  static async remove(key: string): Promise<void> {
    try {
      await redis.del(key);
    } catch (error) {
      logger.error({ error, key }, 'Idempotency remove failed');
    }
  }
}