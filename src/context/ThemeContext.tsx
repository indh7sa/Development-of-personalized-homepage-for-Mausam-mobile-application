import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

import {
  getThemeTokens,
  SHADOWS,
  type ThemeColorScheme,
  type ThemeGradients,
  type ThemeMode,
  type ThemePalette,
} from '../constants/theme';

const STORAGE_KEY_THEME_MODE = 'mausam.theme_mode.v1';

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedScheme: ThemeColorScheme;
  isDark: boolean;
  colors: ThemePalette;
  gradients: ThemeGradients;
  cardShadow: typeof SHADOWS.cardDark | typeof SHADOWS.cardLight;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isValidThemeMode(value: string): value is ThemeMode {
  return value === 'dark' || value === 'light' || value === 'system';
}

/**
 * Provides persistent Dark, Light, and System appearance tokens across MAUSAM.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY_THEME_MODE);
        if (active && stored && isValidThemeMode(stored)) {
          setThemeModeState(stored);
        }
      } catch {
        // Default cleanly to dark navy theme
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const setThemeMode = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      await AsyncStorage.setItem(STORAGE_KEY_THEME_MODE, mode);
    } catch {
      // Non-blocking preference persistence
    }
  }, []);

  const resolvedScheme: ThemeColorScheme =
    themeMode === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : themeMode;

  const value = useMemo<ThemeContextValue>(() => {
    const { colors, gradients } = getThemeTokens(resolvedScheme);
    return {
      themeMode,
      resolvedScheme,
      isDark: resolvedScheme === 'dark',
      colors,
      gradients,
      cardShadow: resolvedScheme === 'dark' ? SHADOWS.cardDark : SHADOWS.cardLight,
      setThemeMode,
    };
  }, [resolvedScheme, setThemeMode, themeMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider.');
  }
  return ctx;
}
