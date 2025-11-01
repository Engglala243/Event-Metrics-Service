import { FastifyInstance } from "fastify";
import { CSVService } from "../services/csv.service";
import { rateLimitMiddleware } from "../middleware/rate-limit.middleware";
import { logger } from "../utils/logger";

export async function uploadRoutes(fastify: FastifyInstance) {
  const csvService = new CSVService();

  fastify.post('/uploads', {
    preHandler: rateLimitMiddleware,
    schema: {
      tags: ['uploads'],
      description: 'Upload a CSV file containing user events',
      consumes: ['multipart/form-data'],
      response: {
        201: {
          description: 'File uploaded successfully',
          type: 'object',
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            message: { type: 'string' }
          }
        },
        400: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
            correlationId: { type: 'string' }
          }
        },
        413: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' }
          }
        },
        429: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
            retryAfter: { type: 'number' }
          }
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
            correlationId: { type: 'string' }
          }
        }
      }
    }
  }, async (request, reply) => {
    const correlationId = request.headers["x-correlation-id"] as string;
    const log = logger.child({ correlationId });

    try {
      const data = await request.file();

      if (!data) {
        return reply.status(400).send({
          error: "Bad Request",
          message: "No file uploaded",
        });
      }

      if (data.mimetype !== "text/csv" && !data.filename.endsWith(".csv")) {
        return reply.status(400).send({
          error: "Bad Request",
          message: "Only CSV files are allowed",
        });
      }

      const buffer = await data.toBuffer();

      if (buffer.length > 10 * 1024 * 1024) {
        // 10MB limit
        return reply.status(413).send({
          error: "Payload Too Large",
          message: "File size exceeds 10MB limit",
        });
      }

      const batchId = await csvService.processUpload(
        buffer,
        data.filename,
        correlationId
      );

      log.info({ batchId }, "Upload successful");

      return reply.status(201).send({
        batchId,
        message: "File uploaded successfully",
      });
    } catch (error: any) {
      log.error({ error }, "Upload failed");
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to process upload",
      });
    }
  });
}
