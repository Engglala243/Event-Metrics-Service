import { FastifyInstance } from 'fastify';
import { buildApp } from '../../app';
import { connectDatabase, disconnectDatabase } from '../../config/database';
import { QueueService } from '../../services/queue.service';
import { clearTestDB } from '../setup';
import { startEventWorker } from '../../workers/event.worker';
import { Batch } from '../../models/Batch';
import FormData from 'form-data';
import { Readable } from 'stream';
import { Worker } from 'bullmq';

describe('API Integration Tests', () => {
  let app: FastifyInstance;
  let worker: Worker;

  beforeAll(async () => {
    await connectDatabase();
    QueueService.initialize();
    worker = startEventWorker();
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    if (worker) {
      await worker.close();
    }
    await app.close();
    await disconnectDatabase();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  describe('Happy Path - Complete Flow', () => {
    it('should upload CSV, process batch, and retrieve metrics', async () => {
      // Step 1: Upload CSV
      const csvContent = `userId,eventType,timestamp
user1,click,2025-01-15T10:30:00Z
user2,view,2025-01-15T11:45:00Z
user1,purchase,2025-01-15T12:15:00Z`;

      const form = new FormData();
      form.append('file', Readable.from([csvContent]), {
        filename: 'test-events.csv',
        contentType: 'text/csv'
      });

      const uploadResponse = await app.inject({
        method: 'POST',
        url: '/uploads',
        headers: form.getHeaders(),
        payload: form
      });

      expect(uploadResponse.statusCode).toBe(201);
      const uploadData = JSON.parse(uploadResponse.payload);
      expect(uploadData.batchId).toBeDefined();

      const batchId = uploadData.batchId;

      // Step 2: Process batch
      const processResponse = await app.inject({
        method: 'POST',
        url: `/batches/${batchId}/process`
      });

      expect(processResponse.statusCode).toBe(202);
      const processData = JSON.parse(processResponse.payload);
      expect(processData.jobId).toBeDefined();

      // Wait for processing to complete by polling batch status
      let attempts = 0;
      const maxAttempts = 20;
      let batch;
      
      while (attempts < maxAttempts) {
        batch = await Batch.findOne({ batchId });
        console.log(`Attempt ${attempts + 1}: Batch status = ${batch?.status}`);
        if (batch?.status === 'completed') {
          break;
        }
        if (batch?.status === 'failed') {
          console.log('Batch failed with errors:', batch.validationErrors);
          break;
        }
        await new Promise(resolve => setTimeout(resolve, 500));
        attempts++;
      }
      
      expect(batch?.status).toBe('completed');

      // Step 3: Retrieve metrics
      const metricsResponse = await app.inject({
        method: 'GET',
        url: '/metrics?date=2025-01-15'
      });

      expect(metricsResponse.statusCode).toBe(200);
      const metricsData = JSON.parse(metricsResponse.payload);
      expect(metricsData.metrics).toBeDefined();
      expect(metricsData.metrics.length).toBeGreaterThan(0);
    }, 15000);
  });

  describe('POST /uploads', () => {
    it('should reject non-CSV files', async () => {
      const form = new FormData();
      form.append('file', Readable.from(['test content']), {
        filename: 'test.txt',
        contentType: 'text/plain'
      });

      const response = await app.inject({
        method: 'POST',
        url: '/uploads',
        headers: form.getHeaders(),
        payload: form
      });

      expect(response.statusCode).toBe(400);
    });

    it('should reject request without file', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/uploads',
        headers: {
          'content-type': 'application/json'
        },
        payload: '{}'
      });

      expect(response.statusCode).toBe(500);
    });
  });

  describe('GET /metrics', () => {
    it('should require date parameter', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/metrics'
      });

      expect(response.statusCode).toBe(400);
      const data = JSON.parse(response.payload);
      expect(data.message).toContain('required property');
    });

    it('should validate date format', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/metrics?date=invalid-date'
      });

      expect(response.statusCode).toBe(400);
      const data = JSON.parse(response.payload);
      expect(data.message).toContain('must match pattern');
    });
  });

  describe('GET /queues/:name/dlq', () => {
    it('should require admin authentication', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/queues/event-processing/dlq'
      });

      expect(response.statusCode).toBe(401);
    });

    it('should return DLQ jobs with valid API key', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/queues/event-processing/dlq',
        headers: {
          'x-api-key': process.env.ADMIN_API_KEY || 'dev-admin-key'
        }
      });

      expect(response.statusCode).toBe(200);
      const data = JSON.parse(response.payload);
      expect(data.deadLetterJobs).toBeDefined();
    });
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
      const data = JSON.parse(response.payload);
      expect(data.status).toBe('healthy');
    });
  });
});