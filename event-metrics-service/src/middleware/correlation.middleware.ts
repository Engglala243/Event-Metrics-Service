import { FastifyRequest, FastifyReply } from "fastify";
import { v4 as uuidv4 } from "uuid";

export async function correlationMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const correlationId =
    (request.headers["x-correlation-id"] as string) || uuidv4();
  request.headers["x-correlation-id"] = correlationId;
  reply.header("x-correlation-id", correlationId);
}
