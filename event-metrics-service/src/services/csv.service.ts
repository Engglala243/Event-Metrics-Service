import csv from "csv-parser";
import { Readable } from "stream";
import { Event } from "../models/Event";
import { Batch } from "../models/Batch";
import { ValidationService, EventRow } from "./validation.service";
import { logger } from "../utils/logger";
import { v4 as uuidv4 } from "uuid";

export class CSVService {
  async processUpload(
    fileBuffer: Buffer,
    filename: string,
    correlationId: string
  ): Promise<string> {
    const batchId = uuidv4();
    const log = logger.child({ correlationId, batchId, filename });

    log.info("Starting CSV upload processing");

    const validEvents: EventRow[] = [];
    const errors: string[] = [];
    let rowNumber = 0;

    return new Promise((resolve, reject) => {
      const stream = Readable.from(fileBuffer);

      stream
        .pipe(csv())
        .on("data", (row) => {
          rowNumber++;
          const result = ValidationService.validateRow(row, rowNumber);

          if (result.valid && result.row) {
            validEvents.push(result.row);
          } else {
            errors.push(...result.errors);
          }
        })
        .on("end", async () => {
          try {
            // Save valid events to database
            const eventDocs = validEvents.map((event) => ({
              batchId,
              userId: event.userId,
              eventType: event.eventType,
              timestamp: new Date(event.timestamp),
              metadata: event.metadata ? JSON.parse(event.metadata) : undefined,
              processed: false,
            }));

            if (eventDocs.length > 0) {
              await Event.insertMany(eventDocs);
            }

            // Create batch record
            await Batch.create({
              batchId,
              filename,
              totalRows: rowNumber,
              validRows: validEvents.length,
              invalidRows: errors.length,
              status: "uploaded",
              validationErrors: errors.slice(0, 100), // Limit stored errors
            });

            log.info(
              {
                totalRows: rowNumber,
                validRows: validEvents.length,
                invalidRows: errors.length,
              },
              "CSV upload completed"
            );

            resolve(batchId);
          } catch (error) {
            log.error({ error }, "Error saving events to database");
            reject(error);
          }
        })
        .on("error", (error) => {
          log.error({ error }, "Error parsing CSV");
          reject(error);
        });
    });
  }
}
