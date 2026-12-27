import type { Ionicons } from '@expo/vector-icons';

export type IoniconName = keyof typeof Ionicons.glyphMap;

export type WeatherConditionType =
  | 'partly-cloudy'
  | 'sunny'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'snow'
  | 'storm'
  | 'clear-night';

export interface WeatherLocation {
  latitude: number;
  longitude: number;
  name: string;
  region: string;
  source: 'gps' | 'search';
}

export interface CitySearchResult {
  id: number;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
}

export interface OpenMeteoCurrentWeather {
  time: string;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  weather_code: number;
  cloud_cover: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
}

export interface OpenMeteoHourlyWeather {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
  precipitation?: number[];
  weather_code: number[];
  uv_index?: number[];
  is_day?: number[];
}

export interface OpenMeteoDailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  sunrise: string[];
  sunset: string[];
  uv_index_max?: number[];
  precipitation_probability_max: number[];
}

export interface OpenMeteoForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  utc_offset_seconds: number;
  current: OpenMeteoCurrentWeather;
  hourly: OpenMeteoHourlyWeather;
  daily: OpenMeteoDailyWeather;
}

export interface OpenMeteoAirQualityResponse {
  current?: {
    us_aqi?: number | null;
    pm2_5?: number | null;
  };
}

export interface OpenMeteoGeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface OpenMeteoGeocodingResponse {
  results?: OpenMeteoGeocodingResult[];
}

export type UserPersonaId = 'student' | 'farmer' | 'traveller' | 'fitness' | 'commuter';

export type UserInterestId =
  | 'outdoorSports'
  | 'photography'
  | 'gardening'
  | 'airHealth'
  | 'roadTrips'
  | 'uvCare';

export interface UserPersonaConfig {
  id: UserPersonaId;
  label: string;
  shortLabel: string;
  icon: IoniconName;
  tagline: string;
}

export type RecommendationBasis = 'weather' | 'general';

export type HomeCardId =
  | 'greeting'
  | 'savedLocations'
  | 'recommendations'
  | 'healthInsights'
  | 'hourly'
  | 'rainTimeline'
  | 'weekly'
  | 'highlights'
  | 'alerts';

export interface HomeCardPreference {
  id: HomeCardId;
  label: string;
  description: string;
  visible: boolean;
}

export interface RecommendationItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  icon: IoniconName;
  accentColor: string;
  basis?: RecommendationBasis;
  basisLabel?: string;
}

export interface HourlyForecastItem {
  id: string;
  rawTime?: string;
  time: string;
  temperature: number;
  condition: WeatherConditionType;
  precipitationChance: number;
  precipitationMm?: number;
  isDay?: boolean;
  isCurrent?: boolean;
}

export interface DailyForecastItem {
  id: string;
  rawDate?: string;
  day: string;
  dateLabel: string;
  condition: WeatherConditionType;
  conditionLabel: string;
  lowTemp: number;
  highTemp: number;
  precipitationChance: number;
}

export interface WeatherHighlightItem {
  id: string;
  label: string;
  value: string;
  status: string;
  detail: string;
  icon: IoniconName;
  accentColor: string;
  progress: number;
}

export interface WeatherAlertItem {
  id: string;
  severity: string;
  title: string;
  summary: string;
  timeWindow: string;
}

export interface SampleWeatherSnapshot {
  isSampleData: true;
  sampleLabel: string;
  locationName: string;
  regionLabel: string;
  currentTemperature: number;
  conditionLabel: string;
  conditionType: WeatherConditionType;
  feelsLike: number;
  highTemp: number;
  lowTemp: number;
  personalizedMessage: string;
  recommendations: RecommendationItem[];
  hourlyForecast: HourlyForecastItem[];
  weeklyForecast: DailyForecastItem[];
  highlights: WeatherHighlightItem[];
  alert: WeatherAlertItem;
}

export interface LiveWeatherData {
  location: WeatherLocation;
  rawCurrentTime: string;
  rawSunriseTime: string;
  rawSunsetTime: string;
  updatedAtLabel: string;
  currentTemperature: number;
  conditionLabel: string;
  conditionType: WeatherConditionType;
  weatherCode: number;
  isDay: boolean;
  feelsLike: number;
  highTemp: number;
  lowTemp: number;
  humidity: number;
  windSpeed: number;
  windDirectionDegrees: number;
  windDirectionCompass: string;
  precipitationMm: number;
  precipChanceToday: number;
  cloudCoverPercent: number;
  uvCurrent: number;
  uvMax: number;
  usAqi: number | null;
  pm25: number | null;
  personalizedMessage: string;
  recommendations: RecommendationItem[];
  hourlyForecast: HourlyForecastItem[];
  weeklyForecast: DailyForecastItem[];
  highlights: WeatherHighlightItem[];
  alert: WeatherAlertItem;
}

export type NavTabKey = 'home' | 'map' | 'alerts' | 'profile';

export interface BottomNavItem {
  key: NavTabKey;
  label: string;
  icon: IoniconName;
  activeIcon: IoniconName;
}
