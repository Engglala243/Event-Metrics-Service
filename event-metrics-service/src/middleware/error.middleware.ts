import { FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import { logger } from '../utils/logger';

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  const correlationId = request.headers['x-correlation-id'] as string;
  
  logger.error({
    error: {
      message: error.message,
      stack: error.stack,
      code: error.code
    },
    correlationId,
    method: request.method,
    url: request.url
  }, 'Request error');

  // Handle validation errors
  if (error.validation) {
    return reply.status(400).send({
      error: 'Validation Error',
      message: 'Invalid request data',
      details: error.validation,
      correlationId
    });
  }

  // Handle known error types
  const statusCode = error.statusCode || 500;
  const errorName = error.name || 'Internal Server Error';
  
  return reply.status(statusCode).send({
    error: errorName,
    message: error.message || 'An unexpected error occurred',
    correlationId
  });
}