import type { TFunction } from 'i18next';

import type { AppLanguageCode } from '../i18n/languages';
import type { LiveWeatherData, UserInterestId, UserPersonaId } from '../types/weather';
import { formatLocalizedNumber, formatLocalizedTime } from '../utils/localeFormatting';
import {
  buildPersonaRecommendations,
  buildPersonalizedBrief,
  computeBestOutdoorWindow,
} from '../utils/personalization';
import { formatWindDirection, interpretWeatherCode } from '../utils/weatherCodes';
import { searchCitiesByName } from './geocodingApi';
import { fetchWeatherForLocation } from './weatherApi';

export type AssistantIntent =
  | 'umbrella'
  | 'wear'
  | 'outdoor'
  | 'aqi_uv'
  | 'weekly'
  | 'wind'
  | 'summary';

export interface AssistantChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  grounded: boolean;
}

export function isAiProviderConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  const endpoint = env.EXPO_PUBLIC_AI_ENDPOINT?.trim() ?? '';
  const apiKey = env.EXPO_PUBLIC_AI_API_KEY?.trim() ?? '';
  return endpoint.length > 0 && apiKey.length > 0;
}

export interface AssistantReplyResult {
  text: string;
  source: 'ai' | 'local';
  resolvedWeather?: LiveWeatherData | null;
}

/**
 * Extracts a target city from natural voice/text queries such as "Show Chennai weather."
 */
export function extractCityQueryFromCommand(question: string): string | null {
  const cleaned = question.trim().replace(/[?.!,]+$/g, '');
  const showMatch = /^show\s+([a-zA-Z\u0B80-\u0BFF\s-]{2,40}?)(?:\s+weather|\s+forecast)?$/i.exec(
    cleaned,
  );
  if (showMatch?.[1]) {
    const candidate = showMatch[1].trim();
    if (!/^(today|tomorrow|my|current|the)$/i.test(candidate)) {
      return candidate;
    }
  }
  const inMatch = /(?:weather|forecast)\s+(?:in|for|at)\s+([a-zA-Z\u0B80-\u0BFF\s-]{2,40})$/i.exec(
    cleaned,
  );
  if (inMatch?.[1]) {
    return inMatch[1].trim();
  }
  const leadCityMatch = /^([a-zA-Z\u0B80-\u0BFF\s-]{2,40}?)\s+(?:weather|forecast|mazhai|vaanilai|வானிலை|மழை)\b/i.exec(
    cleaned,
  );
  if (leadCityMatch?.[1]) {
    const candidate = leadCityMatch[1].trim();
    if (
      !/^(today|tomorrow|inniku|innaikku|naalaikku|nalaiku|inru|nalai|current|my|the|show|check|tell|இன்னிக்கு|இன்று|நாளை|நாளைக்கு)$/i.test(
        candidate,
      )
    ) {
      return candidate;
    }
  }
  return null;
}

function buildWeatherContextPayload(
  weather: LiveWeatherData,
  persona: UserPersonaId,
  interests: UserInterestId[],
): Record<string, unknown> {
  return {
    location: weather.location.name,
    region: weather.location.region,
    persona,
    interests,
    current: {
      temperatureCelsius: weather.currentTemperature,
      feelsLikeCelsius: weather.feelsLike,
      highCelsius: weather.highTemp,
      lowCelsius: weather.lowTemp,
      humidityPercent: weather.humidity,
      windSpeedKmh: weather.windSpeed,
      windDirectionCompass: weather.windDirectionCompass,
      precipitationMm: weather.precipitationMm,
      precipChanceTodayPercent: weather.precipChanceToday,
      uvCurrent: weather.uvCurrent,
      uvMax: weather.uvMax,
      usAqi: weather.usAqi ?? 'unavailable',
      pm25: weather.pm25 ?? 'unavailable',
      sunrise: weather.rawSunriseTime || 'unavailable',
      sunset: weather.rawSunsetTime || 'unavailable',
    },
    nextHours: weather.hourlyForecast.slice(0, 6).map((slot) => ({
      time: slot.time,
      tempC: slot.temperature,
      rainChancePercent: slot.precipitationChance,
      condition: slot.condition,
    })),
    nextDays: weather.weeklyForecast.slice(0, 4).map((day) => ({
      day: day.day,
      condition: day.conditionLabel,
      lowC: day.lowTemp,
      highC: day.highTemp,
      rainChancePercent: day.precipitationChance,
    })),
  };
}

/**
 * Queries a configured OpenAI-compatible AI endpoint grounded strictly in real Open-Meteo data,
 * falling back cleanly to the local grounded weather assistant when unconfigured or offline.
 */
export async function requestWeatherAssistantReply(params: {
  question: string;
  weather: LiveWeatherData | null;
  persona: UserPersonaId;
  interests?: UserInterestId[];
  language: AppLanguageCode;
  t: TFunction;
  env?: Record<string, string | undefined>;
}): Promise<AssistantReplyResult> {
  const {
    question,
    weather,
    persona,
    interests = [],
    language,
    t,
    env = process.env,
  } = params;

  let activeWeather = weather;
  const requestedCity = extractCityQueryFromCommand(question);
  if (
    requestedCity &&
    (!activeWeather ||
      activeWeather.location.name.toLowerCase() !== requestedCity.toLowerCase())
  ) {
    try {
      const matches = await searchCitiesByName(requestedCity);
      const topCity = matches[0];
      if (topCity) {
        activeWeather = await fetchWeatherForLocation({
          latitude: topCity.latitude,
          longitude: topCity.longitude,
          name: topCity.name,
          region: topCity.region,
          source: 'search',
        });
      }
    } catch {
      // Keep activeWeather if city lookup fails offline
    }
  }

  const fallbackText = generateGroundedWeatherReply({
    question,
    weather: activeWeather,
    persona,
    language,
    t,
  });

  if (!activeWeather || !isAiProviderConfigured(env)) {
    return { text: fallbackText, source: 'local', resolvedWeather: activeWeather };
  }

  const endpoint = env.EXPO_PUBLIC_AI_ENDPOINT?.trim() ?? '';
  const apiKey = env.EXPO_PUBLIC_AI_API_KEY?.trim() ?? '';
  const model = env.EXPO_PUBLIC_AI_MODEL?.trim() || 'gpt-4o-mini';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 260,
        messages: [
          {
            role: 'system',
            content:
              `You are MAUSAM, a helpful weather assistant. Reply concisely in language code "${language}". ` +
              'Use ONLY the verified live weather JSON provided. If a metric is "unavailable", clearly state it is unavailable and NEVER invent weather numbers.',
          },
          {
            role: 'user',
            content: JSON.stringify({
              question,
              weatherContext: buildWeatherContextPayload(activeWeather, persona, interests),
            }),
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { text: fallbackText, source: 'local', resolvedWeather: activeWeather };
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return { text: fallbackText, source: 'local', resolvedWeather: activeWeather };
    }

    return { text: content, source: 'ai', resolvedWeather: activeWeather };
  } catch {
    return { text: fallbackText, source: 'local', resolvedWeather: activeWeather };
  } finally {
    clearTimeout(timeout);
  }
}

const INTENT_PATTERNS: { intent: AssistantIntent; keywords: string[] }[] = [
  {
    intent: 'umbrella',
    keywords: [
      'umbrella', 'rain', 'drizzle', 'wet', 'shower', 'precip',
      'mazhai', 'varuma', 'kudai',
      'மழை', 'குடை', 'बारिश', 'छाता', 'వర్ష', 'గొడుగు', 'മഴ', 'കുട', 'ಮಳೆ', 'ಕೊಡೆ',
    ],
  },
  {
    intent: 'wear',
    keywords: [
      'wear', 'cloth', 'dress', 'jacket', 'outfit', 'coat',
      'podanum', 'sattai', 'udai',
      'உடை', 'அணிய', 'कपड़े', 'पहन', 'దుస్తు', 'ధరి', 'വസ്ത്ര', 'ധരി', 'ಬಟ್ಟೆ', 'ಧರಿ',
    ],
  },
  {
    intent: 'outdoor',
    keywords: [
      'outside', 'outdoor', 'best time', 'walk', 'run', 'jog', 'exercise', 'fitness',
      'veliya', 'neram',
      'வெளி', 'நேரம்', 'நடை', 'बाहर', 'समय', 'व्यायाम', 'బయట', 'సమయం', 'പുറത്ത', 'സമയം', 'ಹೊರಗೆ', 'ಸಮಯ',
    ],
  },
  {
    intent: 'aqi_uv',
    keywords: [
      'aqi', 'air', 'quality', 'uv', 'sun', 'sunrise', 'sunset', 'pollut',
      'veyil', 'kaathu',
      'காற்று', 'வெயில்', 'சூரிய', 'वायु', 'धूप', 'सूर्य', 'గాలి', 'ఎండ', 'వాయు', 'വെയിൽ', 'ಗಾಳಿ', 'ಬಿಸಿಲು',
    ],
  },
  {
    intent: 'weekly',
    keywords: [
      'week', '7 day', 'seven day', 'tomorrow', 'forecast', 'next day',
      'naalaikku', 'naalai', 'inniku',
      'வார', 'நாளை', 'இன்றை', 'செல்ல', 'सप्ताह', 'कल', 'వారం', 'రేపు', 'ആഴ്ച', 'നാളെ', 'ವಾರ', 'ನಾಳೆ',
    ],
  },
  {
    intent: 'wind',
    keywords: [
      'wind', 'storm', 'travel', 'drive', 'commute', 'gust',
      'puyal', 'payanam',
      'புயல்', 'பயண', 'हवा', 'तूफ़ान', 'यात्रा', 'తుఫాన', 'ప్రయాణ', 'കാറ്റ്', 'യാത്ര', 'ಪ್ರಯಾಣ',
    ],
  },
];

export function detectAssistantIntent(question: string): AssistantIntent {
  const lower = question.toLowerCase();
  for (const rule of INTENT_PATTERNS) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule.intent;
    }
  }
  return 'summary';
}

/**
 * Generates a localized assistant response grounded strictly in real Open-Meteo data.
 * Never fabricates weather figures or missing AQI values.
 */
export function generateGroundedWeatherReply(params: {
  question: string;
  weather: LiveWeatherData | null;
  persona: UserPersonaId;
  language: AppLanguageCode;
  t: TFunction;
}): string {
  const { question, weather, persona, language, t } = params;

  if (!weather) {
    return t('assistant.noWeatherData');
  }

  const intent = detectAssistantIntent(question);
  const condition = interpretWeatherCode(weather.weatherCode, weather.isDay, t).label;
  const recs = buildPersonaRecommendations(weather, persona, t, language);
  const temp = formatLocalizedNumber(weather.currentTemperature, language);
  const feels = formatLocalizedNumber(weather.feelsLike, language);
  const high = formatLocalizedNumber(weather.highTemp, language);
  const low = formatLocalizedNumber(weather.lowTemp, language);
  const rain = formatLocalizedNumber(weather.precipChanceToday, language);
  const wind = formatLocalizedNumber(weather.windSpeed, language);
  const compass = formatWindDirection(weather.windDirectionDegrees, t);

  switch (intent) {
    case 'umbrella': {
      const umbrellaRec = recs.find((item) => item.id === 'umbrella');
      return t('assistant.replies.umbrella', {
        city: weather.location.name,
        title: umbrellaRec?.title ?? '',
        detail: umbrellaRec?.detail ?? '',
        rain,
      });
    }
    case 'wear': {
      const wearRec = recs.find((item) => item.id === 'wear');
      return t('assistant.replies.wear', {
        city: weather.location.name,
        title: wearRec?.title ?? '',
        detail: wearRec?.detail ?? '',
        temp,
        feels,
      });
    }
    case 'outdoor': {
      const outdoorRec = recs.find((item) => item.id === 'outdoor');
      const bestWindow = computeBestOutdoorWindow(weather.hourlyForecast, persona, t, language);
      return t('assistant.replies.outdoor', {
        city: weather.location.name,
        suitability: outdoorRec?.title ?? '',
        window: bestWindow.windowLabel,
        summary: bestWindow.summary,
      });
    }
    case 'aqi_uv': {
      const uv = formatLocalizedNumber(weather.uvCurrent, language, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });
      const uvMax = formatLocalizedNumber(Math.round(weather.uvMax), language);
      const sunrise = weather.rawSunriseTime
        ? formatLocalizedTime(weather.rawSunriseTime, language, true)
        : t('assistant.unavailableValue');
      const sunset = weather.rawSunsetTime
        ? formatLocalizedTime(weather.rawSunsetTime, language, true)
        : t('assistant.unavailableValue');
      const aqiPart =
        weather.usAqi !== null
          ? t('assistant.replies.aqiAvailable', {
              aqi: formatLocalizedNumber(weather.usAqi, language),
            })
          : t('assistant.replies.aqiUnavailable');

      return t('assistant.replies.aqiUv', {
        city: weather.location.name,
        uv,
        uvMax,
        aqiPart,
        sunrise,
        sunset,
      });
    }
    case 'weekly': {
      const tomorrow = weather.weeklyForecast[1];
      if (!tomorrow) {
        return t('assistant.noWeatherData');
      }
      return t('assistant.replies.weekly', {
        city: weather.location.name,
        high,
        low,
        tomorrowCondition: tomorrow.conditionLabel,
        tomorrowHigh: formatLocalizedNumber(tomorrow.highTemp, language),
        tomorrowLow: formatLocalizedNumber(tomorrow.lowTemp, language),
        tomorrowRain: formatLocalizedNumber(tomorrow.precipitationChance, language),
      });
    }
    case 'wind': {
      const travelRec = recs.find((item) => item.id === 'travel');
      return t('assistant.replies.windTravel', {
        city: weather.location.name,
        wind,
        compass,
        title: travelRec?.title ?? '',
        detail: travelRec?.detail ?? '',
      });
    }
    case 'summary': {
      const brief = buildPersonalizedBrief(weather, persona, t, language);
      return t('assistant.replies.summary', {
        city: weather.location.name,
        condition,
        temp,
        feels,
        high,
        low,
        brief,
      });
    }
  }
}
