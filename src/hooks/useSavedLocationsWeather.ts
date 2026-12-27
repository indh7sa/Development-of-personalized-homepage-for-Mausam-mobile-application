import { useCallback, useEffect, useState } from 'react';

import { fetchWeatherForLocation } from '../services/weatherApi';
import type { FavoriteLocationItem } from '../types/user';
import type { LiveWeatherData } from '../types/weather';

export interface SavedLocationWeatherEntry {
  location: FavoriteLocationItem;
  status: 'loading' | 'success' | 'error';
  weather: LiveWeatherData | null;
}

async function fetchSavedEntries(
  favorites: FavoriteLocationItem[],
): Promise<SavedLocationWeatherEntry[]> {
  if (favorites.length === 0) {
    return [];
  }

  const settled = await Promise.allSettled(
    favorites.map((loc) =>
      fetchWeatherForLocation({
        latitude: loc.latitude,
        longitude: loc.longitude,
        name: loc.name,
        region: loc.region,
        source: 'search',
      }),
    ),
  );

  return favorites.map((loc, index) => {
    const res = settled[index];
    if (res && res.status === 'fulfilled') {
      return {
        location: loc,
        status: 'success',
        weather: res.value,
      };
    }
    return {
      location: loc,
      status: 'error',
      weather: null,
    };
  });
}

/**
 * Fetches live Open-Meteo current weather summaries for all saved guest or cloud locations.
 */
export function useSavedLocationsWeather(favorites: FavoriteLocationItem[]) {
  const [entries, setEntries] = useState<SavedLocationWeatherEntry[]>([]);
  const [isLoadingAll, setIsLoadingAll] = useState(false);

  const loadAll = useCallback(async () => {
    if (favorites.length === 0) {
      setEntries([]);
      setIsLoadingAll(false);
      return;
    }

    setIsLoadingAll(true);
    const nextEntries = await fetchSavedEntries(favorites);
    setEntries(nextEntries);
    setIsLoadingAll(false);
  }, [favorites]);

  useEffect(() => {
    let active = true;

    const run = async () => {
      const nextEntries = await fetchSavedEntries(favorites);
      if (!active) return;
      setEntries(nextEntries);
      setIsLoadingAll(false);
    };

    void run();

    return () => {
      active = false;
    };
  }, [favorites]);

  return {
    entries,
    isLoadingAll,
    reloadSavedWeather: loadAll,
  };
}
