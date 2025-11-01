# Event Metrics Service

A production-ready Node.js service for processing user event CSVs and computing daily metrics with real-time processing, queue management, and comprehensive monitoring.

## Features

- **CSV Upload & Validation** - Multi-format support with real-time validation
- **Asynchronous Processing** - BullMQ with Redis for scalable job processing
- **Daily Metrics Aggregation** - Hourly breakdown with unique user tracking
- **Dead Letter Queue (DLQ)** - Failed job management and retry mechanisms
- **Event Workers** - Concurrent processing with dynamic concurrency
- **Scheduler Workers** - Midnight reprocessing and scheduled jobs
- **Structured Logging** - Correlation IDs and performance tracking
- **OpenAPI/Swagger** - Interactive API documentation and testing
- **Comprehensive Testing** - Unit, integration, and coverage reports
- **Production Ready** - Docker, CI/CD, monitoring, and security

## Tech Stack

- **Runtime**: Node.js 18+ with TypeScript
- **Framework**: Fastify with OpenAPI/Swagger
- **Database**: MongoDB with Mongoose ODM
- **Queue System**: Redis + BullMQ
- **Testing**: Jest with MongoDB Memory Server
- **Containerization**: Docker + Docker Compose

## Prerequisites

- **Node.js** >= 18.0.0
- **MongoDB** >= 5.0 (Atlas)
- **Redis** >= 6.0
- **Docker** (Containerized setup)

## Quick Start

### 1. Clone & Install

```bash
git clone git@github.com:Engglala243/Event-Metrics-Service.git
cd event-metrics-service
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
```

**Configure `.env`:**

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/event-metrics (local or atlas)
REDIS_HOST=localhost
REDIS_PORT=6379
ADMIN_API_KEY=your-secure-admin-key
UPLOAD_MAX_FILE_SIZE=10485760
RATE_LIMIT_WINDOW=60000
RATE_LIMIT_MAX_REQUESTS=10
```

### 3. Start Dependencies

**Option A: Docker (Recommended)**

```bash
# Start MongoDB + Redis
docker run -d -p 27017:27017 --name mongodb mongo:latest
docker run -d -p 6379:6379 --name redis redis:latest
```

**Option B: Docker Compose (Full Stack)**

```bash
docker-compose up -d
```

### 4. Run the Service

```bash
# Development mode with hot reload
npm run dev

# Production build
npm run build && npm start
```

### 5. Verify Setup

```bash
# Health check
curl http://localhost:3000/health

# Open Swagger UI
open http://localhost:3000/docs
```

## Infrastructure Setup

### MongoDB Configuration

**Local MongoDB:**

```bash
# Start MongoDB container
docker run -d -p 27017:27017 --name mongodb \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:latest

# Connect and create database
mongosh mongodb://admin:password@localhost:27017
use event-metrics
```

**MongoDB Atlas (Cloud):**

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/event-metrics?retryWrites=true&w=majority
```

**Database Indexes (Auto-created):**

- Events: `batchId`, `userId`, `timestamp`, `eventType`, `processed`
- Metrics: Compound unique index on `date + eventType`
- Batch: `batchId` (unique), `status`

### Redis Configuration

**Local Redis:**

```bash
# Start Redis container
docker run -d -p 6379:6379 --name redis redis:latest

# Test connection
redis-cli ping
```

**Redis Cloud:**

```env
REDIS_HOST=your-redis-host.com
REDIS_PORT=6379
REDIS_PASSWORD=your-password
```

### Queue System (BullMQ)

**Queue Configuration:**

- **Concurrency**: 5 workers
- **Rate Limiting**: 10 jobs/second
- **Retry Strategy**: 3 attempts with exponential backoff
- **DLQ**: Failed jobs after max retries

**Queue Management:**

```bash
# View queue status
curl -H "x-api-key: your-admin-key" \
  http://localhost:3000/queues/event-processing/dlq
```

## Workers & Scheduling

### Event Worker ([`src/workers/event.worker.ts`](src/workers/event.worker.ts))

**Features:**

- Processes CSV batches asynchronously
- Computes daily metrics with hourly breakdown
- Updates batch status (processing → completed/failed)
- Records job performance metrics
- Handles failures with DLQ integration

**Configuration:**

```typescript
// Worker settings
concurrency: 5,
limiter: { max: 10, duration: 1000 },
retries: 3
```

### Scheduler Worker ([`src/workers/scheduler.worker.ts`](src/workers/scheduler.worker.ts))

**Features:**

- **Midnight Reprocessing**: Daily metrics recalculation at 00:00 UTC
- **Batch Reprocessing**: Recompute metrics for completed batches
- **Cron Schedule**: `0 0 * * *` (daily at midnight)

**Setup Scheduled Jobs:**

```bash
# Jobs are auto-configured on startup
# Check logs for: "Scheduled jobs configured"
```

### Dynamic Concurrency ([`src/workers/dynamic-concurrency.worker.ts`](src/workers/dynamic-concurrency.worker.ts))

**Job Weight Classification:**

- **Light Jobs**: < 1000 events → 50/sec throughput
- **Heavy Jobs**: ≥ 1000 events → 5/sec rate limit
- **Auto-scaling**: Based on job size and system load

## API Documentation & Testing

### Swagger UI Access

**Interactive Documentation**: http://localhost:3000/docs

**Features:**

- **Live API Testing** - Execute requests directly
- **Schema Validation** - Real-time parameter validation
- **Authentication Testing** - API key integration
- **Response Examples** - Sample data and error codes

### API Authentication

**Admin Endpoints Setup:**

```bash
# Set admin API key
echo "ADMIN_API_KEY=your-secure-admin-key" >> .env

# Test admin endpoint
curl -H "x-api-key: your-secure-admin-key" \
  http://localhost:3000/metrics/stats
```

### API Endpoints

| Endpoint               | Method | Description            | Auth Required |
| ---------------------- | ------ | ---------------------- | ------------- |
| `/uploads`             | POST   | Upload CSV file        | No            |
| `/batches/:id/process` | POST   | Start batch processing | No            |
| `/metrics`             | GET    | Get daily metrics      | No            |
| `/queues/:name/dlq`    | GET    | View dead letter queue | Yes           |
| `/metrics/stats`       | GET    | System statistics      | Yes           |
| `/health`              | GET    | Health check           | No            |

**Detailed API Guide**: [SWAGGER_GUIDE.md](./SWAGGER_GUIDE.md)

## CSV Format & Validation

### Required CSV Structure

```csv
userId,eventType,timestamp,metadata
user123,click,2025-01-15T10:30:00Z,"{\"page\":\"home\"}"
user456,view,2025-01-15T11:45:00Z
user789,purchase,2025-01-15T12:30:00Z,"{\"amount\":99.99}"
```

### Field Validation ([`src/services/validation.service.ts`](src/services/validation.service.ts))

**Required Fields:**

- `userId`: Alphanumeric with `_-` (trimmed)
- `eventType`: Must be valid type (case-insensitive)
- `timestamp`: ISO 8601 format, not future date

**Optional Fields:**

- `metadata`: Valid JSON string

**Valid Event Types:**

- `click` - User interactions
- `view` - Page/content views
- `purchase` - Transaction events
- `signup` - User registrations
- `login` - Authentication events

**Upload Limits:**

- **File Size**: 10MB maximum
- **Format**: CSV only (`.csv` extension)
- **Rate Limit**: 10 uploads per minute

## System Architecture

### Data Flow Pipeline

1. **CSV Upload** → [`src/routes/upload.routes.ts`](src/routes/upload.routes.ts)
2. **Validation** → [`src/services/validation.service.ts`](src/services/validation.service.ts)
3. **Event Storage** → [`src/models/Event.ts`](src/models/Event.ts)
4. **Batch Creation** → [`src/models/Batch.ts`](src/models/Batch.ts)
5. **Job Queuing** → [`src/services/queue.service.ts`](src/services/queue.service.ts)
6. **Worker Processing** → [`src/workers/event.worker.ts`](src/workers/event.worker.ts)
7. **Metrics Computation** → [`src/services/metrics.service.ts`](src/services/metrics.service.ts)
8. **Results Storage** → [`src/models/Metric.ts`](src/models/Metric.ts)

### Database Schema

**Events Collection:**

```typescript
{
  batchId: string,
  userId: string,
  eventType: 'click' | 'view' | 'purchase' | 'signup' | 'login',
  timestamp: Date,
  metadata?: string,
  processed: boolean
}
```

**Metrics Collection:**

```typescript
{
  date: string, // YYYY-MM-DD
  eventType: string,
  totalEvents: number,
  uniqueUsers: number,
  eventsByHour: Map<string, number>
}
```

**Batch Collection:**

```typescript
{
  batchId: string,
  filename: string,
  status: 'pending' | 'processing' | 'completed' | 'failed',
  totalRows: number,
  validRows: number,
  invalidRows: number,
  validationErrors: string[]
}
```

### Queue Architecture

**Processing Strategy:**

- **Concurrency**: 5 parallel workers
- **Rate Limiting**: 10 jobs/second
- **Retry Policy**: 3 attempts with exponential backoff (2s, 4s, 8s)
- **DLQ**: Failed jobs after max retries
- **Idempotency**: Duplicate job prevention

**Job Types:**

- `process-batch`: Main event processing
- `reprocess-daily-metrics`: Scheduled reprocessing

## Testing & Quality Assurance

### Test Suite Structure

**Unit Tests** ([`src/tests/unit/`](src/tests/unit/)):

- [`validation.service.test.ts`](src/tests/unit/validation.service.test.ts) - CSV validation logic
- [`metrics.service.test.ts`](src/tests/unit/metrics.service.test.ts) - Metrics computation

**Integration Tests** ([`src/tests/integration/`](src/tests/integration/)):

- [`api.test.ts`](src/tests/integration/api.test.ts) - End-to-end API workflows

**Test Configuration** ([`jest.config.js`](jest.config.js)):

- MongoDB Memory Server for isolated testing
- TypeScript support with ts-jest
- Coverage reporting with HTML output

### Running Tests

```bash
# Run all tests
npm test

# Watch mode (development)
npm run test:watch

# Coverage report (HTML)
npm run test:coverage
open in browser coverage/lcov-report/index.html

# Specific test files
npx jest src/tests/unit/validation.service.test.ts
npx jest src/tests/integration/api.test.ts

# Verbose output
npx jest --verbose
```

### Test Coverage

**Current Coverage:**

- **Overall**: ~47.82% statements
- **Models**: 100% coverage
- **Routes**: 81.48% coverage
- **Services**: 65.13% coverage

**Coverage Report**: Generated at `coverage/lcov-report/index.html`

### Code Quality

```bash
# ESLint check
npm run lint

# Auto-fix issues
npm run lint:fix

# TypeScript compilation
npm run build
```

## Production Deployment

### Docker Deployment

**Single Container:**

```bash
# Build image
docker build -t event-metrics-service .

# Run container
docker run -p 3000:3000 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/event-metrics \
  -e REDIS_HOST=host.docker.internal \
  event-metrics-service
```

**Docker Compose (Full Stack):**

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### Environment Configuration

**Production `.env`:**

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/event-metrics
REDIS_HOST=your-redis-host.com
REDIS_PORT=6379
REDIS_PASSWORD=secure-password
ADMIN_API_KEY=production-admin-key
UPLOAD_MAX_FILE_SIZE=10485760
RATE_LIMIT_WINDOW=60000
RATE_LIMIT_MAX_REQUESTS=10
```

### Health Monitoring

**Health Endpoints:**

```bash
# Service health
curl http://localhost:3000/health

# System metrics (admin)
curl -H "x-api-key: admin-key" \
  http://localhost:3000/metrics/stats
```

**Logging & Monitoring:**

- Structured JSON logs with Pino
- Correlation IDs for request tracing
- Performance metrics collection
- Error tracking and alerting

**Automated Workflow:**

- Code quality checks (ESLint, TypeScript)
- Test execution with coverage
- Docker image building
- Security scanning
- Deployment automation

## Development Workflow

### Local Development Setup

**Quick Setup:**

```bash
# Install dependencies
npm install

# Start dependencies
docker run -d -p 27017:27017 --name mongodb mongo:latest
docker run -d -p 6379:6379 --name redis redis:latest

# Start development server
npm run dev
```

**Development Tools:**

- **Hot Reload**: Nodemon with TypeScript
- **API Testing**: Swagger UI at `/docs`
- **Database GUI**: MongoDB Compass
- **Queue Monitoring**: Redis CLI or GUI tools

### File Structure

```
src/
├── config/          # Environment and database configuration
├── middleware/      # Authentication, CORS, rate limiting
├── models/          # MongoDB schemas (Event, Batch, Metric)
├── routes/          # API endpoints with Swagger schemas
├── services/        # Business logic (CSV, Metrics, Queue, Validation)
├── workers/         # Background job processors
├── utils/           # Logging, metrics, utilities
├── types/           # TypeScript type definitions
├── tests/           # Unit and integration tests
├── app.ts           # Fastify application setup
└── server.ts        # Server entry point
```

**Key Configuration Files:**

- [`src/config/env.ts`](src/config/env.ts) - Environment variables
- [`src/config/database.ts`](src/config/database.ts) - MongoDB connection
- [`src/config/redis.ts`](src/config/redis.ts) - Redis configuration

## Troubleshooting

### Common Issues

**MongoDB Connection:**

```bash
# Check MongoDB status
docker ps | grep mongodb

# Test connection
mongosh mongodb://localhost:27017/event-metrics

# View logs
docker logs mongodb
```

**Redis Connection:**

```bash
# Check Redis status
docker ps | grep redis

# Test connection
redis-cli ping

# View logs
docker logs redis
```

**Port Conflicts:**

```bash
# Check port usage
lsof -i :3000
lsof -i :27017
lsof -i :6379

# Kill processes
kill -9 <PID>
```

**Queue Issues:**

```bash
# Check DLQ
curl -H "x-api-key: admin-key" \
  http://localhost:3000/queues/event-processing/dlq

# Monitor Redis
redis-cli monitor
```

### Debug Commands

```bash
# Service logs
npm run dev | pino-pretty

# Test upload
curl -X POST http://localhost:3000/uploads \
  -F "file=@test-events.csv"

# Check metrics
curl "http://localhost:3000/metrics?date=2025-01-15"

# Health check
curl http://localhost:3000/health
```

**Ready for Production | Comprehensive Monitoring | Developer Friendly**
