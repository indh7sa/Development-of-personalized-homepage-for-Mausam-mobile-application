import type { CitySearchResult, OpenMeteoGeocodingResponse } from '../types/weather';
import { fetchJsonWithTimeout, type FetchJsonOptions } from './httpClient';

const OPEN_METEO_GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search';

export function buildGeocodingUrl(query: string, count = 8): string {
  const params = new URLSearchParams({
    name: query.trim(),
    count: String(count),
    language: 'en',
    format: 'json',
  });

  return `${OPEN_METEO_GEOCODING_BASE}?${params.toString()}`;
}

/**
 * Searches cities worldwide using Open-Meteo's keyless geocoding API.
 */
export async function searchCitiesByName(
  query: string,
  options: FetchJsonOptions = {},
): Promise<CitySearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const url = buildGeocodingUrl(trimmed);
  const response = await fetchJsonWithTimeout<OpenMeteoGeocodingResponse>(url, options);
  const rawResults = Array.isArray(response.results) ? response.results : [];

  return rawResults
    .filter(
      (item) =>
        typeof item.name === 'string' &&
        typeof item.latitude === 'number' &&
        Number.isFinite(item.latitude) &&
        typeof item.longitude === 'number' &&
        Number.isFinite(item.longitude),
    )
    .map((item) => {
    const regionParts = [item.admin1, item.country].filter(
      (part): part is string => Boolean(part && part.trim().length > 0),
    );

    return {
      id: item.id,
      name: item.name,
      region: regionParts.join(', ') || 'Global',
      latitude: item.latitude,
      longitude: item.longitude,
    };
  });
}
