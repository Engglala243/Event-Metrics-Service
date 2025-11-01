'use client';

import React from 'react';
import { Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { useBatches } from '@/hooks/useBatches';
import { formatDate, getStatusColor } from '@/lib/utils';
import type { Batch } from '@/lib/types';

interface BatchListProps {
  batches: Batch[];
  onRefresh?: () => void;
}

export const BatchList: React.FC<BatchListProps> = ({ batches, onRefresh }) => {
  const { processBatch, isProcessing } = useBatches();

  const handleProcess = async (batchId: string) => {
    try {
      await processBatch(batchId);
      onRefresh?.();
    } catch (error) {
      // Error handled in hook
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'processing':
        return <Loader className="h-5 w-5 text-yellow-600 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-blue-600" />;
    }
  };

  if (batches.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-gray-500">No batches uploaded yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {batches.map((batch) => (
        <Card key={batch.batchId}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getStatusIcon(batch.status)}
                <div>
                  <CardTitle>{batch.filename}</CardTitle>
                  <p className="text-sm text-gray-500 mt-1">
                    Batch ID: {batch.batchId}
                  </p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                  batch.status
                )}`}
              >
                {batch.status}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Total Rows</p>
                <p className="text-lg font-semibold">{batch.totalRows}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Valid Rows</p>
                <p className="text-lg font-semibold text-green-600">
                  {batch.validRows}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Invalid Rows</p>
                <p className="text-lg font-semibold text-red-600">
                  {batch.invalidRows}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Uploaded</p>
                <p className="text-lg font-semibold">
                  {formatDate(batch.uploadedAt, 'PP')}
                </p>
              </div>
            </div>

            {batch.errors && batch.errors.length > 0 && (
              <div className="mb-4 p-3 bg-red-50 rounded-lg">
                <p className="text-sm font-medium text-red-800 mb-2">Errors:</p>
                <ul className="text-sm text-red-700 space-y-1">
                  {batch.errors.slice(0, 3).map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                  {batch.errors.length > 3 && (
                    <li className="text-red-600">
                      ...and {batch.errors.length - 3} more errors
                    </li>
                  )}
                </ul>
              </div>
            )}

            {batch.status === 'uploaded' && (
              <Button
                onClick={() => handleProcess(batch.batchId)}
                disabled={isProcessing}
                isLoading={isProcessing}
                className="w-full"
              >
                Process Batch
              </Button>
            )}

            {batch.processedAt && (
              <p className="text-sm text-gray-500 mt-2">
                Processed: {formatDate(batch.processedAt, 'PPp')}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};