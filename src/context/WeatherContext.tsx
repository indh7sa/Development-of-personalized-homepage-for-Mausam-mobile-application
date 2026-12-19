import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { WeatherServiceError } from '../services/httpClient';
import { getDeviceLocation } from '../services/locationService';
import { fetchWeatherForLocation } from '../services/weatherApi';
import type { CitySearchResult, LiveWeatherData, WeatherLocation } from '../types/weather';

export type WeatherViewStatus = 'loading' | 'success' | 'permission_denied' | 'error';

export interface WeatherContextValue {
  status: WeatherViewStatus;
  weather: LiveWeatherData | null;
  activeLocation: WeatherLocation | null;
  errorMessage: string | null;
  errorKey: string | null;
  errorParams?: Record<string, string | number>;
  isRefreshing: boolean;
  loadCurrentLocationWeather: () => Promise<void>;
  selectCity: (city: CitySearchResult) => Promise<void>;
  retry: () => Promise<void>;
  refresh: () => Promise<void>;
}

const WeatherContext = createContext<WeatherContextValue | null>(null);

/**
 * Shared live weather provider preventing duplicate GPS/API calls across screens
 * and keeping selected cities synchronized across Home, Alerts, and Weather Assistant.
 */
export function WeatherProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WeatherViewStatus>('loading');
  const [weather, setWeather] = useState<LiveWeatherData | null>(null);
  const [activeLocation, setActiveLocation] = useState<WeatherLocation | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [errorParams, setErrorParams] = useState<Record<string, string | number> | undefined>(
    undefined,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const activeRequestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchForLocationAsync = useCallback(
    async (location: WeatherLocation, requestId: number) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const data = await fetchWeatherForLocation(location, {
          signal: controller.signal,
        });

        if (requestId !== activeRequestIdRef.current) {
          return;
        }

        setActiveLocation(location);
        setErrorMessage(null);
        setErrorKey(null);
        setErrorParams(undefined);
        setWeather(data);
        setStatus('success');
      } catch (error) {
        if (requestId !== activeRequestIdRef.current) {
          return;
        }
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }

        if (error instanceof WeatherServiceError) {
          setErrorMessage(error.message);
          setErrorKey(error.translationKey);
          setErrorParams(error.translationParams);
        } else {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Unable to load weather right now. Please try again.',
          );
          setErrorKey('errors.genericWeatherError');
          setErrorParams(undefined);
        }
        setActiveLocation(location);
        setStatus('error');
      } finally {
        if (requestId === activeRequestIdRef.current) {
          setIsRefreshing(false);
        }
      }
    },
    [],
  );

  const loadForLocation = useCallback(
    async (location: WeatherLocation, isPullToRefresh = false) => {
      activeRequestIdRef.current += 1;
      const requestId = activeRequestIdRef.current;

      setActiveLocation(location);
      setErrorMessage(null);
      setErrorKey(null);
      setErrorParams(undefined);
      if (isPullToRefresh) {
        setIsRefreshing(true);
      } else {
        setStatus('loading');
      }

      await fetchForLocationAsync(location, requestId);
    },
    [fetchForLocationAsync],
  );

  const loadCurrentLocationWeather = useCallback(async () => {
    activeRequestIdRef.current += 1;
    const requestId = activeRequestIdRef.current;
    abortControllerRef.current?.abort();

    setErrorMessage(null);
    setErrorKey(null);
    setErrorParams(undefined);
    setStatus('loading');
    setIsRefreshing(false);

    const locationResult = await getDeviceLocation();

    if (requestId !== activeRequestIdRef.current) {
      return;
    }

    if (locationResult.status === 'denied') {
      setActiveLocation(null);
      setErrorMessage(locationResult.message);
      setErrorKey(locationResult.messageKey);
      setStatus('permission_denied');
      return;
    }

    if (locationResult.status === 'error') {
      setActiveLocation(null);
      setErrorMessage(locationResult.message);
      setErrorKey(locationResult.messageKey);
      setStatus('error');
      return;
    }

    await fetchForLocationAsync(locationResult.location, requestId);
  }, [fetchForLocationAsync]);

  const selectCity = useCallback(
    async (city: CitySearchResult) => {
      const location: WeatherLocation = {
        latitude: city.latitude,
        longitude: city.longitude,
        name: city.name,
        region: city.region,
        source: 'search',
      };
      await loadForLocation(location, false);
    },
    [loadForLocation],
  );

  const retry = useCallback(async () => {
    if (activeLocation) {
      await loadForLocation(activeLocation, false);
      return;
    }
    await loadCurrentLocationWeather();
  }, [activeLocation, loadCurrentLocationWeather, loadForLocation]);

  const refresh = useCallback(async () => {
    if (activeLocation) {
      await loadForLocation(activeLocation, true);
      return;
    }
    await loadCurrentLocationWeather();
  }, [activeLocation, loadCurrentLocationWeather, loadForLocation]);

  useEffect(() => {
    let cancelled = false;
    activeRequestIdRef.current += 1;
    const requestId = activeRequestIdRef.current;

    const bootstrap = async () => {
      const locationResult = await getDeviceLocation();

      if (cancelled || requestId !== activeRequestIdRef.current) {
        return;
      }

      if (locationResult.status === 'denied') {
        setActiveLocation(null);
        setErrorMessage(locationResult.message);
        setErrorKey(locationResult.messageKey);
        setStatus('permission_denied');
        return;
      }

      if (locationResult.status === 'error') {
        setActiveLocation(null);
        setErrorMessage(locationResult.message);
        setErrorKey(locationResult.messageKey);
        setStatus('error');
        return;
      }

      setActiveLocation(locationResult.location);
      await fetchForLocationAsync(locationResult.location, requestId);
    };

    void bootstrap();

    return () => {
      cancelled = true;
      abortControllerRef.current?.abort();
    };
  }, [fetchForLocationAsync]);

  const value = useMemo<WeatherContextValue>(
    () => ({
      status,
      weather,
      activeLocation,
      errorMessage,
      errorKey,
      errorParams,
      isRefreshing,
      loadCurrentLocationWeather,
      selectCity,
      retry,
      refresh,
    }),
    [
      activeLocation,
      errorKey,
      errorMessage,
      errorParams,
      isRefreshing,
      loadCurrentLocationWeather,
      refresh,
      retry,
      selectCity,
      status,
      weather,
    ],
  );

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeatherContext(): WeatherContextValue {
  const ctx = useContext(WeatherContext);
  if (!ctx) {
    throw new Error('useWeatherData must be used inside WeatherProvider.');
  }
  return ctx;
}
