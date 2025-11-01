import mongoose, { Schema, Document } from "mongoose";

export interface IBatch extends Document {
  batchId: string;
  filename: string;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  status: "uploaded" | "processing" | "completed" | "failed";
  uploadedAt: Date;
  processedAt?: Date;
  validationErrors?: string[];
}

const BatchSchema = new Schema<IBatch>({
  batchId: { type: String, required: true, unique: true, index: true },
  filename: { type: String, required: true },
  totalRows: { type: Number, required: true },
  validRows: { type: Number, default: 0 },
  invalidRows: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ["uploaded", "processing", "completed", "failed"],
    default: "uploaded",
    index: true,
  },
  uploadedAt: { type: Date, default: Date.now },
  processedAt: { type: Date },
  validationErrors: [{ type: String }],
});

export const Batch = mongoose.model<IBatch>("Batch", BatchSchema);
