import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FileUpload } from '@/components/FileUpload';
import { useUpload } from '@/hooks/useUpload';

// Mock the useUpload hook
jest.mock('@/hooks/useUpload');

// Mock react-dropzone
jest.mock('react-dropzone', () => ({
  useDropzone: jest.fn(),
}));

import { useDropzone } from 'react-dropzone';
const mockUseDropzone = useDropzone as jest.MockedFunction<typeof useDropzone>;

describe('FileUpload Component', () => {
  const mockUploadFile = jest.fn();
  const mockOnUploadComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useUpload as jest.Mock).mockReturnValue({
      uploadFile: mockUploadFile,
      isUploading: false,
      uploadProgress: 0,
    });
    mockUseDropzone.mockReturnValue({
      getRootProps: () => ({ role: 'button' }),
      getInputProps: () => ({ type: 'file' }),
      isDragActive: false,
    });
  });

  it('renders dropzone area', () => {
    render(<FileUpload />);
    expect(screen.getByText(/drag & drop a csv file here/i)).toBeInTheDocument();
  });

  it('renders dropzone correctly', () => {
    render(<FileUpload />);
    expect(screen.getByText(/drag & drop a csv file here/i)).toBeInTheDocument();
  });

  it('disables upload button when no file is selected', () => {
    render(<FileUpload />);
    const uploadButton = screen.getByRole('button', { name: /upload csv/i });
    expect(uploadButton).toBeDisabled();
  });

  it('shows loading state during upload', () => {
    (useUpload as jest.Mock).mockReturnValue({
      uploadFile: mockUploadFile,
      isUploading: true,
      uploadProgress: 50,
    });

    render(<FileUpload />);
    
    expect(screen.getByText(/uploading\.\.\. 50%/i)).toBeInTheDocument();
  });

  it('calls onUploadComplete callback on successful upload', async () => {
    const file = new File(['test content'], 'test.csv', { type: 'text/csv' });
    let onDropCallback: (files: File[]) => void;
    
    mockUseDropzone.mockReturnValue({
      getRootProps: () => ({ role: 'button' }),
      getInputProps: () => ({ type: 'file' }),
      isDragActive: false,
    });
    
    // Capture the onDrop callback
    mockUseDropzone.mockImplementation((options) => {
      onDropCallback = options.onDrop;
      return {
        getRootProps: () => ({ role: 'button' }),
        getInputProps: () => ({ type: 'file' }),
        isDragActive: false,
      };
    });
    
    mockUploadFile.mockResolvedValue({ batchId: 'test-batch-id' });

    render(<FileUpload onUploadComplete={mockOnUploadComplete} />);
    
    // Simulate file drop
    onDropCallback([file]);

    await waitFor(() => {
      const uploadButton = screen.getByRole('button', { name: /upload csv/i });
      expect(uploadButton).not.toBeDisabled();
      fireEvent.click(uploadButton);
    });

    await waitFor(() => {
      expect(mockUploadFile).toHaveBeenCalledWith(file);
      expect(mockOnUploadComplete).toHaveBeenCalledWith('test-batch-id');
    });
  });
});