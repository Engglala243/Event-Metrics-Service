'use client';

import React, { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { MetricsChart } from '@/components/MetricsChart';
import { MetricsTable } from '@/components/MetricsTable';
import { Alert } from '@/components/ui/Alert';
import { useMetrics } from '@/hooks/useMetrics';
import { Search, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

export default function MetricsPage() {
  const [selectedDate, setSelectedDate] = useState<string>(
    format(new Date(), 'yyyy-MM-dd')
  );
  const [queryDate, setQueryDate] = useState<string | null>(null);

  const { metrics, isLoading, error, refetch } = useMetrics(queryDate);

  const handleSearch = () => {
    setQueryDate(selectedDate);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Metrics</h1>
        <p className="text-gray-600">
          View and analyze daily event metrics and statistics
        </p>
      </div>

      {/* Date Selector */}
      <div className="flex items-end gap-4">
        <div className="flex-1 max-w-md">
          <Input
            type="date"
            label="Select Date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            onKeyPress={handleKeyPress}
            max={format(new Date(), 'yyyy-MM-dd')}
          />
        </div>
        <Button onClick={handleSearch} disabled={isLoading}>
          <Search className="h-4 w-4 mr-2" />
          Search
        </Button>
        {queryDate && (
          <Button onClick={refetch} variant="secondary" disabled={isLoading}>
            <RefreshCw
              className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-2" />
            <p className="text-gray-600">Loading metrics...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Alert
          type="error"
          title="Error Loading Metrics"
          message={error}
        />
      )}

      {/* Metrics Display */}
      {!isLoading && !error && metrics && metrics.metrics.length > 0 && (
        <div className="space-y-6">
          <MetricsTable metrics={metrics.metrics} date={metrics.date} />
          <MetricsChart metrics={metrics.metrics} date={metrics.date} />
        </div>
      )}

      {/* No Data State */}
      {!isLoading && !error && metrics && metrics.metrics.length === 0 && (
        <Alert
          type="info"
          title="No Metrics Found"
          message={`No metrics available for ${queryDate}. Try selecting a different date or process some batches first.`}
        />
      )}

      {/* Initial State */}
      {!isLoading && !error && !metrics && (
        <Alert
          type="info"
          title="Select a Date"
          message="Choose a date above and click Search to view metrics for that day."
        />
      )}
    </div>
  );
}