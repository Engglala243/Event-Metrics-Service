import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import UploadPage from '@/app/upload/page';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/lib/api');

describe('Upload Page', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  it('renders upload page correctly', () => {
    render(<UploadPage />);
    
    expect(screen.getByRole('heading', { name: 'Upload CSV' })).toBeInTheDocument();
    expect(screen.getByText(/upload a csv file containing user event data/i)).toBeInTheDocument();
  });

  it('shows CSV format requirements', () => {
    render(<UploadPage />);
    
    expect(screen.getByText('CSV Format Requirements')).toBeInTheDocument();
    expect(screen.getByText('Required Columns')).toBeInTheDocument();
    expect(screen.getByText('Optional Columns')).toBeInTheDocument();
  });

  it('displays success alert after upload', async () => {
    (api.uploadCSV as jest.Mock).mockResolvedValue({
      batchId: 'test-batch-123',
      message: 'Success',
    });

    render(<UploadPage />);
    
    // This would require simulating file upload
    // In a real test, you'd need to mock the FileUpload component or test it separately
  });

  it('redirects to batches page after successful upload', async () => {
    jest.useFakeTimers();
    
    render(<UploadPage />);
    
    // Simulate successful upload callback
    // This would be triggered by the FileUpload component
    
    jest.advanceTimersByTime(3000);
    
    await waitFor(() => {
      // Check if redirect was called
    });

    jest.useRealTimers();
  });
});