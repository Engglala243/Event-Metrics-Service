import React from 'react';
import { render, screen } from '@testing-library/react';
import { Alert } from '@/components/ui/Alert';

describe('Alert Component', () => {
  it('renders alert with message', () => {
    render(<Alert message="Test message" />);
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('renders alert with title and message', () => {
    render(<Alert title="Test Title" message="Test message" />);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('renders info type by default', () => {
    const { container } = render(<Alert message="Info message" />);
    expect(container.firstChild).toHaveClass('bg-blue-50');
  });

  it('renders success type correctly', () => {
    const { container } = render(<Alert type="success" message="Success message" />);
    expect(container.firstChild).toHaveClass('bg-green-50');
  });

  it('renders warning type correctly', () => {
    const { container } = render(<Alert type="warning" message="Warning message" />);
    expect(container.firstChild).toHaveClass('bg-yellow-50');
  });

  it('renders error type correctly', () => {
    const { container } = render(<Alert type="error" message="Error message" />);
    expect(container.firstChild).toHaveClass('bg-red-50');
  });

  it('renders appropriate icon for each type', () => {
    const { rerender, container } = render(<Alert type="info" message="Test" />);
    expect(container.querySelector('svg')).toBeInTheDocument();

    rerender(<Alert type="success" message="Test" />);
    expect(container.querySelector('svg')).toBeInTheDocument();

    rerender(<Alert type="warning" message="Test" />);
    expect(container.querySelector('svg')).toBeInTheDocument();

    rerender(<Alert type="error" message="Test" />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <Alert message="Test" className="custom-alert" />
    );
    expect(container.firstChild).toHaveClass('custom-alert');
  });
});