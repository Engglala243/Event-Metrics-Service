import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { correlationMiddleware } from "./middleware/correlation.middleware";
import { uploadRoutes } from "./routes/upload.routes";
import { batchRoutes } from "./routes/batch.routes";
import { metricsRoutes } from "./routes/metrics.routes";
import { queueRoutes } from "./routes/queue.routes";
import { logger } from "./utils/logger";
import { config } from "./config/env";

export async function buildApp() {
  const app = Fastify({
    logger: false, // Using custom pino logger
    requestIdHeader: "x-request-id",
    requestIdLogLabel: "requestId",
    disableRequestLogging: false,
    maxParamLength: 200,
    ajv: {
      customOptions: {
        strict: false,
        removeAdditional: false,
        useDefaults: true,
        coerceTypes: true,
        keywords: ['example']
      }
    }
  });

  // Register CORS
  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  // Register multipart for file uploads
  await app.register(multipart, {
    limits: {
      fileSize: config.upload.maxFileSize,
      files: 1,
    },
  });

  // Register Swagger
  await app.register(swagger, {
    mode: 'dynamic',
    openapi: {
      info: {
        title: 'Event Metrics Service API',
        description: 'Scalable service for processing user event CSVs and computing daily metrics',
        version: '1.0.0',
        contact: {
          name: 'API Support',
          email: 'support@example.com'
        },
        license: {
          name: 'MIT',
          url: 'https://opensource.org/licenses/MIT'
        }
      },
      servers: [
        {
          url: `http://localhost:${config.port}`,
          description: 'Development server'
        },
        {
          url: 'https://api.production.com',
          description: 'Production server'
        }
      ],
      tags: [
        { 
          name: 'uploads', 
          description: 'CSV upload endpoints for event ingestion' 
        },
        { 
          name: 'batches', 
          description: 'Batch processing management' 
        },
        { 
          name: 'metrics', 
          description: 'Query computed metrics' 
        },
        { 
          name: 'admin', 
          description: 'Administrative endpoints (requires API key)' 
        },
        { 
          name: 'health', 
          description: 'Service health checks' 
        }
      ],
      components: {
        securitySchemes: {
          apiKey: {
            type: 'apiKey',
            name: 'x-api-key',
            in: 'header',
            description: 'Admin API key for protected endpoints'
          }
        },
        schemas: {
          UploadResponse: {
            type: 'object',
            properties: {
              batchId: { 
                type: 'string', 
                format: 'uuid',
                description: 'Unique identifier for the uploaded batch' 
              },
              message: { 
                type: 'string',
                example: 'File uploaded successfully'
              }
            }
          },
          ProcessBatchResponse: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              batchId: { type: 'string', format: 'uuid' },
              jobId: { type: 'string' }
            }
          },
          MetricsResponse: {
            type: 'object',
            properties: {
              date: { 
                type: 'string', 
                format: 'date',
                example: '2025-01-15'
              },
              metrics: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    eventType: { 
                      type: 'string',
                      enum: ['click', 'view', 'purchase', 'signup', 'login']
                    },
                    totalEvents: { type: 'integer' },
                    uniqueUsers: { type: 'integer' },
                    eventsByHour: { 
                      type: 'object',
                      additionalProperties: { type: 'integer' }
                    }
                  }
                }
              }
            }
          },
          Error: {
            type: 'object',
            properties: {
              error: { type: 'string' },
              message: { type: 'string' },
              correlationId: { type: 'string', format: 'uuid' }
            }
          }
        }
      }
    }
  });

  await app.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: false,
    },
    staticCSP: true,
    transformStaticCSP: (header) => header,
  });

  // Global hooks
  app.addHook("onRequest", correlationMiddleware);

  app.addHook("onRequest", async (request, reply) => {
    logger.info(
      {
        method: request.method,
        url: request.url,
        correlationId: request.headers["x-correlation-id"],
      },
      "Incoming request"
    );
  });

  app.addHook("onResponse", async (request, reply) => {
    const responseTime = reply.elapsedTime || 0;
    logger.info(
      {
        method: request.method,
        url: request.url,
        statusCode: reply.statusCode,
        correlationId: request.headers["x-correlation-id"],
        responseTime,
      },
      "Request completed"
    );
  });

  // Error handler
  app.setErrorHandler((error, request, reply) => {
    logger.error(
      {
        error,
        correlationId: request.headers["x-correlation-id"],
      },
      "Request error"
    );

    reply.status(error.statusCode || 500).send({
      error: error.name || "Internal Server Error",
      message: error.message,
      correlationId: request.headers["x-correlation-id"],
    });
  });

  // Register routes
  await app.register(uploadRoutes);
  await app.register(batchRoutes);
  await app.register(metricsRoutes);
  await app.register(queueRoutes);

  // Health check
  app.get('/health', {
    schema: {
      tags: ['health'],
      description: 'Check service health status',
      response: {
        200: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'healthy' },
            timestamp: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  }, async () => {
    return {
      status: "healthy",
      timestamp: new Date().toISOString(),
    };
  });

  return app;
}
