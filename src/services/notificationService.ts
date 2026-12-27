import AsyncStorage from '@react-native-async-storage/async-storage';
import type { TFunction } from 'i18next';
import {
  AndroidImportance,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

import type { AppLanguageCode } from '../i18n/languages';
import type { FavoriteLocationItem, NotificationPreferences } from '../types/user';
import type { LiveWeatherData } from '../types/weather';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { fetchWeatherForLocation } from './weatherApi';

export const MAUSAM_CHANNEL_ID = 'mausam-weather-alerts';
export const STORAGE_KEY_NOTIFIED_EVENTS = 'mausam.notified_events.v1';

export type NotificationPermissionState = 'granted' | 'denied' | 'undetermined';

let handlerRegistered = false;

export function registerForegroundNotificationHandler(): void {
  if (handlerRegistered) return;
  try {
    setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    handlerRegistered = true;
  } catch {
    // Non-blocking if called outside an Expo runtime
  }
}

export async function ensureAndroidNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await setNotificationChannelAsync(MAUSAM_CHANNEL_ID, {
      name: 'MAUSAM Weather Forecasts',
      importance: AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: '#D4AF70',
    });
  } catch {
    // Ignore channel setup issues on unsupported runtimes
  }
}

export async function getNotificationPermissionStatus(): Promise<NotificationPermissionState> {
  try {
    const settings = await getPermissionsAsync();
    if (settings.granted) return 'granted';
    if (!settings.canAskAgain) return 'denied';
    return settings.status === 'denied' ? 'denied' : 'undetermined';
  } catch {
    return 'undetermined';
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  try {
    registerForegroundNotificationHandler();
    await ensureAndroidNotificationChannel();

    const current = await getPermissionsAsync();
    if (current.granted) return 'granted';

    const requested = await requestPermissionsAsync();
    if (requested.granted) return 'granted';
    return 'denied';
  } catch {
    return 'denied';
  }
}

export function buildNotificationDedupeKey(
  latitude: number,
  longitude: number,
  kind: 'rain' | 'extreme' | 'summary',
  dateIso: string,
): string {
  const datePart = dateIso.split('T')[0] || 'today';
  return `${latitude.toFixed(2)}_${longitude.toFixed(2)}:${kind}:${datePart}`;
}

export interface NotificationDispatcherDeps {
  storage?: {
    getItem: (key: string) => Promise<string | null>;
    setItem: (key: string, value: string) => Promise<void>;
  };
  scheduleNotification?: (input: { title: string; body: string }) => Promise<void>;
  getPermissionStatus?: () => Promise<NotificationPermissionState>;
}

/**
 * Evaluates real forecast data against user preferences and schedules deduplicated local notifications.
 * Clearly distinguishes forecast advisories from official government weather warnings.
 */
export async function evaluateAndDispatchWeatherNotifications(
  params: {
    weather: LiveWeatherData | null;
    preferences: NotificationPreferences;
    language: AppLanguageCode;
    t: TFunction;
  },
  deps: NotificationDispatcherDeps = {},
): Promise<{ dispatchedKinds: ('rain' | 'extreme' | 'summary')[] }> {
  const { weather, preferences, language, t } = params;
  if (!weather) {
    return { dispatchedKinds: [] };
  }

  const getPerm = deps.getPermissionStatus ?? getNotificationPermissionStatus;
  const perm = await getPerm();
  if (perm !== 'granted') {
    return { dispatchedKinds: [] };
  }

  const storage = deps.storage ?? AsyncStorage;
  const schedule =
    deps.scheduleNotification ??
    (async ({ title, body }) => {
      registerForegroundNotificationHandler();
      await ensureAndroidNotificationChannel();
      await scheduleNotificationAsync({
        content: {
          title,
          body,
          ...(Platform.OS === 'android' ? { channelId: MAUSAM_CHANNEL_ID } : {}),
        },
        trigger: null,
      });
    });

  let sentMap: Record<string, string> = {};
  try {
    const raw = await storage.getItem(STORAGE_KEY_NOTIFIED_EVENTS);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object') {
        sentMap = parsed as Record<string, string>;
      }
    }
  } catch {
    sentMap = {};
  }

  const dispatchedKinds: ('rain' | 'extreme' | 'summary')[] = [];
  const dateIso = weather.rawCurrentTime || new Date().toISOString();

  // 1. Extreme-weather forecast check (distinct from official government warnings)
  const isExtremeForecast =
    weather.weatherCode >= 95 ||
    weather.weatherCode >= 65 ||
    weather.precipitationMm >= 10 ||
    weather.windSpeed >= 40 ||
    weather.highTemp >= 40 ||
    weather.lowTemp <= 2;
  if (preferences.severeAlerts && isExtremeForecast) {
    const key = buildNotificationDedupeKey(
      weather.location.latitude,
      weather.location.longitude,
      'extreme',
      dateIso,
    );

    if (!sentMap[key]) {
      await schedule({
        title: t('notifications.extremeForecastTitle', { city: weather.location.name }),
        body: t('notifications.extremeForecastBody', {
          wind: formatLocalizedNumber(weather.windSpeed, language),
          high: formatLocalizedNumber(weather.highTemp, language),
          disclaimer: t('notifications.officialWarningDistinction'),
        }),
      });
      sentMap[key] = new Date().toISOString();
      dispatchedKinds.push('extreme');
    }
  }

  // 2. Rain forecast check
  const isRainForecast =
    weather.precipChanceToday >= 60 || weather.precipitationMm >= 1.0;
  if (preferences.rainReminders && isRainForecast) {
    const key = buildNotificationDedupeKey(
      weather.location.latitude,
      weather.location.longitude,
      'rain',
      dateIso,
    );

    if (!sentMap[key]) {
      await schedule({
        title: t('notifications.rainForecastTitle', { city: weather.location.name }),
        body: t('notifications.rainForecastBody', {
          rain: formatLocalizedNumber(weather.precipChanceToday, language),
          precipMm: formatLocalizedNumber(weather.precipitationMm, language, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          }),
        }),
      });
      sentMap[key] = new Date().toISOString();
      dispatchedKinds.push('rain');
    }
  }

  // 3. Daily forecast summary check (dispatched once per day when enabled)
  if (preferences.dailySummary) {
    const key = buildNotificationDedupeKey(
      weather.location.latitude,
      weather.location.longitude,
      'summary',
      dateIso,
    );

    if (!sentMap[key]) {
      await schedule({
        title: t('notifications.dailySummaryTitle', { city: weather.location.name }),
        body: t('notifications.dailySummaryBody', {
          temp: formatLocalizedNumber(weather.currentTemperature, language),
          high: formatLocalizedNumber(weather.highTemp, language),
          low: formatLocalizedNumber(weather.lowTemp, language),
          rain: formatLocalizedNumber(weather.precipChanceToday, language),
        }),
      });
      sentMap[key] = new Date().toISOString();
      dispatchedKinds.push('summary');
    }
  }

  if (dispatchedKinds.length > 0) {
    try {
      // Keep only the latest 40 notification records to avoid unbounded storage growth
      const entries = Object.entries(sentMap).slice(-40);
      await storage.setItem(
        STORAGE_KEY_NOTIFIED_EVENTS,
        JSON.stringify(Object.fromEntries(entries)),
      );
    } catch {
      // Ignore storage persistence error
    }
  }

  return { dispatchedKinds };
}

/**
 * Evaluates forecast alerts across the primary active location and up to 5 saved favourite locations.
 */
export async function evaluateMultiLocationAlerts(
  params: {
    primaryWeather: LiveWeatherData | null;
    favoriteLocations: FavoriteLocationItem[];
    preferences: NotificationPreferences;
    language: AppLanguageCode;
    t: TFunction;
  },
  deps: NotificationDispatcherDeps = {},
): Promise<{ checkedLocations: number; totalDispatched: number }> {
  const { primaryWeather, favoriteLocations, preferences, language, t } = params;
  let checkedLocations = 0;
  let totalDispatched = 0;

  if (primaryWeather) {
    checkedLocations += 1;
    const res = await evaluateAndDispatchWeatherNotifications(
      { weather: primaryWeather, preferences, language, t },
      deps,
    );
    totalDispatched += res.dispatchedKinds.length;
  }

  const extraSaved = favoriteLocations
    .filter(
      (fav) =>
        !primaryWeather ||
        Math.abs(fav.latitude - primaryWeather.location.latitude) > 0.02 ||
        Math.abs(fav.longitude - primaryWeather.location.longitude) > 0.02,
    )
    .slice(0, 5);

  const settled = await Promise.allSettled(
    extraSaved.map((fav) =>
      fetchWeatherForLocation({
        latitude: fav.latitude,
        longitude: fav.longitude,
        name: fav.name,
        region: fav.region,
        source: 'search',
      }),
    ),
  );

  for (const item of settled) {
    if (item.status === 'fulfilled') {
      checkedLocations += 1;
      const res = await evaluateAndDispatchWeatherNotifications(
        { weather: item.value, preferences, language, t },
        deps,
      );
      totalDispatched += res.dispatchedKinds.length;
    }
  }

  return { checkedLocations, totalDispatched };
}
