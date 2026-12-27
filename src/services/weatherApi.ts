import { COLORS } from '../constants/theme';
import type {
  DailyForecastItem,
  HourlyForecastItem,
  LiveWeatherData,
  OpenMeteoAirQualityResponse,
  OpenMeteoForecastResponse,
  RecommendationItem,
  WeatherAlertItem,
  WeatherHighlightItem,
  WeatherLocation,
} from '../types/weather';
import {
  formatDailyDate,
  formatLocalTime,
  formatWindDirection,
  interpretWeatherCode,
} from '../utils/weatherCodes';
import { fetchJsonWithTimeout, WeatherServiceError, type FetchJsonOptions } from './httpClient';

const OPEN_METEO_FORECAST_BASE = 'https://api.open-meteo.com/v1/forecast';
const OPEN_METEO_AIR_QUALITY_BASE = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export function buildForecastUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_probability_max',
    ].join(','),
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
    timezone: 'auto',
    forecast_days: '7',
  });

  return `${OPEN_METEO_FORECAST_BASE}?${params.toString()}`;
}

export function buildAirQualityUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    current: 'us_aqi,pm2_5',
    timezone: 'auto',
  });

  return `${OPEN_METEO_AIR_QUALITY_BASE}?${params.toString()}`;
}

function getUvStatus(uv: number): { status: string; color: string } {
  if (uv <= 2) return { status: 'Low', color: COLORS.accentEmerald };
  if (uv <= 5) return { status: 'Moderate', color: COLORS.accentAmber };
  if (uv <= 7) return { status: 'High', color: COLORS.accentAmber };
  return { status: 'Very High', color: COLORS.accentPurple };
}

function getAqiStatus(aqi: number): { status: string; color: string } {
  if (aqi <= 50) return { status: 'Good', color: COLORS.accentEmerald };
  if (aqi <= 100) return { status: 'Moderate', color: COLORS.accentAmber };
  if (aqi <= 150) return { status: 'Sensitive Groups', color: COLORS.accentPurple };
  return { status: 'Unhealthy', color: COLORS.accentPurple };
}

function findCurrentHourIndex(hourlyTimes: string[], currentIsoTime: string): number {
  const currentHourPrefix = currentIsoTime.slice(0, 13);
  const exactIndex = hourlyTimes.findIndex((time) => time.startsWith(currentHourPrefix));
  if (exactIndex >= 0) {
    return exactIndex;
  }

  const nextIndex = hourlyTimes.findIndex((time) => time >= currentIsoTime);
  return nextIndex >= 0 ? nextIndex : 0;
}

function buildDynamicRecommendations(params: {
  temp: number;
  feelsLike: number;
  precipChanceToday: number;
  precipitationMm: number;
  windSpeed: number;
  uvMax: number;
  hourly24: HourlyForecastItem[];
  weatherCode: number;
}): RecommendationItem[] {
  const {
    temp,
    feelsLike,
    precipChanceToday,
    precipitationMm,
    windSpeed,
    uvMax,
    hourly24,
    weatherCode,
  } = params;

  const wearTitle =
    feelsLike >= 30
      ? 'Light Breathable Fabric'
      : feelsLike >= 20
        ? 'Light Cotton Layers'
        : feelsLike >= 12
          ? 'Layered Jacket'
          : 'Warm Coat & Layers';
  const wearDetail =
    feelsLike >= 28
      ? `Warm ${Math.round(feelsLike)}° feel; choose airy clothes and stay hydrated.`
      : feelsLike >= 18
        ? `Comfortable ${Math.round(temp)}° air; bring a light layer for evening breeze.`
        : `Cool ${Math.round(feelsLike)}° feel; dress warmly outdoors.`;

  const needsUmbrella = precipChanceToday >= 45 || precipitationMm > 0.2 || weatherCode >= 51;
  const umbrellaTitle = needsUmbrella ? 'Carry an Umbrella' : 'Not Needed Today';
  const umbrellaDetail = needsUmbrella
    ? `${precipChanceToday}% peak rain chance (${precipitationMm.toFixed(1)} mm now).`
    : `Low ${precipChanceToday}% rain chance through the day.`;

  const bestWindow = hourly24.find(
    (slot, idx) => idx > 0 && idx <= 12 && slot.precipitationChance <= 25,
  );
  const outdoorTitle = bestWindow ? `Around ${bestWindow.time}` : 'Morning Hours';
  const outdoorDetail =
    uvMax >= 7
      ? 'Avoid midday peak sun; prefer early morning or late afternoon.'
      : `Pleasant conditions (${Math.round(temp)}° now, UV peak ${uvMax.toFixed(0)}).`;

  const isStormOrHeavy = weatherCode >= 65 || windSpeed >= 35;
  const travelTitle = isStormOrHeavy ? 'Exercise Caution' : 'Smooth Conditions';
  const travelDetail = isStormOrHeavy
    ? `Winds at ${Math.round(windSpeed)} km/h with wet weather expected.`
    : `Steady ${Math.round(windSpeed)} km/h winds with manageable skies.`;

  return [
    {
      id: 'wear',
      category: 'What to wear',
      title: wearTitle,
      detail: wearDetail,
      icon: 'shirt-outline',
      accentColor: COLORS.accentBlue,
    },
    {
      id: 'umbrella',
      category: 'Umbrella',
      title: umbrellaTitle,
      detail: umbrellaDetail,
      icon: 'umbrella-outline',
      accentColor: COLORS.accentPurple,
    },
    {
      id: 'outdoor',
      category: 'Best outdoor time',
      title: outdoorTitle,
      detail: outdoorDetail,
      icon: 'walk-outline',
      accentColor: COLORS.accentEmerald,
    },
    {
      id: 'travel',
      category: 'Travel suitability',
      title: travelTitle,
      detail: travelDetail,
      icon: 'car-outline',
      accentColor: COLORS.accentCyan,
    },
  ];
}

function buildDynamicAlert(params: {
  weatherCode: number;
  conditionLabel: string;
  windSpeed: number;
  precipChanceToday: number;
  uvMax: number;
  highTemp: number;
  lowTemp: number;
  hourly24: HourlyForecastItem[];
}): WeatherAlertItem {
  const {
    weatherCode,
    conditionLabel,
    windSpeed,
    precipChanceToday,
    uvMax,
    highTemp,
    lowTemp,
    hourly24,
  } = params;

  const upcomingStorm = hourly24.find((slot) => slot.condition === 'storm');
  const upcomingRain = hourly24.find(
    (slot) => slot.condition === 'rain' || slot.precipitationChance >= 60,
  );

  if (weatherCode >= 95 || upcomingStorm) {
    return {
      id: 'live-storm',
      severity: 'Storm Forecast Alert',
      title: upcomingStorm && weatherCode < 95 ? `Thunderstorms Expected (${upcomingStorm.time})` : `${conditionLabel} Nearby`,
      summary: 'Forecast shows thunderstorm activity in the next 24 hours. Plan indoor shelter and avoid open areas.',
      timeWindow: upcomingStorm ? `Around ${upcomingStorm.time}` : 'Current Conditions',
    };
  }

  if (precipChanceToday >= 60 || weatherCode >= 61 || upcomingRain) {
    return {
      id: 'live-rain',
      severity: 'Rain Advisory',
      title: 'Wet Weather in Forecast',
      summary: `Rain probability reaches ${precipChanceToday}% today. Allow extra travel time and keep rain gear ready.`,
      timeWindow: upcomingRain ? `Starting ~${upcomingRain.time}` : 'Today',
    };
  }

  if (windSpeed >= 30) {
    return {
      id: 'live-wind',
      severity: 'Wind Notice',
      title: 'Breezy Gusts Active',
      summary: `Current wind speed is ${Math.round(windSpeed)} km/h. Secure light outdoor items.`,
      timeWindow: 'Current Conditions',
    };
  }

  if (weatherCode === 45 || weatherCode === 48) {
    return {
      id: 'live-fog',
      severity: 'Visibility Advisory',
      title: `${conditionLabel} Reducing Visibility`,
      summary: 'Use caution while driving or commuting during foggy conditions.',
      timeWindow: 'Current Conditions',
    };
  }

  if (uvMax >= 8 || highTemp >= 36) {
    return {
      id: 'live-uv-heat',
      severity: 'Sun & Heat Notice',
      title: 'High Daytime UV Exposure',
      summary: `Peak UV index reaches ${Math.round(uvMax)} with highs near ${Math.round(highTemp)}°C. Wear sun protection.`,
      timeWindow: 'Midday Hours',
    };
  }

  if (lowTemp <= 6) {
    return {
      id: 'live-cold',
      severity: 'Cold Weather Notice',
      title: 'Chilly Overnight Temperatures',
      summary: `Temperatures drop near ${Math.round(lowTemp)}°C. Dress in insulated layers.`,
      timeWindow: 'Overnight / Early Morning',
    };
  }

  return {
    id: 'live-calm',
    severity: 'All Clear',
    title: 'Calm Local Conditions',
    summary: `No severe weather signals detected in the 24-hour forecast for ${conditionLabel.toLowerCase()} conditions.`,
    timeWindow: 'Next 24 Hours',
  };
}

function isValidCoordinates(latitude: number, longitude: number): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Fetches 7–16 day Open-Meteo daily forecast for the interactive Weather Calendar.
 */
export async function fetchExtendedDailyForecast(
  latitude: number,
  longitude: number,
  days = 14,
  options: FetchJsonOptions = {},
): Promise<DailyForecastItem[]> {
  if (!isValidCoordinates(latitude, longitude)) {
    throw new WeatherServiceError(
      'INVALID_RESPONSE',
      'Location coordinates are out of range.',
      undefined,
      'errors.invalidResponse',
    );
  }

  const clampedDays = Math.max(7, Math.min(16, Math.round(days)));
  const params = new URLSearchParams({
    latitude: latitude.toFixed(4),
    longitude: longitude.toFixed(4),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_probability_max',
    ].join(','),
    temperature_unit: 'celsius',
    timezone: 'auto',
    forecast_days: String(clampedDays),
  });

  const url = `${OPEN_METEO_FORECAST_BASE}?${params.toString()}`;
  const response = await fetchJsonWithTimeout<OpenMeteoForecastResponse>(url, options);

  if (!response.daily?.time?.length) {
    throw new WeatherServiceError(
      'INVALID_RESPONSE',
      'Open-Meteo returned incomplete calendar forecast data.',
      undefined,
      'errors.incompleteForecast',
    );
  }

  return response.daily.time.map((dateStr, index) => {
    const codeInfo = interpretWeatherCode(response.daily.weather_code[index] ?? 0, true);
    const { day, dateLabel } = formatDailyDate(dateStr, index);
    return {
      id: `cal-${dateStr}`,
      rawDate: dateStr,
      day,
      dateLabel,
      condition: codeInfo.conditionType,
      conditionLabel: codeInfo.label,
      lowTemp: Math.round(response.daily.temperature_2m_min[index] ?? 0),
      highTemp: Math.round(response.daily.temperature_2m_max[index] ?? 0),
      precipitationChance: Math.round(response.daily.precipitation_probability_max[index] ?? 0),
    };
  });
}

/**
 * Fetches live Open-Meteo forecast and air quality data for coordinates and maps it for MAUSAM UI.
 */
export async function fetchWeatherForLocation(
  location: WeatherLocation,
  options: FetchJsonOptions = {},
): Promise<LiveWeatherData> {
  if (!isValidCoordinates(location.latitude, location.longitude)) {
    throw new WeatherServiceError(
      'INVALID_RESPONSE',
      'Location coordinates are out of range.',
      undefined,
      'errors.invalidResponse',
    );
  }

  const forecastUrl = buildForecastUrl(location.latitude, location.longitude);
  const airQualityUrl = buildAirQualityUrl(location.latitude, location.longitude);

  const [forecastResult, airQualityResult] = await Promise.allSettled([
    fetchJsonWithTimeout<OpenMeteoForecastResponse>(forecastUrl, options),
    fetchJsonWithTimeout<OpenMeteoAirQualityResponse>(airQualityUrl, {
      ...options,
      timeoutMs: 6000,
    }),
  ]);

  if (forecastResult.status === 'rejected') {
    throw forecastResult.reason;
  }

  const forecast = forecastResult.value;
  if (
    !forecast.current ||
    typeof forecast.current.temperature_2m !== 'number' ||
    !Number.isFinite(forecast.current.temperature_2m) ||
    !forecast.hourly?.time?.length ||
    !forecast.daily?.time?.length
  ) {
    throw new WeatherServiceError(
      'INVALID_RESPONSE',
      'Open-Meteo returned incomplete forecast data.',
      undefined,
      'errors.incompleteForecast',
    );
  }

  const rawCurrent = forecast.current;
  const current = {
    time: typeof rawCurrent.time === 'string' ? rawCurrent.time : '',
    temperature_2m: rawCurrent.temperature_2m,
    apparent_temperature:
      typeof rawCurrent.apparent_temperature === 'number' &&
      Number.isFinite(rawCurrent.apparent_temperature)
        ? rawCurrent.apparent_temperature
        : rawCurrent.temperature_2m,
    relative_humidity_2m:
      typeof rawCurrent.relative_humidity_2m === 'number' &&
      Number.isFinite(rawCurrent.relative_humidity_2m)
        ? rawCurrent.relative_humidity_2m
        : 0,
    is_day: rawCurrent.is_day ?? 1,
    precipitation:
      typeof rawCurrent.precipitation === 'number' &&
      Number.isFinite(rawCurrent.precipitation)
        ? rawCurrent.precipitation
        : 0,
    weather_code:
      typeof rawCurrent.weather_code === 'number' &&
      Number.isFinite(rawCurrent.weather_code)
        ? rawCurrent.weather_code
        : 0,
    cloud_cover:
      typeof rawCurrent.cloud_cover === 'number' &&
      Number.isFinite(rawCurrent.cloud_cover)
        ? rawCurrent.cloud_cover
        : 0,
    wind_speed_10m:
      typeof rawCurrent.wind_speed_10m === 'number' &&
      Number.isFinite(rawCurrent.wind_speed_10m)
        ? rawCurrent.wind_speed_10m
        : 0,
    wind_direction_10m:
      typeof rawCurrent.wind_direction_10m === 'number' &&
      Number.isFinite(rawCurrent.wind_direction_10m)
        ? rawCurrent.wind_direction_10m
        : 0,
  };
  const isDay = current.is_day === 1;
  const currentCondition = interpretWeatherCode(current.weather_code, isDay);
  const windCompass = formatWindDirection(current.wind_direction_10m);

  // Slice next 24 hours starting at current local hour
  const startHourIndex = findCurrentHourIndex(forecast.hourly.time, current.time);
  const hourly24: HourlyForecastItem[] = forecast.hourly.time
    .slice(startHourIndex, startHourIndex + 24)
    .map((timeStr, idx) => {
      const sourceIndex = startHourIndex + idx;
      const slotIsDay = (forecast.hourly.is_day?.[sourceIndex] ?? 1) === 1;
      const codeInfo = interpretWeatherCode(
        forecast.hourly.weather_code[sourceIndex] ?? current.weather_code,
        slotIsDay,
      );

      const rawHourlyPrecip = forecast.hourly.precipitation?.[sourceIndex];
      const hourlyPrecipMm =
        typeof rawHourlyPrecip === 'number' && Number.isFinite(rawHourlyPrecip)
          ? Number(rawHourlyPrecip.toFixed(1))
          : undefined;

      return {
        id: `hr-${timeStr}`,
        rawTime: timeStr,
        time: idx === 0 ? 'Now' : formatLocalTime(timeStr),
        temperature: Math.round(forecast.hourly.temperature_2m[sourceIndex] ?? current.temperature_2m),
        condition: codeInfo.conditionType,
        precipitationChance: Math.round(
          forecast.hourly.precipitation_probability[sourceIndex] ?? 0,
        ),
        precipitationMm: hourlyPrecipMm,
        isDay: slotIsDay,
        isCurrent: idx === 0,
      };
    });

  // Map 7-day daily forecast
  const weekly7: DailyForecastItem[] = forecast.daily.time.slice(0, 7).map((dateStr, index) => {
    const codeInfo = interpretWeatherCode(forecast.daily.weather_code[index] ?? 0, true);
    const { day, dateLabel } = formatDailyDate(dateStr, index);

    return {
      id: `day-${dateStr}`,
      rawDate: dateStr,
      day,
      dateLabel,
      condition: codeInfo.conditionType,
      conditionLabel: codeInfo.label,
      lowTemp: Math.round(forecast.daily.temperature_2m_min[index] ?? current.temperature_2m),
      highTemp: Math.round(forecast.daily.temperature_2m_max[index] ?? current.temperature_2m),
      precipitationChance: Math.round(
        forecast.daily.precipitation_probability_max[index] ?? 0,
      ),
    };
  });

  const todayHigh = Math.round(forecast.daily.temperature_2m_max[0] ?? current.temperature_2m);
  const todayLow = Math.round(forecast.daily.temperature_2m_min[0] ?? current.temperature_2m);
  const todayPrecipProb = Math.round(forecast.daily.precipitation_probability_max[0] ?? 0);
  const currentUv = forecast.hourly.uv_index?.[startHourIndex] ?? forecast.daily.uv_index_max?.[0] ?? 0;
  const uvMax = forecast.daily.uv_index_max?.[0] ?? currentUv;
  const uvInfo = getUvStatus(currentUv);

  const sunriseLabel = forecast.daily.sunrise[0]
    ? formatLocalTime(forecast.daily.sunrise[0], true)
    : '--';
  const sunsetLabel = forecast.daily.sunset[0]
    ? formatLocalTime(forecast.daily.sunset[0], true)
    : '--';

  const airQuality =
    airQualityResult.status === 'fulfilled' ? airQualityResult.value.current : undefined;
  const usAqi = typeof airQuality?.us_aqi === 'number' ? Math.round(airQuality.us_aqi) : null;
  const pm25 = typeof airQuality?.pm2_5 === 'number' ? airQuality.pm2_5 : null;
  const aqiInfo = usAqi !== null ? getAqiStatus(usAqi) : null;

  const highlights: WeatherHighlightItem[] = [
    {
      id: 'uv',
      label: 'UV Index',
      value: Number.isFinite(currentUv) ? currentUv.toFixed(1) : 'Unavailable',
      status: Number.isFinite(currentUv) ? uvInfo.status : 'Source unavailable',
      detail: Number.isFinite(currentUv)
        ? `Daily peak ${Math.round(uvMax)} · Sun awareness`
        : 'UV data unavailable from source',
      icon: 'sunny-outline',
      accentColor: Number.isFinite(currentUv) ? uvInfo.color : COLORS.textMuted,
      progress: Number.isFinite(currentUv) ? Math.min(1, currentUv / 11) : 0.08,
    },
    {
      id: 'aqi',
      label: 'Air Quality (US AQI)',
      value: usAqi !== null ? String(usAqi) : 'Unavailable',
      status: usAqi !== null && aqiInfo ? aqiInfo.status : 'Source unavailable',
      detail:
        usAqi !== null
          ? pm25 !== null
            ? `PM2.5: ${pm25.toFixed(1)} µg/m³`
            : 'Open-Meteo Air Quality'
          : 'AQI data unavailable from source',
      icon: 'leaf-outline',
      accentColor: usAqi !== null && aqiInfo ? aqiInfo.color : COLORS.textMuted,
      progress: usAqi !== null ? Math.min(1, usAqi / 200) : 0.08,
    },
    {
      id: 'humidity',
      label: 'Relative Humidity',
      value: `${Math.round(current.relative_humidity_2m)}%`,
      status:
        current.relative_humidity_2m > 75
          ? 'Humid'
          : current.relative_humidity_2m < 35
            ? 'Dry'
            : 'Comfortable',
      detail: `Cloud cover at ${Math.round(current.cloud_cover)}%`,
      icon: 'water-outline',
      accentColor: COLORS.accentBlue,
      progress: Math.min(1, current.relative_humidity_2m / 100),
    },
    {
      id: 'wind',
      label: 'Wind Speed',
      value: `${Math.round(current.wind_speed_10m)} km/h`,
      status: `${windCompass} (${Math.round(current.wind_direction_10m)}°)`,
      detail: `Blowing from ${windCompass} direction`,
      icon: 'speedometer-outline',
      accentColor: COLORS.accentCyan,
      progress: Math.min(1, current.wind_speed_10m / 60),
    },
    {
      id: 'sun',
      label: 'Sunrise & Sunset',
      value: sunriseLabel !== '--' ? sunriseLabel : 'Unavailable',
      status: sunsetLabel !== '--' ? `Sunset ${sunsetLabel}` : 'Source unavailable',
      detail: 'Local solar schedule',
      icon: 'partly-sunny-outline',
      accentColor: sunriseLabel !== '--' ? COLORS.accentPurple : COLORS.textMuted,
      progress: sunriseLabel !== '--' ? 0.5 : 0.08,
    },
    {
      id: 'precip',
      label: 'Rain Probability',
      value: `${todayPrecipProb}%`,
      status: `${current.precipitation.toFixed(1)} mm now`,
      detail: `Cloud cover ${Math.round(current.cloud_cover)}%`,
      icon: 'rainy-outline',
      accentColor: COLORS.accentBlue,
      progress: Math.min(1, Math.max(todayPrecipProb / 100, current.precipitation / 10)),
    },
  ];

  const personalizedMessage = `${currentCondition.label} right now at ${Math.round(
    current.temperature_2m,
  )}°C (feels like ${Math.round(current.apparent_temperature)}°C). Highs reach ${todayHigh}°C with ${todayPrecipProb}% peak rain chance and ${Math.round(
    current.wind_speed_10m,
  )} km/h ${windCompass} winds.`;

  return {
    location,
    rawCurrentTime: current.time,
    rawSunriseTime: forecast.daily.sunrise[0] ?? '',
    rawSunsetTime: forecast.daily.sunset[0] ?? '',
    updatedAtLabel: `Updated ${formatLocalTime(current.time, true)}`,
    currentTemperature: Math.round(current.temperature_2m),
    conditionLabel: currentCondition.label,
    conditionType: currentCondition.conditionType,
    weatherCode: current.weather_code,
    isDay,
    feelsLike: Math.round(current.apparent_temperature),
    highTemp: todayHigh,
    lowTemp: todayLow,
    humidity: Math.round(current.relative_humidity_2m),
    windSpeed: Math.round(current.wind_speed_10m),
    windDirectionDegrees: Math.round(current.wind_direction_10m),
    windDirectionCompass: windCompass,
    precipitationMm: Number(current.precipitation.toFixed(1)),
    precipChanceToday: todayPrecipProb,
    cloudCoverPercent: Math.round(current.cloud_cover),
    uvCurrent: currentUv,
    uvMax,
    usAqi,
    pm25,
    personalizedMessage,
    recommendations: buildDynamicRecommendations({
      temp: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      precipChanceToday: todayPrecipProb,
      precipitationMm: current.precipitation,
      windSpeed: current.wind_speed_10m,
      uvMax,
      hourly24,
      weatherCode: current.weather_code,
    }),
    hourlyForecast: hourly24,
    weeklyForecast: weekly7,
    highlights,
    alert: buildDynamicAlert({
      weatherCode: current.weather_code,
      conditionLabel: currentCondition.label,
      windSpeed: current.wind_speed_10m,
      precipChanceToday: todayPrecipProb,
      uvMax,
      highTemp: todayHigh,
      lowTemp: todayLow,
      hourly24,
    }),
  };
}
