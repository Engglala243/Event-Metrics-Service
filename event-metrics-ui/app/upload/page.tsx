'use client';

import React, { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const [uploadedBatchId, setUploadedBatchId] = useState<string | null>(null);
  const router = useRouter();

  const handleUploadComplete = (batchId: string) => {
    setUploadedBatchId(batchId);
    // Auto-redirect to batches page after 3 seconds
    setTimeout(() => {
      router.push('/batches');
    }, 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload CSV</h1>
        <p className="text-gray-600">
          Upload a CSV file containing user event data for processing
        </p>
      </div>

      {uploadedBatchId && (
        <Alert
          type="success"
          title="Upload Successful!"
          message={`Batch ID: ${uploadedBatchId}. Redirecting to batches page...`}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>CSV File Upload</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload onUploadComplete={handleUploadComplete} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>CSV Format Requirements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Required Columns</h4>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>
                  <code className="bg-gray-100 px-2 py-1 rounded">userId</code> -
                  Alphanumeric user identifier
                </li>
                <li>
                  <code className="bg-gray-100 px-2 py-1 rounded">eventType</code> -
                  One of: click, view, purchase, signup, login
                </li>
                <li>
                  <code className="bg-gray-100 px-2 py-1 rounded">timestamp</code> -
                  ISO 8601 format (e.g., 2025-01-15T10:30:00Z)
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Optional Columns</h4>
              <ul className="list-disc list-inside text-sm text-gray-600">
                <li>
                  <code className="bg-gray-100 px-2 py-1 rounded">metadata</code> -
                  JSON string with additional event data
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Example CSV</h4>
              <pre className="bg-gray-50 p-4 rounded-lg text-xs overflow-x-auto">
                {`userId,eventType,timestamp,metadata
user001,click,2025-01-15T10:30:00Z,"{\"page\":\"home\"}"
user002,view,2025-01-15T10:35:00Z
user001,purchase,2025-01-15T10:45:00Z,"{\"amount\":99.99}"`}
              </pre>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Limitations</h4>
              <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                <li>Maximum file size: 10MB</li>
                <li>CSV format only</li>
                <li>Timestamps cannot be in the future</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}