'use client';

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import type { Metric } from '@/lib/types';

interface MetricsChartProps {
  metrics: Metric[];
  date: string;
}

export const MetricsChart: React.FC<MetricsChartProps> = ({ metrics, date }) => {
  // Prepare data for event type comparison
  const eventTypeData = metrics.map((metric) => ({
    eventType: metric.eventType,
    totalEvents: metric.totalEvents,
    uniqueUsers: metric.uniqueUsers,
  }));

  // Prepare data for hourly distribution (combine all event types)
  const hourlyData: Record<string, any> = {};
  metrics.forEach((metric) => {
    Object.entries(metric.eventsByHour).forEach(([hour, count]) => {
      if (!hourlyData[hour]) {
        hourlyData[hour] = { hour: `${hour}:00` };
      }
      hourlyData[hour][metric.eventType] = count;
    });
  });

  const hourlyChartData = Object.values(hourlyData).sort((a, b) => {
    const hourA = parseInt(a.hour.split(':')[0]);
    const hourB = parseInt(b.hour.split(':')[0]);
    return hourA - hourB;
  });

  const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Event Type Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Events by Type - {date}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={eventTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="eventType" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="totalEvents" fill="#3b82f6" name="Total Events" />
              <Bar dataKey="uniqueUsers" fill="#10b981" name="Unique Users" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Hourly Distribution */}
      {hourlyChartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Hourly Event Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={hourlyChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Legend />
                {metrics.map((metric, index) => (
                  <Line
                    key={metric.eventType}
                    type="monotone"
                    dataKey={metric.eventType}
                    stroke={colors[index % colors.length]}
                    strokeWidth={2}
                    name={metric.eventType}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};