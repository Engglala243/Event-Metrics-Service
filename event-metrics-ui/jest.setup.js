import '@testing-library/jest-dom'

// Mock environment variables
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000'
process.env.NEXT_PUBLIC_ADMIN_API_KEY = 'test-admin-key'

// Mock fetch
global.fetch = jest.fn()

// Polyfill for TransformStream (Node.js compatibility)
if (typeof global.TransformStream === 'undefined') {
  global.TransformStream = class TransformStream {
    constructor() {}
  }
}

// Mock URL.createObjectURL
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url')
global.URL.revokeObjectURL = jest.fn()

// Reset mocks after each test
afterEach(() => {
  jest.clearAllMocks()
})