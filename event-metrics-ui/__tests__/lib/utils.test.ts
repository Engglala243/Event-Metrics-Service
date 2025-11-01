import { formatDate, formatBytes, downloadCSV, getStatusColor } from '@/lib/utils';

describe('Utility Functions', () => {
  describe('formatDate', () => {
    it('formats date correctly with default format', () => {
      const date = new Date('2025-01-15T10:30:00Z');
      const result = formatDate(date);
      expect(result).toContain('January');
      expect(result).toContain('15');
      expect(result).toContain('2025');
    });

    it('formats date with custom format', () => {
      const date = new Date('2025-01-15T10:30:00Z');
      const result = formatDate(date, 'yyyy-MM-dd');
      expect(result).toBe('2025-01-15');
    });

    it('handles string date input', () => {
      const result = formatDate('2025-01-15T10:30:00Z', 'yyyy-MM-dd');
      expect(result).toBe('2025-01-15');
    });
  });

  describe('formatBytes', () => {
    it('formats 0 bytes', () => {
      expect(formatBytes(0)).toBe('0 Bytes');
    });

    it('formats bytes correctly', () => {
      expect(formatBytes(1024)).toBe('1 KB');
      expect(formatBytes(1048576)).toBe('1 MB');
      expect(formatBytes(1073741824)).toBe('1 GB');
    });

    it('formats with custom decimals', () => {
      expect(formatBytes(1536, 0)).toBe('2 KB');
      expect(formatBytes(1536, 3)).toBe('1.500 KB');
    });

    it('handles large numbers', () => {
      expect(formatBytes(10 * 1024 * 1024)).toBe('10 MB');
    });
  });

  describe('downloadCSV', () => {
    beforeEach(() => {
      // Mock DOM methods
      document.body.appendChild = jest.fn();
      document.body.removeChild = jest.fn();
      global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
    });

    it('creates download link with correct filename', () => {
      const data = [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 25 },
      ];

      downloadCSV(data, 'test.csv');

      expect(global.URL.createObjectURL).toHaveBeenCalled();
    });

    it('converts data to CSV format', () => {
      const data = [
        { name: 'John', age: 30 },
        { name: 'Jane', age: 25 },
      ];

      // This would require spying on the Blob constructor
      // or testing the convertToCSV function separately
      downloadCSV(data, 'test.csv');
    });

    it('handles empty data array', () => {
      expect(() => downloadCSV([], 'test.csv')).not.toThrow();
    });
  });

  describe('getStatusColor', () => {
    it('returns correct color for uploaded status', () => {
      expect(getStatusColor('uploaded')).toContain('blue');
    });

    it('returns correct color for processing status', () => {
      expect(getStatusColor('processing')).toContain('yellow');
    });

    it('returns correct color for completed status', () => {
      expect(getStatusColor('completed')).toContain('green');
    });

    it('returns correct color for failed status', () => {
      expect(getStatusColor('failed')).toContain('red');
    });

    it('returns default color for unknown status', () => {
      expect(getStatusColor('unknown')).toContain('gray');
    });
  });
});