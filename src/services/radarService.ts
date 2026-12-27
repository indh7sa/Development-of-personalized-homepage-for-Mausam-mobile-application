import { fetchJsonWithTimeout, type FetchJsonOptions } from './httpClient';

const RAINVIEWER_MAPS_URL = 'https://api.rainviewer.com/public/weather-maps.json';

export interface RadarFrame {
  time: number;
  path: string;
  tileUrlTemplate: string;
}

export interface RainViewerApiResponse {
  host?: string;
  radar?: {
    past?: { time: number; path: string }[];
    nowcast?: { time: number; path: string }[];
  };
}

export type RadarFeedResult =
  | {
      available: true;
      host: string;
      frames: RadarFrame[];
      latestFrame: RadarFrame;
    }
  | {
      available: false;
      reason: string;
    };

/**
 * Fetches live precipitation radar tile metadata from RainViewer's public API.
 * Reports unavailable cleanly when the feed fails or returns zero radar frames.
 */
export async function fetchLiveRadarFrames(
  options: FetchJsonOptions = {},
): Promise<RadarFeedResult> {
  try {
    const data = await fetchJsonWithTimeout<RainViewerApiResponse>(RAINVIEWER_MAPS_URL, {
      ...options,
      timeoutMs: options.timeoutMs ?? 8000,
    });

    const host = typeof data.host === 'string' && data.host.startsWith('http')
      ? data.host
      : 'https://tilecache.rainviewer.com';

    const past = Array.isArray(data.radar?.past) ? data.radar.past : [];
    const nowcast = Array.isArray(data.radar?.nowcast) ? data.radar.nowcast : [];
    const combined = [...past.slice(-6), ...nowcast.slice(0, 3)].filter(
      (item) => typeof item?.time === 'number' && typeof item?.path === 'string',
    );

    if (combined.length === 0) {
      return {
        available: false,
        reason: 'No live radar frames returned by RainViewer.',
      };
    }

    const frames: RadarFrame[] = combined.map((item) => ({
      time: item.time,
      path: item.path,
      tileUrlTemplate: `${host}${item.path}/256/{z}/{x}/{y}/2/1_1.png`,
    }));

    return {
      available: true,
      host,
      frames,
      latestFrame: frames[frames.length - 1],
    };
  } catch (error) {
    return {
      available: false,
      reason: error instanceof Error ? error.message : 'Unable to reach live radar feed.',
    };
  }
}
