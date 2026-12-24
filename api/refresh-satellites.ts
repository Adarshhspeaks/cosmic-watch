import { metric } from '@vercel/functions';
import { handleSchedule } from '@vercel/schedules';
import { getSatelliteCatalog, type SatelliteGroupId } from './_lib/celestrak';

const SCHEDULED_GROUPS: SatelliteGroupId[] = [
  'stations',
  'visual',
  'gps-ops',
  'weather',
  'starlink'
];

export const POST = handleSchedule(async (metadata) => {
  const startedAt = Date.now();
  let refreshed = 0;
  let failed = 0;

  for (const group of SCHEDULED_GROUPS) {
    try {
      const { payload } = await getSatelliteCatalog(group, { forceRefresh: true });
      refreshed++;
      metric('satellites.scheduled_refresh', 1, {
        group,
        status: 'ok'
      });
      metric('satellites.catalog_size', payload.totalCount, { group });

      // Brief pause between CelesTrak group requests to stay polite to upstream
      await new Promise((resolve) => setTimeout(resolve, 600));
    } catch (err) {
      failed++;
      console.error(`[schedule:${metadata.name}] Failed refreshing CelesTrak group "${group}":`, err);
      metric('satellites.scheduled_refresh', 1, {
        group,
        status: 'error'
      });
    }
  }

  metric('satellites.scheduled_duration_ms', Date.now() - startedAt, {
    schedule: metadata.name
  });

  if (refreshed === 0 && failed > 0) {
    throw new Error(`All CelesTrak scheduled refreshes failed for execution ${metadata.executionId}`);
  }
});
