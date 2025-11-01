import { FastifyRequest, FastifyReply } from 'fastify';
import { Redis } from 'ioredis';
import { config } from '../config/env';
import { logger } from '../utils/logger';

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password
});

export async function rateLimitMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const clientIp = request.ip;
  const key = `rate-limit:${clientIp}`;
  const window = config.rateLimit.window; // milliseconds
  const maxRequests = config.rateLimit.maxRequests;

  try {
    const current = await redis.incr(key);
    
    if (current === 1) {
      await redis.pexpire(key, window);
    }

    const ttl = await redis.pttl(key);

    reply.header('X-RateLimit-Limit', maxRequests);
    reply.header('X-RateLimit-Remaining', Math.max(0, maxRequests - current));
    reply.header('X-RateLimit-Reset', Date.now() + ttl);

    if (current > maxRequests) {
      logger.warn({ clientIp, requests: current }, 'Rate limit exceeded');
      
      return reply.status(429).send({
        error: 'Too Many Requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: Math.ceil(ttl / 1000)
      });
    }
  } catch (error) {
    logger.error({ error }, 'Rate limit check failed');
    // Fail open - allow request if rate limit check fails
  }
}