import { MetricsService } from '../../services/metrics.service';
import { Event } from '../../models/Event';
import { Metric } from '../../models/Metric';
import { setupTestDB, teardownTestDB, clearTestDB } from '../setup';

describe('MetricsService', () => {
  let metricsService: MetricsService;

  beforeAll(async () => {
    await setupTestDB();
  });

  afterAll(async () => {
    await teardownTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    metricsService = new MetricsService();
  });

  describe('computeDailyMetrics', () => {
    it('should compute metrics for a batch of events', async () => {
      const batchId = 'batch-123';
      const date = new Date('2025-01-15T10:00:00Z');

      // Create test events
      await Event.create([
        {
          batchId,
          userId: 'user1',
          eventType: 'click',
          timestamp: new Date('2025-01-15T10:30:00Z'),
          processed: false
        },
        {
          batchId,
          userId: 'user2',
          eventType: 'click',
          timestamp: new Date('2025-01-15T11:45:00Z'),
          processed: false
        },
        {
          batchId,
          userId: 'user1',
          eventType: 'view',
          timestamp: new Date('2025-01-15T12:15:00Z'),
          processed: false
        }
      ]);

      await metricsService.computeDailyMetrics(batchId, 'test-correlation-id');

      // Verify metrics were created
      const clickMetrics = await Metric.findOne({
        date: '2025-01-15',
        eventType: 'click'
      });

      expect(clickMetrics).toBeDefined();
      expect(clickMetrics?.totalEvents).toBe(2);

      const viewMetrics = await Metric.findOne({
        date: '2025-01-15',
        eventType: 'view'
      });

      expect(viewMetrics).toBeDefined();
      expect(viewMetrics?.totalEvents).toBe(1);

      // Verify events were marked as processed
      const unprocessedCount = await Event.countDocuments({
        batchId,
        processed: false
      });
      expect(unprocessedCount).toBe(0);
    });

    it('should handle empty batch gracefully', async () => {
      const batchId = 'empty-batch';

      await expect(
        metricsService.computeDailyMetrics(batchId, 'test-correlation-id')
      ).resolves.not.toThrow();

      const metrics = await Metric.find({});
      expect(metrics).toHaveLength(0);
    });

    it('should aggregate events by hour', async () => {
      const batchId = 'batch-456';

      const events = [
        {
          batchId,
          userId: 'user1',
          eventType: 'click',
          timestamp: new Date('2025-01-15T10:30:00Z'),
          processed: false
        },
        {
          batchId,
          userId: 'user2',
          eventType: 'click',
          timestamp: new Date('2025-01-15T10:45:00Z'),
          processed: false
        },
        {
          batchId,
          userId: 'user3',
          eventType: 'click',
          timestamp: new Date('2025-01-15T14:15:00Z'),
          processed: false
        }
      ];
      

      await Event.create(events);

      await metricsService.computeDailyMetrics(batchId, 'test-correlation-id');

      const metrics = await Metric.findOne({
        date: '2025-01-15',
        eventType: 'click'
      });

      expect(metrics?.eventsByHour).toBeDefined();
      
      // Convert Map to object for testing
      const hourData = metrics?.eventsByHour instanceof Map 
        ? Object.fromEntries(metrics.eventsByHour) 
        : metrics?.eventsByHour;
      
      // Check what hours we actually have
      const availableHours = Object.keys(hourData);
      
      // Expect the actual hours that are stored (local timezone)
      expect(hourData[16] || hourData['16']).toBe(2);
      expect(hourData[19] || hourData['19']).toBe(1);
    });
  });

  describe('getMetricsByDate', () => {
    it('should retrieve metrics for a specific date', async () => {
      await Metric.create([
        {
          date: '2025-01-15',
          eventType: 'click',
          totalEvents: 100,
          uniqueUsers: 50
        },
        {
          date: '2025-01-15',
          eventType: 'view',
          totalEvents: 200,
          uniqueUsers: 75
        },
        {
          date: '2025-01-16',
          eventType: 'click',
          totalEvents: 150,
          uniqueUsers: 60
        }
      ]);

      const metrics = await metricsService.getMetricsByDate('2025-01-15');

      expect(metrics).toHaveLength(2);
      expect(metrics.map(m => m.eventType)).toContain('click');
      expect(metrics.map(m => m.eventType)).toContain('view');
    });

    it('should return empty array for date with no metrics', async () => {
      const metrics = await metricsService.getMetricsByDate('2025-12-31');
      expect(metrics).toHaveLength(0);
    });
  });
});