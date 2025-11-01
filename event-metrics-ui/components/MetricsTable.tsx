'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { downloadCSV } from '@/lib/utils';
import { Button } from './ui/Button';
import { Download } from 'lucide-react';
import type { Metric } from '@/lib/types';

interface MetricsTableProps {
  metrics: Metric[];
  date: string;
}

export const MetricsTable: React.FC<MetricsTableProps> = ({ metrics, date }) => {
  const handleExport = () => {
    const exportData = metrics.map((metric) => ({
      Date: date,
      EventType: metric.eventType,
      TotalEvents: metric.totalEvents,
      UniqueUsers: metric.uniqueUsers,
    }));

    downloadCSV(exportData, `metrics-${date}.csv`);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Metrics Summary</CardTitle>
          <Button onClick={handleExport} size="sm" variant="secondary">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">
                  Event Type
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">
                  Total Events
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">
                  Unique Users
                </th>
                <th className="text-right py-3 px-4 font-semibold text-gray-700">
                  Avg Events/User
                </th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((metric) => (
                <tr key={metric.eventType} className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium text-gray-900 capitalize">
                    {metric.eventType}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    {metric.totalEvents.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    {metric.uniqueUsers.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-700">
                    {(metric.totalEvents / metric.uniqueUsers).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-semibold">
                <td className="py-3 px-4">Total</td>
                <td className="py-3 px-4 text-right">
                  {metrics
                    .reduce((sum, m) => sum + m.totalEvents, 0)
                    .toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right">
                  {metrics
                    .reduce((sum, m) => sum + m.uniqueUsers, 0)
                    .toLocaleString()}
                </td>
                <td className="py-3 px-4 text-right">-</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};