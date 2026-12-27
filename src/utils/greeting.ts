import type { TFunction } from 'i18next';

import type { IoniconName, WeatherConditionType } from '../types/weather';

/**
 * Returns the i18n key for the time-of-day greeting.
 */
export function getTimeBasedGreetingKey(date: Date = new Date()): string {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) {
    return 'greeting.morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'greeting.afternoon';
  }
  if (hour >= 17 && hour < 21) {
    return 'greeting.evening';
  }
  return 'greeting.night';
}

/**
 * Returns a localized greeting tailored to the local device hour.
 */
export function getTimeBasedGreeting(date: Date = new Date(), t?: TFunction): string {
  const key = getTimeBasedGreetingKey(date);
  const fallbacks: Record<string, string> = {
    'greeting.morning': 'Good Morning',
    'greeting.afternoon': 'Good Afternoon',
    'greeting.evening': 'Good Evening',
    'greeting.night': 'Good Night',
  };
  return t ? t(key, { defaultValue: fallbacks[key] }) : fallbacks[key];
}

/**
 * Maps weather condition states to consistent Ionicons symbols.
 */
export function getWeatherIconName(condition: WeatherConditionType, isDay = true): IoniconName {
  switch (condition) {
    case 'sunny':
      return 'sunny';
    case 'partly-cloudy':
      return isDay ? 'partly-sunny' : 'cloudy-night';
    case 'cloudy':
    case 'fog':
      return 'cloud';
    case 'rain':
      return 'rainy';
    case 'snow':
      return 'snow';
    case 'storm':
      return 'thunderstorm';
    case 'clear-night':
      return 'moon';
  }
}
