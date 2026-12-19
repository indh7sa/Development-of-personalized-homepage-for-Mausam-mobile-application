import type { TFunction } from 'i18next';

import type { AppLanguageCode } from '../i18n/languages';
import type { LiveWeatherData, UserPersonaId } from '../types/weather';
import { formatLocalizedNumber, formatLocalizedTime } from '../utils/localeFormatting';
import {
  buildPersonaRecommendations,
  buildPersonalizedBrief,
  computeBestOutdoorWindow,
} from '../utils/personalization';
import { formatWindDirection, interpretWeatherCode } from '../utils/weatherCodes';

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

const INTENT_PATTERNS: { intent: AssistantIntent; keywords: string[] }[] = [
  {
    intent: 'umbrella',
    keywords: [
      'umbrella', 'rain', 'drizzle', 'wet', 'shower', 'precip',
      'மழை', 'குடை', 'बारिश', 'छाता', 'వర్ష', 'గొడుగు', 'മഴ', 'കുട', 'ಮಳೆ', 'ಕೊಡೆ',
    ],
  },
  {
    intent: 'wear',
    keywords: [
      'wear', 'cloth', 'dress', 'jacket', 'outfit', 'coat',
      'உடை', 'அணிய', 'कपड़े', 'पहन', 'దుస్తు', 'ధరి', 'വസ്ത്ര', 'ധരി', 'ಬಟ್ಟೆ', 'ಧರಿ',
    ],
  },
  {
    intent: 'outdoor',
    keywords: [
      'outside', 'outdoor', 'best time', 'walk', 'run', 'jog', 'exercise', 'fitness',
      'வெளி', 'நேரம்', 'நடை', 'बाहर', 'समय', 'व्यायाम', 'బయట', 'సమయం', 'പുറത്ത', 'സമയം', 'ಹೊರಗೆ', 'ಸಮಯ',
    ],
  },
  {
    intent: 'aqi_uv',
    keywords: [
      'aqi', 'air', 'quality', 'uv', 'sun', 'sunrise', 'sunset', 'pollut',
      'காற்று', 'வெயில்', 'சூரிய', 'वायु', 'धूप', 'सूर्य', 'గాలి', 'ఎండ', 'వాయు', 'വെയിൽ', 'ಗಾಳಿ', 'ಬಿಸಿಲು',
    ],
  },
  {
    intent: 'weekly',
    keywords: [
      'week', '7 day', 'seven day', 'tomorrow', 'forecast', 'next day',
      'வார', 'நாளை', 'सप्ताह', 'कल', 'వారం', 'రేపు', 'ആഴ്ച', 'നാളെ', 'ವಾರ', 'ನಾಳೆ',
    ],
  },
  {
    intent: 'wind',
    keywords: [
      'wind', 'storm', 'travel', 'drive', 'commute', 'gust',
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
