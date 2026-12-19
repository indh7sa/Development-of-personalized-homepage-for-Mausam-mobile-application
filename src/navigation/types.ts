import { DarkTheme, type Theme } from '@react-navigation/native';

import { COLORS } from '../constants/theme';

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
};

/**
 * React Navigation theme aligned with MAUSAM's deep-navy palette.
 */
export const MAUSAM_NAVIGATION_THEME: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: COLORS.accentBlue,
    background: COLORS.backgroundPrimary,
    card: COLORS.backgroundPrimary,
    text: COLORS.textPrimary,
    border: COLORS.borderSubtle,
    notification: COLORS.accentPurple,
  },
};
