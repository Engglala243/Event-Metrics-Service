import { FastifyInstance } from "fastify";
import { QueueService } from "../services/queue.service";
import { adminAuthMiddleware } from "../middleware/auth.middleware";
import { logger } from "../utils/logger";

export async function queueRoutes(fastify: FastifyInstance) {
  fastify.get('/queues/:name/dlq', {
    preHandler: adminAuthMiddleware,
    schema: {
      tags: ['admin'],
      description: 'Get dead letter queue jobs for a specific queue',
      security: [{ apiKey: [] }],
      params: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Queue name'
          }
        },
        required: ['name']
      },
      response: {
        200: {
          type: 'object',
          properties: {
            queue: { type: 'string' },
            deadLetterJobs: {
              type: 'array',
              items: { type: 'object' }
            },
            count: { type: 'integer' }
          }
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
      const { name } = request.params as { name: string };
      const correlationId = request.headers["x-correlation-id"] as string;
      const log = logger.child({ correlationId, queueName: name });

      try {
        const dlqJobs = await QueueService.getDeadLetterJobs(name);

        log.info({ jobCount: dlqJobs.length }, "Dead letter jobs retrieved");

        return reply.status(200).send({
          queue: name,
          deadLetterJobs: dlqJobs,
          count: dlqJobs.length,
        });
      } catch (error: any) {
        log.error({ error }, "Failed to retrieve dead letter jobs");
        return reply.status(500).send({
          error: "Internal Server Error",
          message: error.message,
        });
      }
    }
  );
}
