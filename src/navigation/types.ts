import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

import { getThemeTokens, type ThemeColorScheme } from '../constants/theme';

export type RootTabParamList = {
  Home: undefined;
  WeatherMap: undefined;
  Alerts: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Language: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Assistant: undefined;
  TravelPlanner: undefined;
  WeatherCalendar: undefined;
  GoldenHour: undefined;
  WeatherJournal: undefined;
  FamilyDashboard: undefined;
};

export function buildNavigationTheme(scheme: ThemeColorScheme): Theme {
  const base = scheme === 'light' ? DefaultTheme : DarkTheme;
  const { colors } = getThemeTokens(scheme);
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accentBlue,
      background: colors.backgroundPrimary,
      card: colors.backgroundPrimary,
      text: colors.textPrimary,
      border: colors.borderSubtle,
      notification: colors.accentPurple,
    },
  };
}

/**
 * React Navigation theme aligned with MAUSAM's deep-navy palette.
 */
export const MAUSAM_NAVIGATION_THEME: Theme = buildNavigationTheme('dark');
