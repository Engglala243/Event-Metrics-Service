import { Event } from "../models/Event";
import { Metric } from "../models/Metric";
import { logger } from "../utils/logger";
import { MetricData, MetricsMap } from "../types/metric.types";

export class MetricsService {
  async computeDailyMetrics(
    batchId: string,
    correlationId: string
  ): Promise<void> {
    const log = logger.child({ correlationId, batchId });
    log.info("Computing daily metrics");

    // Get all unprocessed events for this batch
    const events = await Event.find({ batchId, processed: false });

    if (events.length === 0) {
      log.info("No unprocessed events found");
      return;
    }

    // Group events by date and type
    const metricsMap: MetricsMap = new Map();

    for (const event of events) {
      const date = event.timestamp.toISOString().split("T")[0];
      const hour = event.timestamp.getHours();
      const key = `${date}-${event.eventType}`;

      if (!metricsMap.has(key)) {
        metricsMap.set(key, {
          date,
          eventType: event.eventType,
          userIds: new Set<string>(),
          totalEvents: 0,
          eventsByHour: {},
        } as MetricData);
      }

      const metric = metricsMap.get(key)! as MetricData;
      metric.userIds.add(event.userId);
      metric.totalEvents++;
      metric.eventsByHour[hour] = (metric.eventsByHour[hour] || 0) + 1;
    }

    // Update or create metrics
    for (const [, metricData] of metricsMap.entries()) {
      const data = metricData as MetricData;
      const existingMetric = await Metric.findOne({
        date: data.date,
        eventType: data.eventType,
      });

      if (existingMetric) {
        // Merge hour data
        const mergedHours = { ...existingMetric.eventsByHour };
        for (const [hour, count] of Object.entries(data.eventsByHour)) {
          mergedHours[Number(hour)] =
            (mergedHours[Number(hour)] || 0) + Number(count);
        }

        // Calculate unique users (simple approach for this implementation)
        const allUserIds = new Set([
          ...Array.from(data.userIds),
          // Note: In production, you'd want a more sophisticated approach
          // to track unique users across batches
        ]);

        await Metric.findOneAndUpdate(
          { date: data.date, eventType: data.eventType },
          {
            $inc: { totalEvents: data.totalEvents },
            $set: {
              uniqueUsers: allUserIds.size,
              eventsByHour: mergedHours,
              updatedAt: new Date(),
            },
          }
        );
      } else {
        await Metric.create({
          date: data.date,
          eventType: data.eventType,
          totalEvents: data.totalEvents,
          uniqueUsers: data.userIds.size,
          eventsByHour: data.eventsByHour,
        });
      }
    }

    // Mark events as processed
    await Event.updateMany(
      { batchId, processed: false },
      { $set: { processed: true } }
    );

    log.info({ processedEvents: events.length }, "Daily metrics computed");
  }

  async getMetricsByDate(date: string) {
    return await Metric.find({ date }).lean();
  }
}
