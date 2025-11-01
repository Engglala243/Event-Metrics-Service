import { FastifyInstance } from "fastify";
import { QueueService } from "../services/queue.service";
import { Batch } from "../models/Batch";
import { logger } from "../utils/logger";

export async function batchRoutes(fastify: FastifyInstance) {
  // Get all batches with optional filtering
  fastify.get('/batches', {
    schema: {
      tags: ['batches'],
      description: 'Get list of all batches with optional filtering',
      querystring: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            enum: ['uploaded', 'processing', 'completed', 'failed'],
            description: 'Filter by batch status'
          },
          limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20,
            description: 'Number of batches to return'
          },
          offset: {
            type: 'integer',
            minimum: 0,
            default: 0,
            description: 'Number of batches to skip'
          }
        }
      },
      response: {
        200: {
          type: 'object',
          properties: {
            batches: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  batchId: { type: 'string' },
                  filename: { type: 'string' },
                  totalRows: { type: 'integer' },
                  validRows: { type: 'integer' },
                  invalidRows: { type: 'integer' },
                  status: { type: 'string', enum: ['uploaded', 'processing', 'completed', 'failed'] },
                  uploadedAt: { type: 'string', format: 'date-time' },
                  processedAt: { type: 'string', format: 'date-time' },
                  errors: { type: 'array', items: { type: 'string' } }
                }
              }
            },
            total: { type: 'integer' },
            limit: { type: 'integer' },
            offset: { type: 'integer' }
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
    const { status, limit = 20, offset = 0 } = request.query as {
      status?: string;
      limit?: number;
      offset?: number;
    };
    const correlationId = request.headers["x-correlation-id"] as string;
    const log = logger.child({ correlationId });

    try {
      const filter: any = {};
      if (status) {
        filter.status = status;
      }

      const [batches, total] = await Promise.all([
        Batch.find(filter)
          .sort({ uploadedAt: -1 })
          .limit(limit)
          .skip(offset)
          .select('-__v')
          .lean(),
        Batch.countDocuments(filter)
      ]);

      const formattedBatches = batches.map(batch => ({
        batchId: batch.batchId,
        filename: batch.filename,
        totalRows: batch.totalRows,
        validRows: batch.validRows,
        invalidRows: batch.invalidRows,
        status: batch.status,
        uploadedAt: batch.uploadedAt.toISOString(),
        processedAt: batch.processedAt?.toISOString(),
        errors: batch.validationErrors || []
      }));

      log.info({ batchCount: batches.length, total }, "Batches retrieved");

      return reply.status(200).send({
        batches: formattedBatches,
        total,
        limit,
        offset
      });
    } catch (error: any) {
      log.error({ error }, "Failed to retrieve batches");
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to retrieve batches",
      });
    }
  });

  fastify.post('/batches/:id/process', {
    schema: {
      tags: ['batches'],
      description: 'Start processing a batch of uploaded events',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Batch ID' }
        },
        required: ['id']
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            batchId: { type: 'string' }
          }
        },
        202: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            batchId: { type: 'string' },
            jobId: { type: 'string' }
          }
        },
        404: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' }
          }
        },
        409: {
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
    const { id: batchId } = request.params as { id: string };
    const correlationId = request.headers["x-correlation-id"] as string;
    const log = logger.child({ correlationId, batchId });

    try {
      const batch = await Batch.findOne({ batchId });

      if (!batch) {
        return reply.status(404).send({
          error: "Not Found",
          message: "Batch not found",
        });
      }

      if (batch.status === "processing") {
        return reply.status(409).send({
          error: "Conflict",
          message: "Batch is already being processed",
        });
      }

      if (batch.status === "completed") {
        return reply.status(200).send({
          message: "Batch already processed",
          batchId,
        });
      }

      const jobId = await QueueService.addProcessingJob(batchId, correlationId);

      log.info({ jobId }, "Processing job enqueued");

      return reply.status(202).send({
        message: "Batch processing started",
        batchId,
        jobId,
      });
    } catch (error: any) {
      log.error({ error }, "Failed to enqueue processing job");
      return reply.status(500).send({
        error: "Internal Server Error",
        message: "Failed to start batch processing",
      });
    }
  });
}
