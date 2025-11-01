import mongoose from "mongoose";
import { config } from "./env";
import { logger } from "../utils/logger";

export async function connectDatabase() {
  try {
    await mongoose.connect(config.mongodb.uri);
    logger.info("MongoDB connected successfully");
  } catch (error) {
    logger.error({ error }, "MongoDB connection failed");
    process.exit(1);
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  logger.info("MongoDB disconnected");
}
