import { useWeatherContext, type WeatherContextValue, type WeatherViewStatus } from '../context/WeatherContext';

export type { WeatherViewStatus };
export type UseWeatherDataResult = WeatherContextValue;

/**
 * Accesses shared MAUSAM live weather state across Home, Alerts, and Weather Assistant.
 */
export function useWeatherData(): UseWeatherDataResult {
  return useWeatherContext();
}
