import mongoose, { Schema, Document } from "mongoose";

export interface IMetric extends Document {
  date: string; // YYYY-MM-DD
  eventType: string;
  totalEvents: number;
  uniqueUsers: number;
  eventsByHour: Record<string, number>;
  createdAt: Date;
  updatedAt: Date;
}

const MetricSchema = new Schema<IMetric>({
  date: { type: String, required: true, index: true },
  eventType: { type: String, required: true, index: true },
  totalEvents: { type: Number, default: 0 },
  uniqueUsers: { type: Number, default: 0 },
  eventsByHour: { type: Map, of: Number, default: {} },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

// Compound unique index
MetricSchema.index({ date: 1, eventType: 1 }, { unique: true });

export const Metric = mongoose.model<IMetric>("Metric", MetricSchema);
