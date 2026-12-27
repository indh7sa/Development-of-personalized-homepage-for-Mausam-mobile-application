import type { TFunction } from 'i18next';

import { COLORS } from '../constants/theme';
import i18n from '../i18n';
import type { AppLanguageCode } from '../i18n/languages';
import type {
  DailyForecastItem,
  HomeCardPreference,
  HourlyForecastItem,
  IoniconName,
  LiveWeatherData,
  RecommendationItem,
  UserInterestId,
  UserPersonaConfig,
  UserPersonaId,
  WeatherAlertItem,
  WeatherHighlightItem,
} from '../types/weather';
import {
  formatLocalizedDailyDate,
  formatLocalizedNumber,
  formatLocalizedTime,
} from './localeFormatting';
import { formatWindDirection, interpretWeatherCode } from './weatherCodes';

export const USER_PERSONAS: UserPersonaConfig[] = [
  {
    id: 'commuter',
    label: 'Daily Commuter',
    shortLabel: 'Commuter',
    icon: 'briefcase-outline',
    tagline: 'Transit comfort, rain prep & road visibility',
  },
  {
    id: 'student',
    label: 'Student',
    shortLabel: 'Student',
    icon: 'school-outline',
    tagline: 'Campus walks, bag protection & outdoor breaks',
  },
  {
    id: 'farmer',
    label: 'Farmer',
    shortLabel: 'Farmer',
    icon: 'leaf-outline',
    tagline: 'Fieldwork windows, wind speed & rainfall outlook',
  },
  {
    id: 'traveller',
    label: 'Traveller',
    shortLabel: 'Traveller',
    icon: 'airplane-outline',
    tagline: 'Sightseeing windows, packing & route readiness',
  },
  {
    id: 'fitness',
    label: 'Fitness Enthusiast',
    shortLabel: 'Fitness',
    icon: 'fitness-outline',
    tagline: 'Optimal workout hours, humidity & air comfort',
  },
];

export const USER_INTERESTS: { id: UserInterestId; icon: IoniconName }[] = [
  { id: 'outdoorSports', icon: 'bicycle-outline' },
  { id: 'photography', icon: 'camera-outline' },
  { id: 'gardening', icon: 'flower-outline' },
  { id: 'airHealth', icon: 'pulse-outline' },
  { id: 'roadTrips', icon: 'car-outline' },
  { id: 'uvCare', icon: 'sunny-outline' },
];

export const DEFAULT_HOME_CARDS: HomeCardPreference[] = [
  {
    id: 'greeting',
    label: 'Personalized Greeting',
    description: 'Time-of-day greeting & persona weather summary',
    visible: true,
  },
  {
    id: 'savedLocations',
    label: 'Saved Locations',
    description: 'Live current weather across your saved cities',
    visible: true,
  },
  {
    id: 'recommendations',
    label: 'Smart Recommendations',
    description: 'Clothing, umbrella, outdoor time & travel advice',
    visible: true,
  },
  {
    id: 'healthInsights',
    label: 'Health & Comfort Insights',
    description: 'Real UV protection, AQI respiratory & lifestyle insights',
    visible: true,
  },
  {
    id: 'hourly',
    label: '24-Hour Forecast',
    description: 'Hour-by-hour temperature and rain probability',
    visible: true,
  },
  {
    id: 'rainTimeline',
    label: 'Rain Prediction Timeline',
    description: 'Hourly rain probability bars and expected rainfall (mm)',
    visible: true,
  },
  {
    id: 'weekly',
    label: '7-Day Forecast',
    description: 'Weekly weather outlook and temperature range',
    visible: true,
  },
  {
    id: 'highlights',
    label: 'Weather Highlights',
    description: 'UV index, humidity, wind, sunrise/sunset & AQI',
    visible: true,
  },
  {
    id: 'alerts',
    label: 'Weather Alerts',
    description: 'Forecast-driven safety and condition advisories',
    visible: true,
  },
];

export interface HealthInsightItem {
  id: string;
  title: string;
  status: string;
  detail: string;
  icon: IoniconName;
  accentColor: string;
}

/**
 * Generates real weather-derived health, UV, air quality, and interest-aligned insights.
 */
export function buildHealthInsights(
  weather: LiveWeatherData,
  interests: UserInterestId[],
  t: TFunction,
  language: AppLanguageCode,
): HealthInsightItem[] {
  const hasAqi = typeof weather.usAqi === 'number' && Number.isFinite(weather.usAqi);
  const aqiItem: HealthInsightItem = hasAqi && weather.usAqi !== null
    ? {
        id: 'health-aqi',
        title: t('healthInsights.aqiTitle'),
        status: `${formatLocalizedNumber(weather.usAqi, language)} US AQI`,
        detail:
          weather.usAqi <= 50
            ? t('healthInsights.aqiGood', {
                pm25:
                  weather.pm25 !== null
                    ? formatLocalizedNumber(weather.pm25, language, {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })
                    : '--',
              })
            : weather.usAqi <= 100
              ? t('healthInsights.aqiModerate')
              : t('healthInsights.aqiSensitive'),
        icon: 'leaf-outline',
        accentColor:
          weather.usAqi <= 50
            ? COLORS.accentEmerald
            : weather.usAqi <= 100
              ? COLORS.accentAmber
              : COLORS.accentPurple,
      }
    : {
        id: 'health-aqi',
        title: t('healthInsights.aqiTitle'),
        status: t('highlights.unavailable'),
        detail: t('highlights.detail.aqiUnavailable'),
        icon: 'leaf-outline',
        accentColor: COLORS.textMuted,
      };

  const uvRounded = Math.round(weather.uvMax);
  const uvItem: HealthInsightItem = {
    id: 'health-uv',
    title: t('healthInsights.uvTitle'),
    status: t('healthInsights.uvPeak', {
      uv: formatLocalizedNumber(uvRounded, language),
    }),
    detail:
      weather.uvMax >= 6
        ? t('healthInsights.uvHighDetail')
        : t('healthInsights.uvLowDetail'),
    icon: 'sunny-outline',
    accentColor: weather.uvMax >= 6 ? COLORS.accentAmber : COLORS.accentEmerald,
  };

  const comfortItem: HealthInsightItem = {
    id: 'health-comfort',
    title: t('healthInsights.comfortTitle'),
    status: `${formatLocalizedNumber(weather.humidity, language)}% ${t('highlights.humidity')}`,
    detail:
      weather.humidity >= 75 || weather.feelsLike >= 32
        ? t('healthInsights.comfortHumidDetail', {
            feels: formatLocalizedNumber(weather.feelsLike, language),
          })
        : weather.humidity <= 30
          ? t('healthInsights.comfortDryDetail')
          : t('healthInsights.comfortBalancedDetail'),
    icon: 'water-outline',
    accentColor: COLORS.accentBlue,
  };

  const items: HealthInsightItem[] = [aqiItem, uvItem, comfortItem];

  if (interests.length > 0) {
    const firstInterest = interests[0];
    items.push({
      id: `interest-${firstInterest}`,
      title: t(`interests.items.${firstInterest}`),
      status: t('recommendations.weatherDriven'),
      detail:
        firstInterest === 'photography'
          ? t('healthInsights.interestPhotography', {
              cloud: formatLocalizedNumber(weather.cloudCoverPercent, language),
            })
          : firstInterest === 'gardening'
            ? t('healthInsights.interestGardening', {
                rain: formatLocalizedNumber(weather.precipChanceToday, language),
              })
            : firstInterest === 'roadTrips'
              ? t('healthInsights.interestRoadTrips', {
                  wind: formatLocalizedNumber(weather.windSpeed, language),
                })
              : t('healthInsights.interestGeneralOutdoor', {
                  temp: formatLocalizedNumber(weather.currentTemperature, language),
                  rain: formatLocalizedNumber(weather.precipChanceToday, language),
                }),
      icon: USER_INTERESTS.find((item) => item.id === firstInterest)?.icon ?? 'sparkles-outline',
      accentColor: COLORS.accentPurple,
    });
  }

  return items;
}

export function getPersonaConfig(
  personaId: UserPersonaId,
  t: TFunction = i18n.t.bind(i18n),
): UserPersonaConfig {
  const base = USER_PERSONAS.find((item) => item.id === personaId) ?? USER_PERSONAS[0];
  return {
    ...base,
    label: t(`personas.items.${base.id}.label`, { defaultValue: base.label }),
    shortLabel: t(`personas.items.${base.id}.shortLabel`, { defaultValue: base.shortLabel }),
    tagline: t(`personas.items.${base.id}.tagline`, { defaultValue: base.tagline }),
  };
}

function scoreHourlySlot(slot: HourlyForecastItem, persona: UserPersonaId): number {
  let score = 100;

  score -= slot.precipitationChance * 1.2;
  if (slot.condition === 'storm') score -= 60;
  if (slot.condition === 'rain') score -= 35;
  if (slot.condition === 'fog') score -= 18;

  const idealTemp = persona === 'fitness' ? 19 : persona === 'farmer' ? 22 : 24;
  score -= Math.abs(slot.temperature - idealTemp) * 2.2;

  if (!slot.isDay && (persona === 'farmer' || persona === 'traveller' || persona === 'student')) {
    score -= 22;
  }

  return score;
}

/**
 * Finds the most comfortable upcoming time window from real 24-hour forecast slots.
 */
export function computeBestOutdoorWindow(
  hourlyForecast: HourlyForecastItem[],
  persona: UserPersonaId,
  t: TFunction = i18n.t.bind(i18n),
  language: AppLanguageCode = 'en',
): { windowLabel: string; summary: string } {
  if (hourlyForecast.length === 0) {
    return {
      windowLabel: t('recommendations.bestTime.unavailableTitle'),
      summary: t('recommendations.bestTime.unavailableDetail'),
    };
  }

  const candidateSlots = hourlyForecast.slice(0, Math.min(18, hourlyForecast.length));
  let bestSlot = candidateSlots[0];
  let bestScore = scoreHourlySlot(bestSlot, persona);

  for (const slot of candidateSlots) {
    const candidateScore = scoreHourlySlot(slot, persona);
    if (candidateScore > bestScore) {
      bestScore = candidateScore;
      bestSlot = slot;
    }
  }

  const slotIndex = candidateSlots.indexOf(bestSlot);
  const nextSlot = candidateSlots[Math.min(slotIndex + 2, candidateSlots.length - 1)];

  const formatSlotTime = (slot: HourlyForecastItem): string => {
    if (slot.isCurrent) return t('hourly.now');
    return slot.rawTime ? formatLocalizedTime(slot.rawTime, language, false) : slot.time;
  };

  const bestLabel = formatSlotTime(bestSlot);
  const nextLabel = nextSlot ? formatSlotTime(nextSlot) : bestLabel;

  const windowLabel =
    nextSlot && nextSlot.id !== bestSlot.id
      ? `${bestLabel} – ${nextLabel}`
      : t('recommendations.bestTime.aroundTime', { time: bestLabel });

  return {
    windowLabel,
    summary: t('recommendations.bestTime.detail', {
      temp: formatLocalizedNumber(bestSlot.temperature, language),
      rain: formatLocalizedNumber(bestSlot.precipitationChance, language),
    }),
  };
}

/**
 * Generates a concise localized persona-tailored weather brief from live Open-Meteo data.
 */
export function buildPersonalizedBrief(
  weather: LiveWeatherData,
  persona: UserPersonaId,
  t: TFunction = i18n.t.bind(i18n),
  language: AppLanguageCode = 'en',
): string {
  const condition = interpretWeatherCode(weather.weatherCode, weather.isDay, t).label;
  const compass = formatWindDirection(weather.windDirectionDegrees, t);

  const params = {
    condition,
    conditionLower: condition.toLowerCase(),
    temp: formatLocalizedNumber(weather.currentTemperature, language),
    feelsLike: formatLocalizedNumber(weather.feelsLike, language),
    high: formatLocalizedNumber(weather.highTemp, language),
    low: formatLocalizedNumber(weather.lowTemp, language),
    rain: formatLocalizedNumber(weather.precipChanceToday, language),
    wind: formatLocalizedNumber(weather.windSpeed, language),
    humidity: formatLocalizedNumber(weather.humidity, language),
    compass,
  };

  switch (persona) {
    case 'student':
      return t(
        weather.precipChanceToday >= 40
          ? 'greeting.briefs.studentRain'
          : 'greeting.briefs.studentClear',
        params,
      );
    case 'farmer':
      return t(
        weather.windSpeed >= 20
          ? 'greeting.briefs.farmerWindy'
          : 'greeting.briefs.farmerCalm',
        params,
      );
    case 'traveller':
      return t(
        weather.precipChanceToday >= 45
          ? 'greeting.briefs.travellerRain'
          : 'greeting.briefs.travellerClear',
        params,
      );
    case 'fitness':
      return t(
        weather.feelsLike >= 29
          ? 'greeting.briefs.fitnessWarm'
          : 'greeting.briefs.fitnessComfort',
        params,
      );
    case 'commuter':
      return t(
        weather.precipChanceToday >= 45 || weather.weatherCode >= 51
          ? 'greeting.briefs.commuterRain'
          : 'greeting.briefs.commuterClear',
        params,
      );
  }
}

/**
 * Produces localized persona-adapted recommendations, clearly separating weather-driven guidance
 * from general persona advice.
 */
export function buildPersonaRecommendations(
  weather: LiveWeatherData,
  persona: UserPersonaId,
  t: TFunction = i18n.t.bind(i18n),
  language: AppLanguageCode = 'en',
): RecommendationItem[] {
  const {
    currentTemperature,
    feelsLike,
    precipChanceToday,
    precipitationMm,
    windSpeed,
    windDirectionDegrees,
    uvMax,
    usAqi,
    weatherCode,
  } = weather;

  const tempStr = formatLocalizedNumber(currentTemperature, language);
  const feelsLikeStr = formatLocalizedNumber(feelsLike, language);
  const rainStr = formatLocalizedNumber(precipChanceToday, language);
  const precipMmStr = formatLocalizedNumber(precipitationMm, language, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const windStr = formatLocalizedNumber(windSpeed, language);
  const uvMaxStr = formatLocalizedNumber(Math.round(uvMax), language);
  const compass = formatWindDirection(windDirectionDegrees, t);
  const personaMeta = getPersonaConfig(persona, t);

  // 1. Clothing recommendation (Weather-Driven)
  let wearTitle = t('recommendations.wear.mildTitle');
  let wearDetail = t('recommendations.wear.mildDetail', {
    feelsLike: feelsLikeStr,
    temp: tempStr,
  });

  if (feelsLike >= 31) {
    wearTitle = t(
      persona === 'fitness'
        ? 'recommendations.wear.hotFitnessTitle'
        : 'recommendations.wear.hotTitle',
    );
    wearDetail = t('recommendations.wear.hotDetail', { feelsLike: feelsLikeStr });
  } else if (feelsLike < 14) {
    wearTitle = t(
      persona === 'commuter'
        ? 'recommendations.wear.coldCommuterTitle'
        : 'recommendations.wear.coldTitle',
    );
    wearDetail = t('recommendations.wear.coldDetail', { feelsLike: feelsLikeStr });
  } else if (feelsLike < 21) {
    wearTitle = t(
      persona === 'student'
        ? 'recommendations.wear.coolStudentTitle'
        : 'recommendations.wear.coolTitle',
    );
    wearDetail = t('recommendations.wear.coolDetail', { feelsLike: feelsLikeStr });
  }

  if (precipChanceToday >= 45 || precipitationMm > 0.2) {
    wearDetail = `${wearDetail}${t('recommendations.wear.wetFootwearNote')}`;
  }

  // 2. Umbrella reminder (Weather-Driven)
  const needsUmbrella = precipChanceToday >= 40 || precipitationMm > 0.2 || weatherCode >= 51;
  const umbrellaTitle = needsUmbrella
    ? t(
        persona === 'student' || persona === 'commuter'
          ? 'recommendations.umbrella.packBagTitle'
          : 'recommendations.umbrella.carryTitle',
      )
    : t('recommendations.umbrella.notNeededTitle');
  const umbrellaDetail = needsUmbrella
    ? t('recommendations.umbrella.neededDetail', { rain: rainStr, precipMm: precipMmStr })
    : t('recommendations.umbrella.dryDetail', { rain: rainStr });

  // 3. Outdoor activity suitability (Weather-Driven)
  const hasStormOrHeavyRain = weatherCode >= 63 || precipChanceToday >= 70;
  const hasHighAqi = usAqi !== null && usAqi > 150;
  const hasHighHeatOrWind = feelsLike >= 36 || windSpeed >= 35;

  let outdoorTitle = t('recommendations.outdoor.idealTitle');
  if (hasStormOrHeavyRain || hasHighAqi) {
    outdoorTitle = t('recommendations.outdoor.indoorsTitle');
  } else if (hasHighHeatOrWind || precipChanceToday >= 45 || uvMax >= 8) {
    outdoorTitle = t('recommendations.outdoor.moderateTitle');
  }

  const outdoorDetail = t('recommendations.outdoor.detail', {
    context: t(`recommendations.outdoor.context.${persona}`),
    uvMax: uvMaxStr,
    wind: windStr,
  });

  // 4. Best time outside from real 24h forecast (Weather-Driven)
  const bestWindow = computeBestOutdoorWindow(weather.hourlyForecast, persona, t, language);

  // 5. Travel suitability (Weather-Driven)
  const isFogOrStorm = weatherCode === 45 || weatherCode === 48 || weatherCode >= 80;
  const travelTitle =
    weatherCode >= 95
      ? t('recommendations.travel.delayTitle')
      : isFogOrStorm || windSpeed >= 30
        ? t('recommendations.travel.cautionTitle')
        : t('recommendations.travel.smoothTitle');
  const travelDetail = t(
    persona === 'traveller'
      ? 'recommendations.travel.travellerDetail'
      : 'recommendations.travel.defaultDetail',
    {
      wind: windStr,
      compass,
      rain: rainStr,
    },
  );

  // 6. Sunglasses & Hydration Weather Guidance (Weather-Driven)
  const needsSunglasses = uvMax >= 5 || weather.conditionType === 'sunny';
  const sunTitle = needsSunglasses
    ? t('recommendations.sunglasses.wearTitle')
    : t('recommendations.sunglasses.optionalTitle');
  const sunDetail = needsSunglasses
    ? t('recommendations.sunglasses.wearDetail', { uvMax: uvMaxStr })
    : t('recommendations.sunglasses.optionalDetail', { uvMax: uvMaxStr });

  const needsExtraHydration = feelsLike >= 29 || weather.humidity >= 75 || persona === 'fitness';
  const hydrationTitle = needsExtraHydration
    ? t('recommendations.hydration.highTitle')
    : t('recommendations.hydration.steadyTitle');
  const hydrationDetail = needsExtraHydration
    ? t('recommendations.hydration.highDetail', {
        feelsLike: feelsLikeStr,
        humidity: formatLocalizedNumber(weather.humidity, language),
      })
    : t('recommendations.hydration.steadyDetail');

  // 7. General Persona Tip (General Advice — clearly distinguished!)
  const generalTitle = t(`recommendations.general.${persona}Title`);
  const generalDetail = t(`recommendations.general.${persona}Detail`);

  const weatherBadge = t('recommendations.weatherDriven');
  const generalBadge = t('recommendations.generalAdvice');

  return [
    {
      id: 'wear',
      category: t('recommendations.categories.wear'),
      title: wearTitle,
      detail: wearDetail,
      icon: 'shirt-outline',
      accentColor: COLORS.accentBlue,
      basis: 'weather',
      basisLabel: weatherBadge,
    },
    {
      id: 'umbrella',
      category: t('recommendations.categories.umbrella'),
      title: umbrellaTitle,
      detail: umbrellaDetail,
      icon: 'umbrella-outline',
      accentColor: COLORS.accentBlue,
      basis: 'weather',
      basisLabel: weatherBadge,
    },
    {
      id: 'sunglasses',
      category: t('recommendations.categories.sunglasses'),
      title: sunTitle,
      detail: sunDetail,
      icon: 'glasses-outline',
      accentColor: COLORS.accentAmber,
      basis: 'weather',
      basisLabel: weatherBadge,
    },
    {
      id: 'hydration',
      category: t('recommendations.categories.hydration'),
      title: hydrationTitle,
      detail: hydrationDetail,
      icon: 'water-outline',
      accentColor: COLORS.accentCyan,
      basis: 'weather',
      basisLabel: weatherBadge,
    },
    {
      id: 'outdoor',
      category: t('recommendations.categories.outdoor'),
      title: outdoorTitle,
      detail: outdoorDetail,
      icon: 'walk-outline',
      accentColor: COLORS.accentEmerald,
      basis: 'weather',
      basisLabel: weatherBadge,
    },
    {
      id: 'best-time',
      category: t('recommendations.categories.bestTime'),
      title: bestWindow.windowLabel,
      detail: bestWindow.summary,
      icon: 'time-outline',
      accentColor: COLORS.accentCyan,
      basis: 'weather',
      basisLabel: weatherBadge,
    },
    {
      id: 'travel',
      category: t('recommendations.categories.travel'),
      title: travelTitle,
      detail: travelDetail,
      icon: 'car-outline',
      accentColor: COLORS.accentBlue,
      basis: 'weather',
      basisLabel: weatherBadge,
    },
    {
      id: 'general-tip',
      category: t('recommendations.categories.routine', { persona: personaMeta.shortLabel }),
      title: generalTitle,
      detail: generalDetail,
      icon: personaMeta.icon,
      accentColor: COLORS.accentPurple,
      basis: 'general',
      basisLabel: generalBadge,
    },
  ];
}

export function buildLocalizedHourlyForecast(
  items: HourlyForecastItem[],
  t: TFunction,
  language: AppLanguageCode,
): HourlyForecastItem[] {
  return items.map((slot, index) => ({
    ...slot,
    time:
      index === 0 || slot.isCurrent
        ? t('hourly.now')
        : slot.rawTime
          ? formatLocalizedTime(slot.rawTime, language, false)
          : slot.time,
  }));
}

export function buildLocalizedWeeklyForecast(
  items: DailyForecastItem[],
  t: TFunction,
  language: AppLanguageCode,
): DailyForecastItem[] {
  const todayLabel = t('weekly.today');
  return items.map((item, index) => {
    if (!item.rawDate) {
      return index === 0 ? { ...item, day: todayLabel } : item;
    }
    const { day, dateLabel } = formatLocalizedDailyDate(
      item.rawDate,
      index,
      language,
      todayLabel,
    );
    return {
      ...item,
      day,
      dateLabel,
    };
  });
}

export function buildLocalizedHighlights(
  weather: LiveWeatherData,
  t: TFunction,
  language: AppLanguageCode,
): WeatherHighlightItem[] {
  const hasUv = Number.isFinite(weather.uvCurrent);
  const uv = hasUv ? weather.uvCurrent : 0;
  const uvStatusKey =
    uv <= 2
      ? 'highlights.status.low'
      : uv <= 5
        ? 'highlights.status.moderate'
        : uv <= 7
          ? 'highlights.status.high'
          : 'highlights.status.veryHigh';
  const uvColor =
    uv <= 2
      ? COLORS.accentEmerald
      : uv <= 7
        ? COLORS.accentAmber
        : COLORS.accentPurple;

  const humidityStatusKey =
    weather.humidity > 75
      ? 'highlights.status.humid'
      : weather.humidity < 35
        ? 'highlights.status.dry'
        : 'highlights.status.comfortable';

  const hasSolar = Boolean(weather.rawSunriseTime && weather.rawSunsetTime);
  const sunriseLabel = weather.rawSunriseTime
    ? formatLocalizedTime(weather.rawSunriseTime, language, true)
    : t('highlights.unavailable');
  const sunsetLabel = weather.rawSunsetTime
    ? formatLocalizedTime(weather.rawSunsetTime, language, true)
    : t('highlights.unavailable');
  const compass = formatWindDirection(weather.windDirectionDegrees, t);

  const hasAqi = weather.usAqi !== null;
  const aqiStatusKey =
    weather.usAqi !== null
      ? weather.usAqi <= 50
        ? 'highlights.status.good'
        : weather.usAqi <= 100
          ? 'highlights.status.moderate'
          : weather.usAqi <= 150
            ? 'highlights.status.sensitive'
            : 'highlights.status.unhealthy'
      : 'highlights.status.sourceUnavailable';

  const hasStormOrHeavyRain =
    weather.weatherCode >= 63 || weather.precipChanceToday >= 70;
  const hasHighAqi = weather.usAqi !== null && weather.usAqi > 150;
  const hasCaution =
    weather.feelsLike >= 36 ||
    weather.windSpeed >= 35 ||
    weather.precipChanceToday >= 45 ||
    weather.uvMax >= 8;

  const outdoorTitle =
    hasStormOrHeavyRain || hasHighAqi
      ? t('recommendations.outdoor.indoorsTitle')
      : hasCaution
        ? t('recommendations.outdoor.moderateTitle')
        : t('recommendations.outdoor.idealTitle');
  const outdoorColor =
    hasStormOrHeavyRain || hasHighAqi
      ? COLORS.accentPurple
      : hasCaution
        ? COLORS.accentAmber
        : COLORS.accentEmerald;
  const outdoorProgress =
    hasStormOrHeavyRain || hasHighAqi ? 0.25 : hasCaution ? 0.6 : 0.9;

  return [
    {
      id: 'uv',
      label: t('highlights.uv'),
      value: hasUv
        ? formatLocalizedNumber(uv, language, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })
        : t('highlights.unavailable'),
      status: hasUv ? t(uvStatusKey) : t('highlights.status.sourceUnavailable'),
      detail: hasUv
        ? t('highlights.detail.uv', {
            uvMax: formatLocalizedNumber(Math.round(weather.uvMax), language),
          })
        : t('highlights.detail.unavailable'),
      icon: 'sunny-outline',
      accentColor: hasUv ? uvColor : COLORS.textMuted,
      progress: hasUv ? Math.min(1, uv / 11) : 0.08,
    },
    {
      id: 'aqi',
      label: t('highlights.aqi'),
      value:
        hasAqi && weather.usAqi !== null
          ? formatLocalizedNumber(weather.usAqi, language)
          : t('highlights.unavailable'),
      status: t(aqiStatusKey),
      detail: hasAqi
        ? weather.pm25 !== null
          ? t('highlights.detail.pm25', {
              pm25: formatLocalizedNumber(weather.pm25, language, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              }),
            })
          : t('highlights.detail.aqiSource')
        : t('highlights.detail.aqiUnavailable'),
      icon: 'leaf-outline',
      accentColor:
        hasAqi && weather.usAqi !== null
          ? weather.usAqi <= 50
            ? COLORS.accentEmerald
            : weather.usAqi <= 100
              ? COLORS.accentAmber
              : COLORS.accentPurple
          : COLORS.textMuted,
      progress: hasAqi && weather.usAqi !== null ? Math.min(1, weather.usAqi / 200) : 0.08,
    },
    {
      id: 'outdoor',
      label: t('highlights.outdoorSuitability'),
      value: outdoorTitle,
      status: `${formatLocalizedNumber(weather.precipChanceToday, language)}% ${t('highlights.rainShort')}`,
      detail: t('highlights.detail.uv', {
        uvMax: formatLocalizedNumber(Math.round(weather.uvMax), language),
      }),
      icon: 'walk-outline',
      accentColor: outdoorColor,
      progress: outdoorProgress,
    },
    {
      id: 'precip',
      label: t('highlights.rainProbability'),
      value: `${formatLocalizedNumber(weather.precipChanceToday, language)}%`,
      status: `${formatLocalizedNumber(weather.precipitationMm, language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      })} mm`,
      detail: t('highlights.detail.precipCloud', {
        cloud: formatLocalizedNumber(weather.cloudCoverPercent, language),
      }),
      icon: 'rainy-outline',
      accentColor: COLORS.accentBlue,
      progress: Math.min(
        1,
        Math.max(weather.precipChanceToday / 100, weather.precipitationMm / 10),
      ),
    },
    {
      id: 'sun',
      label: t('highlights.sun'),
      value: sunriseLabel,
      status: hasSolar
        ? t('highlights.status.sunsetAt', { time: sunsetLabel })
        : t('highlights.status.sourceUnavailable'),
      detail: hasSolar
        ? t('highlights.detail.solarSchedule')
        : t('highlights.detail.unavailable'),
      icon: 'partly-sunny-outline',
      accentColor: hasSolar ? COLORS.accentPurple : COLORS.textMuted,
      progress: hasSolar ? 0.5 : 0.08,
    },
    {
      id: 'humidity',
      label: t('highlights.humidity'),
      value: `${formatLocalizedNumber(weather.humidity, language)}%`,
      status: t(humidityStatusKey),
      detail: t('highlights.detail.cloudCover', {
        cloud: formatLocalizedNumber(weather.cloudCoverPercent, language),
      }),
      icon: 'water-outline',
      accentColor: COLORS.accentBlue,
      progress: Math.min(1, weather.humidity / 100),
    },
    {
      id: 'wind',
      label: t('highlights.wind'),
      value: `${formatLocalizedNumber(weather.windSpeed, language)} km/h`,
      status: `${compass} (${formatLocalizedNumber(weather.windDirectionDegrees, language)}°)`,
      detail: t('highlights.detail.windDirection', { compass }),
      icon: 'speedometer-outline',
      accentColor: COLORS.accentCyan,
      progress: Math.min(1, weather.windSpeed / 60),
    },
  ];
}

export function buildLocalizedAlert(
  weather: LiveWeatherData,
  t: TFunction,
  language: AppLanguageCode,
): WeatherAlertItem {
  const condition = interpretWeatherCode(weather.weatherCode, weather.isDay, t).label;
  const localizedHourly = buildLocalizedHourlyForecast(weather.hourlyForecast, t, language);
  const upcomingStorm = localizedHourly.find((slot) => slot.condition === 'storm');
  const upcomingRain = localizedHourly.find(
    (slot) => slot.condition === 'rain' || slot.precipitationChance >= 60,
  );

  if (weather.weatherCode >= 95 || upcomingStorm) {
    return {
      id: 'live-storm',
      severity: t('alerts.stormSeverity'),
      title:
        upcomingStorm && weather.weatherCode < 95
          ? t('alerts.stormTitleUpcoming', { time: upcomingStorm.time })
          : condition,
      summary: t('alerts.stormSummary'),
      timeWindow: upcomingStorm
        ? t('alerts.aroundTime', { time: upcomingStorm.time })
        : t('alerts.currentConditions'),
    };
  }

  if (weather.precipChanceToday >= 60 || weather.weatherCode >= 61 || upcomingRain) {
    return {
      id: 'live-rain',
      severity: t('alerts.rainSeverity'),
      title: t('alerts.rainTitle'),
      summary: t('alerts.rainSummary', {
        rain: formatLocalizedNumber(weather.precipChanceToday, language),
      }),
      timeWindow: upcomingRain
        ? t('alerts.startingTime', { time: upcomingRain.time })
        : t('alerts.today'),
    };
  }

  if (weather.windSpeed >= 30) {
    return {
      id: 'live-wind',
      severity: t('alerts.windSeverity'),
      title: t('alerts.windTitle'),
      summary: t('alerts.windSummary', {
        wind: formatLocalizedNumber(weather.windSpeed, language),
      }),
      timeWindow: t('alerts.currentConditions'),
    };
  }

  if (weather.weatherCode === 45 || weather.weatherCode === 48) {
    return {
      id: 'live-fog',
      severity: t('alerts.fogSeverity'),
      title: t('alerts.fogTitle', { condition }),
      summary: t('alerts.fogSummary'),
      timeWindow: t('alerts.currentConditions'),
    };
  }

  if (weather.uvMax >= 8 || weather.highTemp >= 36) {
    return {
      id: 'live-uv-heat',
      severity: t('alerts.uvSeverity'),
      title: t('alerts.uvTitle'),
      summary: t('alerts.uvSummary', {
        uvMax: formatLocalizedNumber(Math.round(weather.uvMax), language),
        high: formatLocalizedNumber(weather.highTemp, language),
      }),
      timeWindow: t('alerts.middayHours'),
    };
  }

  if (weather.lowTemp <= 6) {
    return {
      id: 'live-cold',
      severity: t('alerts.coldSeverity'),
      title: t('alerts.coldTitle'),
      summary: t('alerts.coldSummary', {
        low: formatLocalizedNumber(weather.lowTemp, language),
      }),
      timeWindow: t('alerts.overnight'),
    };
  }

  return {
    id: 'live-calm',
    severity: t('alerts.calmSeverity'),
    title: t('alerts.calmTitle'),
    summary: t('alerts.calmSummary', { conditionLower: condition.toLowerCase() }),
    timeWindow: t('alerts.next24Hours'),
  };
}
