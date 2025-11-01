import { ValidationService } from '../../services/validation.service';

describe('ValidationService', () => {
  describe('validateRow', () => {
    it('should validate a correct row', () => {
      const row = {
        userId: 'user123',
        eventType: 'click',
        timestamp: '2025-01-15T10:30:00Z'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.row).toEqual({
        userId: 'user123',
        eventType: 'click',
        timestamp: '2025-01-15T10:30:00Z',
        metadata: undefined
      });
    });

    it('should fail validation for missing userId', () => {
      const row = {
        eventType: 'click',
        timestamp: '2025-01-15T10:30:00Z'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Row 1: Missing required field 'userId'");
    });

    it('should fail validation for missing eventType', () => {
      const row = {
        userId: 'user123',
        timestamp: '2025-01-15T10:30:00Z'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Row 1: Missing required field 'eventType'");
    });

    it('should fail validation for missing timestamp', () => {
      const row = {
        userId: 'user123',
        eventType: 'click'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Row 1: Missing required field 'timestamp'");
    });

    it('should fail validation for invalid eventType', () => {
      const row = {
        userId: 'user123',
        eventType: 'invalid_type',
        timestamp: '2025-01-15T10:30:00Z'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain('Invalid eventType');
    });

    it('should fail validation for invalid timestamp format', () => {
      const row = {
        userId: 'user123',
        eventType: 'click',
        timestamp: 'invalid-date'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Row 1: Invalid timestamp format');
    });

    it('should fail validation for future timestamp', () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      const row = {
        userId: 'user123',
        eventType: 'click',
        timestamp: futureDate.toISOString()
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Row 1: Timestamp cannot be in the future');
    });

    it('should fail validation for invalid userId format', () => {
      const row = {
        userId: 'user@#$%',
        eventType: 'click',
        timestamp: '2025-01-15T10:30:00Z'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Row 1: Invalid userId format');
    });

    it('should validate row with valid metadata', () => {
      const row = {
        userId: 'user123',
        eventType: 'click',
        timestamp: '2025-01-15T10:30:00Z',
        metadata: '{"page": "home", "button": "signup"}'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(true);
      expect(result.row?.metadata).toBe('{"page": "home", "button": "signup"}');
    });

    it('should fail validation for invalid metadata JSON', () => {
      const row = {
        userId: 'user123',
        eventType: 'click',
        timestamp: '2025-01-15T10:30:00Z',
        metadata: '{invalid json}'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Row 1: Invalid metadata JSON format');
    });

    it('should normalize eventType to lowercase', () => {
      const row = {
        userId: 'user123',
        eventType: 'CLICK',
        timestamp: '2025-01-15T10:30:00Z'
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(true);
      expect(result.row?.eventType).toBe('click');
    });

    it('should trim whitespace from fields', () => {
      const row = {
        userId: '  user123  ',
        eventType: '  CLICK  ',
        timestamp: '  2025-01-15T10:30:00Z  '
      };

      const result = ValidationService.validateRow(row, 1);

      expect(result.valid).toBe(true);
      expect(result.row?.userId).toBe('user123');
      expect(result.row?.eventType).toBe('click');
      expect(result.row?.timestamp).toBe('2025-01-15T10:30:00Z');
    });
  });
});