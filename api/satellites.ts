import { metric } from '@vercel/functions';
import {
  getSatelliteCatalog,
  isValidSatelliteGroup,
  CELESTRAK_GROUPS
} from './_lib/celestrak';

export async function GET(request: Request): Promise<Response> {
  const startedAt = Date.now();
  const url = new URL(request.url);
  const groupParam = url.searchParams.get('group') ?? 'visual';

  if (!isValidSatelliteGroup(groupParam)) {
    metric('satellites.api_requests', 1, { status: 'bad_request', group: 'invalid' });
    return Response.json(
      {
        error: `Unsupported CelesTrak group "${groupParam}". Allowed groups: ${CELESTRAK_GROUPS.join(', ')}`
      },
      { status: 400 }
    );
  }

  try {
    const { payload, cacheStatus } = await getSatelliteCatalog(groupParam);
    const durationMs = Date.now() - startedAt;

    metric('satellites.api_requests', 1, {
      status: 'ok',
      group: groupParam,
      cache: cacheStatus
    });
    metric('satellites.api_latency_ms', durationMs, {
      group: groupParam,
      cache: cacheStatus
    });
    metric('satellites.catalog_size', payload.totalCount, {
      group: groupParam
    });

    return Response.json(
      {
        ...payload,
        cacheStatus
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=7200, stale-while-revalidate=14400',
          'X-Cosmic-Source': payload.source,
          'X-Cosmic-Cache': cacheStatus
        }
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load CelesTrak OMM GP catalog';
    metric('satellites.api_requests', 1, {
      status: 'error',
      group: groupParam
    });

    return Response.json(
      {
        error: message,
        source: 'CelesTrak GP (OMM JSON)',
        group: groupParam
      },
      {
        status: 502,
        headers: {
          'Cache-Control': 'no-store'
        }
      }
    );
  }
}
