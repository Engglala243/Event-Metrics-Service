'use client';

import React from 'react';
import { BatchList } from '@/components/BatchList';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { RefreshCw } from 'lucide-react';
import { useBatchList } from '@/hooks/useBatchList';

export default function BatchesPage() {
  const { batches, isLoading, error, refetch } = useBatchList();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Batches</h1>
          <p className="text-gray-600">
            Manage and process uploaded CSV batches
          </p>
        </div>
        <Button onClick={refetch} variant="secondary" disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {error && (
        <Alert
          type="error"
          title="Error Loading Batches"
          message={error}
        />
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
        <div className="text-center">
            <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-2" />
            <p className="text-gray-600">Loading batches...</p>
          </div>
        </div>
      ) : (
        <BatchList batches={batches} onRefresh={refetch} />
      )}
    </div>
  );
}