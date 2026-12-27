import type { TFunction } from 'i18next';

import type { AppLanguageCode } from '../i18n/languages';
import type { LiveWeatherData } from '../types/weather';
import { formatLocalizedNumber, formatLocalizedTime } from './localeFormatting';

export interface GoldenHourPlan {
  sunriseLabel: string;
  sunsetLabel: string;
  morningBlueHour: string;
  morningGoldenHour: string;
  eveningGoldenHour: string;
  eveningBlueHour: string;
  suitabilityTitle: string;
  suitabilityDetail: string;
  bestPhotoWindow: string;
  cloudCoverPercent: number;
}

function parseIsoMinutes(isoDateTime: string): { datePrefix: string; totalMinutes: number } | null {
  const [datePrefix, timePart] = isoDateTime.split('T');
  if (!datePrefix || !timePart) return null;
  const [hourStr, minStr] = timePart.split(':');
  const h = Number(hourStr);
  const m = Number((minStr ?? '0').slice(0, 2));
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return { datePrefix, totalMinutes: h * 60 + m };
}

function minutesToIso(datePrefix: string, totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${datePrefix}T${hh}:${mm}`;
}

/**
 * Computes solar Blue Hour & Golden Hour windows from Open-Meteo sunrise/sunset & latitude twilight duration.
 */
export function buildGoldenHourPlan(
  weather: LiveWeatherData,
  language: AppLanguageCode,
  t: TFunction,
): GoldenHourPlan | null {
  const sunrise = parseIsoMinutes(weather.rawSunriseTime);
  const sunset = parseIsoMinutes(weather.rawSunsetTime);
  if (!sunrise || !sunset) {
    return null;
  }

  // Atmospheric twilight / solar elevation -6° to +6° scales smoothly with |latitude|
  const absLat = Math.min(60, Math.abs(weather.location.latitude));
  const blueSpan = Math.round(24 + (absLat / 60) * 14); // ~24–38 min before sunrise / after sunset
  const goldenSpan = Math.round(48 + (absLat / 60) * 20); // ~48–68 min after sunrise / before sunset

  const fmt = (datePrefix: string, mins: number) =>
    formatLocalizedTime(minutesToIso(datePrefix, mins), language, true);

  const morningBlueHour = `${fmt(sunrise.datePrefix, sunrise.totalMinutes - blueSpan)} – ${fmt(
    sunrise.datePrefix,
    sunrise.totalMinutes,
  )}`;
  const morningGoldenHour = `${fmt(sunrise.datePrefix, sunrise.totalMinutes)} – ${fmt(
    sunrise.datePrefix,
    sunrise.totalMinutes + goldenSpan,
  )}`;
  const eveningGoldenHour = `${fmt(sunset.datePrefix, sunset.totalMinutes - goldenSpan)} – ${fmt(
    sunset.datePrefix,
    sunset.totalMinutes,
  )}`;
  const eveningBlueHour = `${fmt(sunset.datePrefix, sunset.totalMinutes)} – ${fmt(
    sunset.datePrefix,
    sunset.totalMinutes + blueSpan,
  )}`;

  const cloud = weather.cloudCoverPercent;
  const rain = weather.precipChanceToday;

  let suitabilityTitle = t('goldenHour.suitability.idealTitle');
  let suitabilityDetail = t('goldenHour.suitability.idealDetail', {
    cloud: formatLocalizedNumber(cloud, language),
  });

  if (rain >= 65 || weather.weatherCode >= 61) {
    suitabilityTitle = t('goldenHour.suitability.wetTitle');
    suitabilityDetail = t('goldenHour.suitability.wetDetail', {
      rain: formatLocalizedNumber(rain, language),
    });
  } else if (cloud >= 25 && cloud <= 65) {
    suitabilityTitle = t('goldenHour.suitability.dramaticTitle');
    suitabilityDetail = t('goldenHour.suitability.dramaticDetail', {
      cloud: formatLocalizedNumber(cloud, language),
    });
  } else if (cloud > 80) {
    suitabilityTitle = t('goldenHour.suitability.diffusedTitle');
    suitabilityDetail = t('goldenHour.suitability.diffusedDetail', {
      cloud: formatLocalizedNumber(cloud, language),
    });
  }

  const bestPhotoWindow =
    weather.isDay && weather.hourlyForecast.length > 0
      ? eveningGoldenHour
      : morningGoldenHour;

  return {
    sunriseLabel: formatLocalizedTime(weather.rawSunriseTime, language, true),
    sunsetLabel: formatLocalizedTime(weather.rawSunsetTime, language, true),
    morningBlueHour,
    morningGoldenHour,
    eveningGoldenHour,
    eveningBlueHour,
    suitabilityTitle,
    suitabilityDetail,
    bestPhotoWindow,
    cloudCoverPercent: cloud,
  };
}
