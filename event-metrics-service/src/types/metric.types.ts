export interface MetricData {
  date: string;
  eventType: string;
  userIds: Set<string>;
  totalEvents: number;
  eventsByHour: Record<number, number>;
}

export type MetricsMapKey = string;
export type MetricsMap = Map<MetricsMapKey, MetricData>;
