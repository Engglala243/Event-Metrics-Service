import { FastifyRequest, FastifyReply } from "fastify";
import { config } from "../config/env";

export async function adminAuthMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const apiKey = request.headers["x-api-key"];

  if (!apiKey || apiKey !== config.admin.apiKey) {
    return reply.status(401).send({
      error: "Unauthorized",
      message: "Invalid or missing API key",
    });
  }
}
