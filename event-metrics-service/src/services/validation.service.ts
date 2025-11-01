import { logger } from "../utils/logger";

export interface EventRow {
  userId: string;
  eventType: string;
  timestamp: string;
  metadata?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  row?: EventRow;
}

export class ValidationService {
  private static readonly REQUIRED_FIELDS = [
    "userId",
    "eventType",
    "timestamp",
  ];
  private static readonly EVENT_TYPES = [
    "click",
    "view",
    "purchase",
    "signup",
    "login",
  ];

  static validateRow(row: any, rowNumber: number): ValidationResult {
    const errors: string[] = [];

    // Trim all string fields first
    const trimmedRow = {
      ...row,
      userId: row.userId ? row.userId.toString().trim() : row.userId,
      eventType: row.eventType ? row.eventType.toString().trim() : row.eventType,
      timestamp: row.timestamp ? row.timestamp.toString().trim() : row.timestamp,
    };

    // Check required fields
    for (const field of this.REQUIRED_FIELDS) {
      if (!trimmedRow[field] || trimmedRow[field] === "") {
        errors.push(`Row ${rowNumber}: Missing required field '${field}'`);
      }
    }

    // Validate userId format
    if (trimmedRow.userId && !/^[a-zA-Z0-9_-]+$/.test(trimmedRow.userId)) {
      errors.push(`Row ${rowNumber}: Invalid userId format`);
    }

    // Validate eventType
    if (
      trimmedRow.eventType &&
      !this.EVENT_TYPES.includes(trimmedRow.eventType.toLowerCase())
    ) {
      errors.push(
        `Row ${rowNumber}: Invalid eventType. Must be one of: ${this.EVENT_TYPES.join(
          ", "
        )}`
      );
    }

    // Validate timestamp
    if (trimmedRow.timestamp) {
      const timestamp = new Date(trimmedRow.timestamp);
      if (isNaN(timestamp.getTime())) {
        errors.push(`Row ${rowNumber}: Invalid timestamp format`);
      } else if (timestamp > new Date()) {
        errors.push(`Row ${rowNumber}: Timestamp cannot be in the future`);
      }
    }

    // Validate metadata if present
    if (row.metadata) {
      try {
        JSON.parse(row.metadata);
      } catch {
        errors.push(`Row ${rowNumber}: Invalid metadata JSON format`);
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      row:
        errors.length === 0
          ? {
              userId: trimmedRow.userId,
              eventType: trimmedRow.eventType.toLowerCase(),
              timestamp: trimmedRow.timestamp,
              metadata: row.metadata,
            }
          : undefined,
    };
  }
}
