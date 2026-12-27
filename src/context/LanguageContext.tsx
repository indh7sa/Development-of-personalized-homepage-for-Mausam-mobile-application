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

import i18n from '../i18n';
import { isSupportedLanguage, type AppLanguageCode } from '../i18n/languages';

export const STORAGE_KEY_LANGUAGE = 'mausam.language.v1';

interface LanguageContextValue {
  language: AppLanguageCode;
  isHydrated: boolean;
  setLanguage: (nextLanguage: AppLanguageCode) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export interface StorageLike {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
}

/**
 * Loads saved language from AsyncStorage and applies it to i18next.
 */
export async function restoreSavedLanguage(
  storage: StorageLike = AsyncStorage,
  applyLanguage: (lang: AppLanguageCode) => Promise<unknown> = (lang) =>
    i18n.changeLanguage(lang),
): Promise<AppLanguageCode> {
  try {
    const saved = await storage.getItem(STORAGE_KEY_LANGUAGE);
    if (saved && isSupportedLanguage(saved)) {
      await applyLanguage(saved);
      return saved;
    }
  } catch {
    // Fall back to default English if AsyncStorage read fails
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguageCode>(
    isSupportedLanguage(i18n.language) ? i18n.language : 'en',
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      const restored = await restoreSavedLanguage();
      if (!active) return;
      setLanguageState(restored);
      setIsHydrated(true);
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, []);

  const setLanguage = useCallback(async (nextLanguage: AppLanguageCode) => {
    setLanguageState(nextLanguage);
    await i18n.changeLanguage(nextLanguage);
    try {
      await AsyncStorage.setItem(STORAGE_KEY_LANGUAGE, nextLanguage);
    } catch {
      // Non-blocking storage failure; live UI language still updates immediately
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      isHydrated,
      setLanguage,
    }),
    [isHydrated, language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider.');
  }
  return ctx;
}
