import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MetricsTable } from '@/components/MetricsTable';
import { downloadCSV } from '@/lib/utils';
import type { Metric } from '@/lib/types';

jest.mock('@/lib/utils', () => ({
  ...jest.requireActual('@/lib/utils'),
  downloadCSV: jest.fn(),
}));

describe('MetricsTable Component', () => {
  const mockMetrics: Metric[] = [
    {
      eventType: 'click',
      totalEvents: 1000,
      uniqueUsers: 250,
      eventsByHour: { '10': 100, '11': 200 },
    },
    {
      eventType: 'view',
      totalEvents: 2000,
      uniqueUsers: 500,
      eventsByHour: { '10': 150, '11': 300 },
    },
  ];

  it('renders metrics table with data', () => {
    render(<MetricsTable metrics={mockMetrics} date="2025-01-15" />);
    
    expect(screen.getByText('click')).toBeInTheDocument();
    expect(screen.getByText('view')).toBeInTheDocument();
    expect(screen.getByText('1,000')).toBeInTheDocument();
    expect(screen.getByText('2,000')).toBeInTheDocument();
  });

  it('calculates and displays average events per user', () => {
    render(<MetricsTable metrics={mockMetrics} date="2025-01-15" />);
    
    // click: 1000/250 = 4.00
    // view: 2000/500 = 4.00
    const avgCells = screen.getAllByText('4.00');
    expect(avgCells).toHaveLength(2);
  });

  it('displays total row with correct sums', () => {
    render(<MetricsTable metrics={mockMetrics} date="2025-01-15" />);
    
    expect(screen.getByText('3,000')).toBeInTheDocument(); // Total events
    expect(screen.getByText('750')).toBeInTheDocument(); // Total unique users
  });

  it('calls downloadCSV when export button is clicked', () => {
    render(<MetricsTable metrics={mockMetrics} date="2025-01-15" />);
    
    const exportButton = screen.getByRole('button', { name: /export csv/i });
    fireEvent.click(exportButton);

    expect(downloadCSV).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          Date: '2025-01-15',
          EventType: 'click',
          TotalEvents: 1000,
          UniqueUsers: 250,
        }),
      ]),
      'metrics-2025-01-15.csv'
    );
  });

  it('renders empty table when no metrics provided', () => {
    render(<MetricsTable metrics={[]} date="2025-01-15" />);
    
    expect(screen.getByText('Total')).toBeInTheDocument();
    const totalCells = screen.getAllByText('0');
    expect(totalCells.length).toBeGreaterThan(0);
  });
});