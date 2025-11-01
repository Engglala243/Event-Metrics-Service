'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { api } from '@/lib/api';
import { Upload, FileText, BarChart3, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [health, setHealth] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const data = await api.healthCheck();
        setHealth(data);
      } catch (error) {
        console.error('Health check failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkHealth();
  }, []);

  const features = [
    {
      icon: Upload,
      title: 'Upload CSV',
      description: 'Upload event data in CSV format for processing',
      href: '/upload',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: FileText,
      title: 'Manage Batches',
      description: 'View and process uploaded batches',
      href: '/batches',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      icon: BarChart3,
      title: 'View Metrics',
      description: 'Analyze daily event metrics and trends',
      href: '/metrics',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Event Metrics Dashboard
        </h1>
        <p className="text-gray-600">
          Upload, process, and analyze user event data
        </p>
      </div>

      {/* Health Status */}
      {!isLoading && (
        <Alert
          type={health?.status === 'healthy' ? 'success' : 'error'}
          title="Service Status"
          message={
            health?.status === 'healthy'
              ? 'All systems operational'
              : 'Service unavailable'
          }
        />
      )}

      {/* Feature Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <Link key={feature.href} href={feature.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                <CardContent className="p-6">
                  <div
                    className={`w-12 h-12 ${feature.bgColor} rounded-lg flex items-center justify-center mb-4`}
                  >
                    <Icon className={`h-6 w-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>



      {/* Getting Started */}
      <Card>
        <CardHeader>
          <CardTitle>Getting Started</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                1
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">
                  Upload your CSV file
                </h4>
                <p className="text-sm text-gray-600">
                  Go to the Upload page and select a CSV file containing your event
                  data
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                2
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">
                  Process the batch
                </h4>
                <p className="text-sm text-gray-600">
                  Navigate to Batches and click "Process Batch" to start computing
                  metrics
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-semibold">
                3
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">
                  View your metrics
                </h4>
                <p className="text-sm text-gray-600">
                  Check the Metrics page to see daily aggregated data and
                  visualizations
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}