import mongoose, { Schema, Document } from "mongoose";

export interface IEvent extends Document {
  batchId: string;
  userId: string;
  eventType: string;
  timestamp: Date;
  metadata?: Record<string, any>;
  processed: boolean;
  createdAt: Date;
}

const EventSchema = new Schema<IEvent>({
  batchId: { type: String, required: true, index: true },
  userId: { type: String, required: true, index: true },
  eventType: { type: String, required: true, index: true },
  timestamp: { type: Date, required: true, index: true },
  metadata: { type: Schema.Types.Mixed },
  processed: { type: Boolean, default: false, index: true },
  createdAt: { type: Date, default: Date.now },
});

// Compound indexes for efficient queries
EventSchema.index({ batchId: 1, processed: 1 });
EventSchema.index({ timestamp: 1, eventType: 1 });
EventSchema.index({ userId: 1, timestamp: -1 });

export const Event = mongoose.model<IEvent>("Event", EventSchema);
