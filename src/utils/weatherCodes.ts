import type { TFunction } from 'i18next';

import type { IoniconName, WeatherConditionType } from '../types/weather';

export interface WeatherCodeInfo {
  label: string;
  labelKey: string;
  conditionType: WeatherConditionType;
  icon: IoniconName;
}

const DEFAULT_LABELS: Record<string, string> = {
  'weatherCodes.clearSky': 'Clear Sky',
  'weatherCodes.clearNight': 'Clear Night',
  'weatherCodes.mainlyClear': 'Mainly Clear',
  'weatherCodes.mostlyClear': 'Mostly Clear',
  'weatherCodes.partlyCloudy': 'Partly Cloudy',
  'weatherCodes.overcast': 'Overcast',
  'weatherCodes.foggy': 'Foggy',
  'weatherCodes.rimeFog': 'Rime Fog',
  'weatherCodes.lightDrizzle': 'Light Drizzle',
  'weatherCodes.freezingDrizzle': 'Freezing Drizzle',
  'weatherCodes.lightRain': 'Light Rain',
  'weatherCodes.moderateRain': 'Moderate Rain',
  'weatherCodes.heavyRain': 'Heavy Rain',
  'weatherCodes.freezingRain': 'Freezing Rain',
  'weatherCodes.snowfall': 'Snowfall',
  'weatherCodes.rainShowers': 'Rain Showers',
  'weatherCodes.heavyShowers': 'Heavy Showers',
  'weatherCodes.thunderstorm': 'Thunderstorm',
  'weatherCodes.severeThunderstorm': 'Severe Thunderstorm',
  'weatherCodes.cloudy': 'Cloudy',
};

function resolveCodeDescriptor(
  code: number,
  isDay: boolean,
): { labelKey: string; conditionType: WeatherConditionType; icon: IoniconName } {
  if (code === 0) {
    return isDay
      ? { labelKey: 'weatherCodes.clearSky', conditionType: 'sunny', icon: 'sunny' }
      : { labelKey: 'weatherCodes.clearNight', conditionType: 'clear-night', icon: 'moon' };
  }

  if (code === 1) {
    return isDay
      ? { labelKey: 'weatherCodes.mainlyClear', conditionType: 'sunny', icon: 'sunny' }
      : { labelKey: 'weatherCodes.mostlyClear', conditionType: 'clear-night', icon: 'moon' };
  }

  if (code === 2) {
    return isDay
      ? {
          labelKey: 'weatherCodes.partlyCloudy',
          conditionType: 'partly-cloudy',
          icon: 'partly-sunny',
        }
      : {
          labelKey: 'weatherCodes.partlyCloudy',
          conditionType: 'partly-cloudy',
          icon: 'cloudy-night',
        };
  }

  if (code === 3) {
    return { labelKey: 'weatherCodes.overcast', conditionType: 'cloudy', icon: 'cloud' };
  }

  if (code === 45 || code === 48) {
    return {
      labelKey: code === 48 ? 'weatherCodes.rimeFog' : 'weatherCodes.foggy',
      conditionType: 'fog',
      icon: 'cloudy',
    };
  }

  if (code >= 51 && code <= 55) {
    return { labelKey: 'weatherCodes.lightDrizzle', conditionType: 'rain', icon: 'rainy' };
  }

  if (code === 56 || code === 57) {
    return { labelKey: 'weatherCodes.freezingDrizzle', conditionType: 'rain', icon: 'rainy' };
  }

  if (code === 61 || code === 63 || code === 65) {
    const labelKey =
      code === 61
        ? 'weatherCodes.lightRain'
        : code === 63
          ? 'weatherCodes.moderateRain'
          : 'weatherCodes.heavyRain';
    return { labelKey, conditionType: 'rain', icon: 'rainy' };
  }

  if (code === 66 || code === 67) {
    return { labelKey: 'weatherCodes.freezingRain', conditionType: 'rain', icon: 'rainy' };
  }

  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { labelKey: 'weatherCodes.snowfall', conditionType: 'snow', icon: 'snow' };
  }

  if (code === 80 || code === 81 || code === 82) {
    const labelKey =
      code === 82 ? 'weatherCodes.heavyShowers' : 'weatherCodes.rainShowers';
    return { labelKey, conditionType: 'rain', icon: 'rainy' };
  }

  if (code === 95 || code === 96 || code === 99) {
    const labelKey =
      code === 95 ? 'weatherCodes.thunderstorm' : 'weatherCodes.severeThunderstorm';
    return { labelKey, conditionType: 'storm', icon: 'thunderstorm' };
  }

  return { labelKey: 'weatherCodes.cloudy', conditionType: 'cloudy', icon: 'cloud' };
}

/**
 * Converts Open-Meteo WMO weather interpretation codes (0–99) into localized descriptions and icons.
 */
export function interpretWeatherCode(
  code: number,
  isDay = true,
  t?: TFunction,
): WeatherCodeInfo {
  const base = resolveCodeDescriptor(code, isDay);
  const fallback = DEFAULT_LABELS[base.labelKey] ?? 'Cloudy';
  return {
    ...base,
    label: t ? t(base.labelKey, { defaultValue: fallback }) : fallback,
  };
}

const COMPASS_POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

/**
 * Converts wind azimuth degrees (0–360) into an 8-point compass direction.
 */
export function formatWindDirection(degrees: number, t?: TFunction): string {
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % COMPASS_POINTS.length;
  const point = COMPASS_POINTS[index];
  return t ? t(`compass.${point}`, { defaultValue: point }) : point;
}

/**
 * Formats an Open-Meteo ISO local timestamp (e.g. "2026-12-15T14:00") into "2 PM" or "6:32 AM".
 */
export function formatLocalTime(isoDateTime: string, includeMinutes = false): string {
  const timePart = isoDateTime.split('T')[1];
  if (!timePart) {
    return isoDateTime;
  }

  const [hourStr, minuteStr = '00'] = timePart.split(':');
  const hour24 = Number(hourStr);
  if (Number.isNaN(hour24)) {
    return isoDateTime;
  }

  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  if (includeMinutes) {
    return `${hour12}:${minuteStr.slice(0, 2)} ${period}`;
  }
  return `${hour12} ${period}`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/**
 * Formats an Open-Meteo YYYY-MM-DD date string into weekday and short date labels.
 */
export function formatDailyDate(isoDate: string, index: number): { day: string; dateLabel: string } {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { day: index === 0 ? 'Today' : isoDate, dateLabel: '' };
  }

  const [year, month, dayNum] = parts;
  const utcDate = new Date(Date.UTC(year, month - 1, dayNum));
  const weekday = WEEKDAYS[utcDate.getUTCDay()];
  const monthLabel = MONTHS[utcDate.getUTCMonth()];

  return {
    day: index === 0 ? 'Today' : weekday,
    dateLabel: `${monthLabel} ${dayNum}`,
  };
}
