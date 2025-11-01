import axios from 'axios';

// Create mock functions
const mockPost = jest.fn();
const mockGet = jest.fn();

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    post: mockPost,
    get: mockGet,
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  })),
}));

describe('API Client', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadCSV', () => {
    it('uploads CSV file successfully', async () => {
      const mockResponse = {
        data: { batchId: 'test-batch-id', message: 'Success' },
      };

      mockPost.mockResolvedValue(mockResponse);
      
      // Import api after setting up mocks
      const { api } = await import('@/lib/api');
      
      const file = new File(['test'], 'test.csv', { type: 'text/csv' });
      const result = await api.uploadCSV(file);

      expect(result).toEqual(mockResponse.data);
    });

    it('throws error on upload failure', async () => {
      // Simulate the interceptor behavior by throwing an Error directly
      mockPost.mockRejectedValue(new Error('Upload failed'));

      const { api } = await import('@/lib/api');
      const file = new File(['test'], 'test.csv', { type: 'text/csv' });

      await expect(api.uploadCSV(file)).rejects.toThrow('Upload failed');
    });
  });

  describe('processBatch', () => {
    it('processes batch successfully', async () => {
      const mockResponse = {
        data: {
          message: 'Processing started',
          batchId: 'test-batch-id',
          jobId: 'test-job-id',
        },
      };

      mockPost.mockResolvedValue(mockResponse);

      const { api } = await import('@/lib/api');
      const result = await api.processBatch('test-batch-id');

      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('getMetrics', () => {
    it('fetches metrics successfully', async () => {
      const mockResponse = {
        data: {
          date: '2025-01-15',
          metrics: [
            {
              eventType: 'click',
              totalEvents: 100,
              uniqueUsers: 50,
              eventsByHour: {},
            },
          ],
        },
      };

      mockGet.mockResolvedValue(mockResponse);

      const { api } = await import('@/lib/api');
      const result = await api.getMetrics('2025-01-15');

      expect(result).toEqual(mockResponse.data);
    });

    it('throws error when metrics fetch fails', async () => {
      // Simulate the interceptor behavior by throwing an Error directly
      mockGet.mockRejectedValue(new Error('Metrics not found'));

      const { api } = await import('@/lib/api');
      await expect(api.getMetrics('2025-01-15')).rejects.toThrow('Metrics not found');
    });
  });

  describe('getDeadLetterQueue', () => {
    it('fetches DLQ with admin key', async () => {
      const mockResponse = {
        data: {
          deadLetterJobs: [
            {
              id: 'job-1',
              name: 'process-batch',
              data: {},
              failedReason: 'Error',
              timestamp: '2025-01-15T10:00:00Z',
            },
          ],
        },
      };

      mockGet.mockResolvedValue(mockResponse);

      const { api } = await import('@/lib/api');
      const result = await api.getDeadLetterQueue('event-processing');

      expect(result).toEqual(mockResponse.data.deadLetterJobs);
    });
  });

  describe('healthCheck', () => {
    it('checks health successfully', async () => {
      const mockResponse = {
        data: {
          status: 'healthy',
          timestamp: '2025-01-15T10:00:00Z',
        },
      };

      mockGet.mockResolvedValue(mockResponse);

      const { api } = await import('@/lib/api');
      const result = await api.healthCheck();

      expect(result).toEqual(mockResponse.data);
    });
  });
});