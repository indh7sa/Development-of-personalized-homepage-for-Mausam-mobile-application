import type { TFunction } from 'i18next';

import { COLORS } from '../constants/theme';
import type { AppLanguageCode } from '../i18n/languages';
import type {
  DailyForecastItem,
  IoniconName,
  LiveWeatherData,
  UserPersonaId,
} from '../types/weather';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { buildLocalizedWeeklyForecast, computeBestOutdoorWindow } from '../utils/personalization';

export type TripWindowId = 'today' | 'threeDays' | 'fullWeek';

export interface TravelPackingItem {
  id: string;
  icon: IoniconName;
  label: string;
  reason: string;
  accentColor: string;
}

export interface TravelPlanSummary {
  destinationName: string;
  regionLabel: string;
  windowId: TripWindowId;
  days: DailyForecastItem[];
  readinessLabel: string;
  readinessSummary: string;
  readinessColor: string;
  tempMin: number;
  tempMax: number;
  maxRainChance: number;
  bestWindowLabel: string;
  bestWindowSummary: string;
  packingItems: TravelPackingItem[];
}

export function buildTravelPlanSummary(params: {
  weather: LiveWeatherData;
  windowId: TripWindowId;
  persona: UserPersonaId;
  language: AppLanguageCode;
  t: TFunction;
}): TravelPlanSummary {
  const { weather, windowId, persona, language, t } = params;
  const localizedDays = buildLocalizedWeeklyForecast(weather.weeklyForecast, t, language);
  const sliceCount = windowId === 'today' ? 1 : windowId === 'threeDays' ? 3 : 7;
  const days = localizedDays.slice(0, Math.max(1, Math.min(sliceCount, localizedDays.length)));

  const tempMin =
    days.length > 0 ? Math.min(...days.map((d) => d.lowTemp)) : weather.lowTemp;
  const tempMax =
    days.length > 0 ? Math.max(...days.map((d) => d.highTemp)) : weather.highTemp;
  const maxRainChance =
    days.length > 0
      ? Math.max(...days.map((d) => d.precipitationChance))
      : weather.precipChanceToday;
  const hasStorm =
    weather.weatherCode >= 95 || days.some((d) => d.condition === 'storm');

  let readinessLabel = t('travelPlanner.readiness.favorable');
  let readinessSummary = t('travelPlanner.readiness.favorableDetail', {
    city: weather.location.name,
  });
  let readinessColor: string = COLORS.accentEmerald;

  if (hasStorm || weather.windSpeed >= 38) {
    readinessLabel = t('travelPlanner.readiness.caution');
    readinessSummary = t('travelPlanner.readiness.cautionDetail', {
      city: weather.location.name,
      rain: formatLocalizedNumber(maxRainChance, language),
    });
    readinessColor = COLORS.accentPurple;
  } else if (maxRainChance >= 50 || weather.precipitationMm >= 1) {
    readinessLabel = t('travelPlanner.readiness.packRainGear');
    readinessSummary = t('travelPlanner.readiness.rainDetail', {
      city: weather.location.name,
      rain: formatLocalizedNumber(maxRainChance, language),
    });
    readinessColor = COLORS.accentBlue;
  }

  const bestWindow = computeBestOutdoorWindow(
    weather.hourlyForecast,
    persona === 'traveller' ? 'traveller' : persona,
    t,
    language,
  );

  const packingItems: TravelPackingItem[] = [];

  if (maxRainChance >= 40 || weather.precipitationMm > 0.2) {
    packingItems.push({
      id: 'pack-rain',
      icon: 'umbrella-outline',
      label: t('travelPlanner.packing.umbrellaTitle'),
      reason: t('travelPlanner.packing.umbrellaReason', {
        rain: formatLocalizedNumber(maxRainChance, language),
      }),
      accentColor: COLORS.accentBlue,
    });
  }

  if (tempMax >= 30) {
    packingItems.push({
      id: 'pack-light',
      icon: 'sunny-outline',
      label: t('travelPlanner.packing.breathableTitle'),
      reason: t('travelPlanner.packing.breathableReason', {
        temp: formatLocalizedNumber(tempMax, language),
      }),
      accentColor: COLORS.accentAmber,
    });
  } else if (tempMin <= 15) {
    packingItems.push({
      id: 'pack-warm',
      icon: 'shirt-outline',
      label: t('travelPlanner.packing.layersTitle'),
      reason: t('travelPlanner.packing.layersReason', {
        temp: formatLocalizedNumber(tempMin, language),
      }),
      accentColor: COLORS.accentPurple,
    });
  } else {
    packingItems.push({
      id: 'pack-comfort',
      icon: 'shirt-outline',
      label: t('travelPlanner.packing.cottonTitle'),
      reason: t('travelPlanner.packing.cottonReason', {
        min: formatLocalizedNumber(tempMin, language),
        max: formatLocalizedNumber(tempMax, language),
      }),
      accentColor: COLORS.accentEmerald,
    });
  }

  if (weather.uvMax >= 6) {
    packingItems.push({
      id: 'pack-uv',
      icon: 'glasses-outline',
      label: t('travelPlanner.packing.sunCareTitle'),
      reason: t('travelPlanner.packing.sunCareReason', {
        uv: formatLocalizedNumber(Math.round(weather.uvMax), language),
      }),
      accentColor: COLORS.accentAmber,
    });
  }

  packingItems.push({
    id: 'pack-hydration',
    icon: 'water-outline',
    label: t('travelPlanner.packing.hydrationTitle'),
    reason: t('travelPlanner.packing.hydrationReason', {
      humidity: formatLocalizedNumber(weather.humidity, language),
    }),
    accentColor: COLORS.accentCyan,
  });

  return {
    destinationName: weather.location.name,
    regionLabel: weather.location.region,
    windowId,
    days,
    readinessLabel,
    readinessSummary,
    readinessColor,
    tempMin,
    tempMax,
    maxRainChance,
    bestWindowLabel: bestWindow.windowLabel,
    bestWindowSummary: bestWindow.summary,
    packingItems,
  };
}
