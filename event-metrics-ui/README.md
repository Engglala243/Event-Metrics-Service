# Event Metrics Service - UI Dashboard

A modern, responsive Next.js dashboard for uploading, processing, and analyzing user event data with comprehensive metrics visualization and admin capabilities.

## 🚀 Project Overview

The Event Metrics UI is a full-featured web application that provides an intuitive interface for managing CSV event data uploads, batch processing, and real-time metrics visualization. Built with Next.js 16 and TypeScript, it offers a seamless user experience for data analysts and administrators.

### Key Features

- **📁 CSV Upload System** - Drag & drop interface with validation and progress tracking
- **📊 Batch Management** - Real-time status monitoring and processing controls
- **📈 Interactive Metrics** - Dynamic charts and exportable data tables
- **🛡️ Admin Dashboard** - System monitoring and error management
- **🎨 Modern UI** - Responsive design with Tailwind CSS and Lucide icons

## 🏗️ Architecture & Tech Stack

### Frontend Framework

- **Next.js 16** - App Router with React 19
- **TypeScript** - Full type safety
- **Tailwind CSS** - Utility-first styling
- **React Hot Toast** - Notification system

### Data Visualization

- **Recharts** - Interactive charts and graphs
- **Lucide React** - Modern icon library
- **Date-fns** - Date manipulation utilities

### HTTP & State Management

- **Axios** - HTTP client with interceptors
- **SWR** - Data fetching and caching
- **React Query** - Server state management

### Testing & Quality

- **Jest** - Unit testing framework
- **React Testing Library** - Component testing
- **Playwright** - End-to-end testing
- **ESLint** - Code linting

## 📋 Prerequisites

- **Node.js** >= 18.0.0
- **npm** or **yarn**
- **Backend API** running on http://localhost:3000

## ⚡ Quick Start

### 1. Installation

```bash
# Clone the repository
git clone git@github.com:Engglala243/Event-Metrics-Service.git
cd event-metrics-ui

# Install dependencies
npm install
```

### 2. Environment Configuration

Create `.env.local` file:

```env
# Backend API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000

# Admin Access (Required for /admin page)
NEXT_PUBLIC_ADMIN_API_KEY=your-admin-api-key
```

### 3. Development Server

```bash
# Start development server
npm run dev

# Application will be available at:
# http://localhost:3001
```

### 4. Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## 🎯 Application Structure

```
event-metrics-ui/
├── app/                     # Next.js App Router
│   ├── page.tsx            # 🏠 Dashboard (/)
│   ├── upload/page.tsx     # 📁 CSV Upload (/upload)
│   ├── batches/page.tsx    # 📦 Batch Management (/batches)
│   ├── metrics/page.tsx    # 📊 Metrics Visualization (/metrics)
│   ├── admin/page.tsx      # 🛡️ Admin Dashboard (/admin)
│   ├── layout.tsx          # Root layout with navigation
│   └── globals.css         # Global styles
├── components/             # Reusable React components
│   ├── ui/                 # Base UI components
│   │   ├── Alert.tsx       # Alert notifications
│   │   ├── Button.tsx      # Button component
│   │   ├── Card.tsx        # Card container
│   │   └── Input.tsx       # Form input
│   ├── FileUpload.tsx      # CSV upload interface
│   ├── BatchList.tsx       # Batch listing and controls
│   ├── MetricsChart.tsx    # Chart visualizations
│   ├── MetricsTable.tsx    # Data table with export
│   ├── LogViewer.tsx       # System logs display
│   └── Navigation.tsx      # Main navigation bar
├── hooks/                  # Custom React hooks
│   ├── useUpload.ts        # File upload logic
│   ├── useBatches.ts       # Batch operations
│   ├── useBatchList.ts     # Batch listing
│   └── useMetrics.ts       # Metrics data fetching
├── lib/                    # Utilities and configuration
│   ├── api.ts              # API client with interceptors
│   ├── types.ts            # TypeScript type definitions
│   └── utils.ts            # Helper functions
├── __tests__/              # Test suites
│   ├── components/         # Component tests
│   ├── hooks/              # Hook tests
│   ├── lib/                # Utility tests
│   └── pages/              # Page tests
└── e2e/                    # End-to-end tests
```

## 🖥️ Page-by-Page Guide

### 🏠 Dashboard (/)

**Main landing page with system overview**

- **Health Status** - Real-time backend connectivity check
- **Feature Cards** - Quick navigation to main functions
- **Getting Started** - Step-by-step user guide
- **System Status** - Service availability indicator

### 📁 Upload Page (/upload)

**CSV file upload interface**

- **Drag & Drop Zone** - Intuitive file selection
- **File Validation** - Size (10MB max) and format checking
- **Progress Tracking** - Real-time upload progress
- **Format Guide** - CSV structure requirements
- **Auto-redirect** - Seamless flow to batch management

**Required CSV Format:**

```csv
userId,eventType,timestamp,metadata
user001,click,2025-01-15T10:30:00Z,"{\"page\":\"home\"}"
user002,view,2025-01-15T10:35:00Z,
user001,purchase,2025-01-15T10:45:00Z,"{\"amount\":99.99}"
```

### 📦 Batches Page (/batches)

**Batch management and processing**

- **Batch Listing** - All uploaded files with status
- **Status Indicators** - Visual processing state
- **Process Controls** - One-click batch processing
- **Error Display** - Validation error details
- **Refresh Capability** - Real-time status updates

**Batch Statuses:**

- 🔵 `uploaded` - Ready for processing
- 🟡 `processing` - Currently being processed
- 🟢 `completed` - Successfully processed
- 🔴 `failed` - Processing failed

### 📊 Metrics Page (/metrics)

**Data visualization and analysis**

- **Date Picker** - Select specific dates for analysis
- **Interactive Charts** - Bar charts and line graphs
- **Data Table** - Detailed metrics with sorting
- **CSV Export** - Download processed data
- **Hourly Distribution** - Event timing analysis

**Available Metrics:**

- Total events per type
- Unique user counts
- Average events per user
- Hourly event distribution

### 🛡️ Admin Page (/admin)

**System administration and monitoring**

- **Dead Letter Queue** - Failed job management
- **System Logs** - Real-time log viewing
- **Error Details** - Comprehensive error information
- **Job Retry** - Manual job reprocessing
- **API Key Protection** - Secure admin access

## 🔌 API Integration

### Backend Communication

The UI integrates with the Event Metrics Service backend through RESTful APIs:

```typescript
// File Upload
POST /uploads
Content-Type: multipart/form-data

// Batch Processing
POST /batches/{batchId}/process

// Metrics Retrieval
GET /metrics?date=2025-01-15

// Batch Listing
GET /batches?status=completed&limit=10

// Admin - Dead Letter Queue
GET /queues/event-processing/dlq
Headers: x-api-key: {admin-key}

// Health Check
GET /health
```

### Request/Response Flow

1. **Upload Flow**

   ```
   User selects CSV → Validation → Upload → Batch created → Redirect to batches
   ```

2. **Processing Flow**

   ```
   Select batch → Process → Queue job → Monitor status → View results
   ```

3. **Metrics Flow**
   ```
   Select date → Fetch metrics → Render charts → Export data
   ```

### Error Handling

- **Network Errors** - Automatic retry with exponential backoff
- **Validation Errors** - User-friendly error messages
- **Authentication** - Proper error handling for admin routes
- **Correlation IDs** - Request tracking for debugging

## 🧪 Testing Strategy

### Test Coverage

```bash
# Run all tests
npm test

# Watch mode for development
npm run test:watch

# Generate coverage report
npm run test:coverage

# End-to-end tests
npm run test:e2e
```

### Test Types

1. **Unit Tests** - Individual component functionality
2. **Integration Tests** - API client and hooks
3. **Component Tests** - User interaction testing
4. **E2E Tests** - Complete user workflows

### Test Results

```
Test Suites: 9 passed, 9 total
Tests:       67 passed, 67 total
Coverage:    > 90% across all components
```

## 🚀 Deployment Options

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel

# Set environment variables in Vercel dashboard
```

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

```bash
# Build and run
docker build -t event-metrics-ui .
docker run -p 3001:3001 event-metrics-ui
```

### Manual Deployment

```bash
# Build application
npm run build

# Start production server
npm start

# Or use PM2 for process management
pm2 start npm --name "event-metrics-ui" -- start
```

## ⚙️ Configuration

### Environment Variables

| Variable                    | Description                | Required | Default                 |
| --------------------------- | -------------------------- | -------- | ----------------------- |
| `NEXT_PUBLIC_API_URL`       | Backend API endpoint       | ✅       | `http://localhost:3000` |
| `NEXT_PUBLIC_ADMIN_API_KEY` | Admin dashboard access key | ✅       | -                       |

### Performance Optimization

- **Code Splitting** - Automatic route-based splitting
- **Image Optimization** - Next.js built-in optimization
- **Bundle Analysis** - Webpack bundle analyzer
- **Caching** - SWR for efficient data fetching

## 🔧 Troubleshooting

### Common Issues

**Backend Connection Failed**

```bash
# Check backend status
curl http://localhost:3000/health

# Verify environment variables
echo $NEXT_PUBLIC_API_URL
```

**Upload Failures**

- File size exceeds 10MB limit
- Invalid CSV format
- Network connectivity issues
- Backend storage problems

**Missing Metrics**

- Batch not processed yet
- Invalid date format
- Backend processing errors
- Database connectivity issues

**Admin Access Denied**

- Missing or invalid API key
- Incorrect environment configuration
- Backend authentication issues

### Debug Mode

```bash
# Enable debug logging
DEBUG=* npm run dev

# Check browser console for errors
# Check network tab for API calls
# Verify environment variables
```

## 🤝 Contributing

### Development Workflow

1. **Setup** - Clone and install dependencies
2. **Branch** - Create feature branch
3. **Develop** - Write code with tests
4. **Test** - Run full test suite
5. **Submit** - Create pull request

### Code Standards

- **TypeScript** - Strict type checking
- **ESLint** - Code quality enforcement
- **Prettier** - Code formatting
- **Conventional Commits** - Commit message format

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:

- Check the troubleshooting section
- Review backend API documentation
- Check browser console for errors
- Verify environment configuration

---

**Built with ❤️ using Next.js, TypeScript, and Tailwind CSS**
