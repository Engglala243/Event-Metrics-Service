import { FastifyInstance } from "fastify";
import { MetricsService } from "../services/metrics.service";
import { adminAuthMiddleware } from "../middleware/auth.middleware";
import { metricsCollector } from "../utils/metrics";
import { logger } from "../utils/logger";

export async function metricsRoutes(fastify: FastifyInstance) {
  const metricsService = new MetricsService();

  fastify.get(
    "/metrics",
    {
      schema: {
        tags: ['metrics'],
        description: 'Get daily metrics for a specific date',
        querystring: {
          type: "object",
          properties: {
            date: {
              type: "string",
              pattern: "^\\d{4}-\\d{2}-\\d{2}$",
              description: "Date in YYYY-MM-DD format",
              example: "2025-01-15"
            },
          },
          required: ["date"],
        },
        response: {
          200: {
            description: "Daily metrics retrieved successfully",
            type: "object",
            properties: {
              date: { 
                type: "string",
                format: "date",
                example: "2025-01-15"
              },
              metrics: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    eventType: { 
                      type: "string",
                      enum: ["click", "view", "purchase", "signup", "login"],
                      example: "click"
                    },
                    totalEvents: { 
                      type: "integer",
                      example: 1500
                    },
                    uniqueUsers: { 
                      type: "integer",
                      example: 350
                    },
                    eventsByHour: { 
                      type: "object",
                      additionalProperties: { type: "integer" },
                      example: { "10": 150, "11": 200, "12": 180 }
                    },
                  },
                },
              },
            },
          },
          400: {
            description: "Invalid request parameters",
            type: "object",
            properties: {
              error: { type: "string", example: "Bad Request" },
              message: { type: "string", example: "Invalid date format. Use YYYY-MM-DD" },
            },
          },
          500: {
            description: "Internal server error",
            type: "object",
            properties: {
              error: { type: "string", example: "Internal Server Error" },
              message: { type: "string", example: "Failed to retrieve metrics" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { date } = request.query as { date?: string };
      const correlationId = request.headers["x-correlation-id"] as string;
      const log = logger.child({ correlationId, date });

      try {
        if (!date) {
          return reply.status(400).send({
            error: "Bad Request",
            message: "Date parameter is required (format: YYYY-MM-DD)",
          });
        }

        // Validate date format
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
          return reply.status(400).send({
            error: "Bad Request",
            message: "Invalid date format. Use YYYY-MM-DD",
          });
        }

        const metrics = await metricsService.getMetricsByDate(date);

        log.info({ metricsCount: metrics.length }, "Metrics retrieved");

        return reply.status(200).send({
          date,
          metrics,
        });
      } catch (error: any) {
        log.error({ error }, "Failed to retrieve metrics");
        return reply.status(500).send({
          error: "Internal Server Error",
          message: "Failed to retrieve metrics",
        });
      }
    }
  );

  fastify.get(
    "/metrics/stats",
    {
      preHandler: adminAuthMiddleware,
      schema: {
        tags: ['admin'],
        description: 'Get system metrics and statistics (Admin only)',
        security: [{ apiKey: [] }],
        response: {
          200: {
            description: "System statistics retrieved successfully",
            type: "object",
            properties: {
              stats: {
                type: "object",
                properties: {
                  totalRequests: { type: "integer" },
                  totalErrors: { type: "integer" },
                  averageResponseTime: { type: "number" },
                  activeConnections: { type: "integer" }
                }
              },
              timestamp: { 
                type: "string", 
                format: "date-time",
                example: "2025-01-15T10:30:00.000Z"
              }
            }
          },
          401: {
            description: "Unauthorized - Invalid or missing API key",
            type: "object",
            properties: {
              error: { type: "string", example: "Unauthorized" },
              message: { type: "string", example: "Invalid API key" }
            }
          }
        }
      },
    },
    async (request, reply) => {
      const stats = metricsCollector.getMetricsSummary();

      return reply.status(200).send({
        stats,
        timestamp: new Date().toISOString(),
      });
    }
  );
}
