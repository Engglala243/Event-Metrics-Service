'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { LogViewer } from '@/components/LogViewer';
import { api } from '@/lib/api';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import type { DeadLetterJob } from '@/lib/types';

export default function AdminPage() {
  const [dlqJobs, setDlqJobs] = useState<DeadLetterJob[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDLQ = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const jobs = await api.getDeadLetterQueue('event-processing');
      setDlqJobs(jobs);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDLQ();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Admin Dashboard
        </h1>
        <p className="text-gray-600">
          Monitor system health and manage failed jobs
        </p>
      </div>

      <Alert
        type="warning"
        title="Admin Access"
        message="This page requires admin authentication. Make sure you have the correct API key configured."
      />

      {/* Dead Letter Queue */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Dead Letter Queue
            </CardTitle>
            <Button
              onClick={fetchDLQ}
              size="sm"
              variant="secondary"
              disabled={isLoading}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert
              type="error"
              title="Error Loading DLQ"
              message={error}
              className="mb-4"
            />
          )}

          {isLoading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mx-auto mb-2" />
              <p className="text-gray-600">Loading failed jobs...</p>
            </div>
          ) : dlqJobs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No failed jobs in the queue</p>
            </div>
          ) : (
            <div className="space-y-4">
              {dlqJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-red-50 border border-red-200 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-red-900">
                        Job ID: {job.id}
                      </h4>
                      <p className="text-sm text-red-700 mt-1">{job.name}</p>
                    </div>
                    <span className="text-xs text-red-600">
                      {new Date(job.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="bg-white rounded p-3 mb-2">
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      Failed Reason:
                    </p>
                    <p className="text-sm text-gray-600">{job.failedReason}</p>
                  </div>
                  <details className="text-sm">
                    <summary className="cursor-pointer text-red-700 font-medium">
                      View Job Data
                    </summary>
                    <pre className="mt-2 bg-white p-3 rounded text-xs overflow-x-auto">
                      {JSON.stringify(job.data, null, 2)}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Logs */}
      <LogViewer />


    </div>
  );
}