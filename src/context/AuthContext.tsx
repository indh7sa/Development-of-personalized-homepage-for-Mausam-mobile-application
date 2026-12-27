import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  loginWithEmail,
  logoutUser,
  registerWithEmail,
  sendPasswordReset,
  subscribeToAuthState,
} from '../services/authService';
import {
  getMissingFirebaseEnvKeys,
  isFirebaseConfigured,
} from '../services/firebaseConfig';
import {
  buildDefaultUserProfile,
  cardsToCustomizationPreference,
  customizationPreferenceToCards,
  DEFAULT_NOTIFICATION_PREFERENCES,
  fetchUserProfile,
  FirestoreServiceError,
  saveUserProfile,
  updateUserPreferences,
} from '../services/userProfileService';
import type {
  AuthUserSummary,
  FavoriteLocationItem,
  NotificationPreferences,
  UserPreferencesPatch,
  UserProfileDocument,
} from '../types/user';
import type { WeatherLocation } from '../types/weather';
import { useLanguage } from './LanguageContext';
import { usePersonalization } from './PersonalizationContext';

const STORAGE_KEY_GUEST_FAVORITES = 'mausam.guest_favorites.v1';
const STORAGE_KEY_GUEST_NOTIFICATIONS = 'mausam.guest_notifications.v1';

interface AuthContextValue {
  user: AuthUserSummary | null;
  profile: UserProfileDocument | null;
  isAuthReady: boolean;
  isConfigured: boolean;
  missingConfigKeys: string[];
  syncErrorKey: string | null;
  favoriteLocations: FavoriteLocationItem[];
  notificationPreferences: NotificationPreferences;
  login: (email: string, password: string) => Promise<void>;
  register: (params: {
    displayName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  toggleFavoriteLocation: (location: WeatherLocation) => Promise<void>;
  removeFavoriteLocation: (locationId: string) => Promise<void>;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => Promise<void>;
  clearSyncError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function buildFavoriteLocationId(latitude: number, longitude: number): string {
  return `${latitude.toFixed(3)}_${longitude.toFixed(3)}`;
}

export function mergeFavoriteLists(
  primary: FavoriteLocationItem[],
  secondary: FavoriteLocationItem[],
): FavoriteLocationItem[] {
  const seen = new Set<string>();
  const merged: FavoriteLocationItem[] = [];

  for (const item of [...primary, ...secondary]) {
    if (item && item.id && !seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }

  return merged.slice(0, 20);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const { persona, interests, cards, applyRemotePreferences } = usePersonalization();

  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [profile, setProfile] = useState<UserProfileDocument | null>(null);
  const [guestFavorites, setGuestFavorites] = useState<FavoriteLocationItem[]>([]);
  const [guestNotifPrefs, setGuestNotifPrefs] = useState<NotificationPreferences>(
    DEFAULT_NOTIFICATION_PREFERENCES,
  );
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [syncErrorKey, setSyncErrorKey] = useState<string | null>(null);

  const configured = useMemo(() => isFirebaseConfigured(), []);
  const missingConfigKeys = useMemo(() => getMissingFirebaseEnvKeys(), []);

  const hydratedUidRef = useRef<string | null>(null);
  const latestLocalRef = useRef({
    language,
    persona,
    interests,
    cards,
    guestFavorites,
    guestNotifPrefs,
  });

  useEffect(() => {
    latestLocalRef.current = {
      language,
      persona,
      interests,
      cards,
      guestFavorites,
      guestNotifPrefs,
    };
  }, [cards, guestFavorites, guestNotifPrefs, interests, language, persona]);

  // Hydrate guest saved locations and notification prefs from AsyncStorage
  useEffect(() => {
    let active = true;

    const hydrateLocal = async () => {
      try {
        const [favRaw, notifRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_GUEST_FAVORITES),
          AsyncStorage.getItem(STORAGE_KEY_GUEST_NOTIFICATIONS),
        ]);
        if (!active) return;

        if (favRaw) {
          const parsedFav = JSON.parse(favRaw) as unknown;
          if (Array.isArray(parsedFav)) {
            setGuestFavorites(parsedFav as FavoriteLocationItem[]);
          }
        }
        if (notifRaw) {
          const parsedNotif = JSON.parse(notifRaw) as unknown;
          if (parsedNotif && typeof parsedNotif === 'object') {
            setGuestNotifPrefs({
              ...DEFAULT_NOTIFICATION_PREFERENCES,
              ...(parsedNotif as Partial<NotificationPreferences>),
            });
          }
        }
      } catch {
        // Non-blocking storage read failure
      }
    };

    void hydrateLocal();

    return () => {
      active = false;
    };
  }, []);

  const loadOrCreateProfile = useCallback(
    async (authUser: AuthUserSummary) => {
      try {
        const existing = await fetchUserProfile(authUser.uid, authUser.uid);
        const currentLocal = latestLocalRef.current;

        if (existing) {
          const mergedFavorites = mergeFavoriteLists(
            existing.favoriteLocations ?? [],
            currentLocal.guestFavorites,
          );
          const nextProfile: UserProfileDocument = {
            ...existing,
            favoriteLocations: mergedFavorites,
          };

          hydratedUidRef.current = authUser.uid;
          setProfile(nextProfile);
          setSyncErrorKey(null);
          await setLanguage(existing.selectedLanguage);
          applyRemotePreferences({
            persona: existing.selectedPersona,
            interests: existing.selectedInterests,
            cards: customizationPreferenceToCards(existing.homepageCustomization),
          });

          if (mergedFavorites.length !== (existing.favoriteLocations ?? []).length) {
            await updateUserPreferences(authUser.uid, authUser.uid, {
              favoriteLocations: mergedFavorites,
            });
          }
          return;
        }

        const freshProfile = buildDefaultUserProfile({
          uid: authUser.uid,
          displayName: authUser.displayName || 'MAUSAM User',
          email: authUser.email,
          selectedLanguage: currentLocal.language,
          selectedPersona: currentLocal.persona,
          cards: currentLocal.cards,
        });
        freshProfile.favoriteLocations = currentLocal.guestFavorites;
        freshProfile.notificationPreferences = currentLocal.guestNotifPrefs;

        await saveUserProfile(authUser.uid, freshProfile);
        hydratedUidRef.current = authUser.uid;
        setProfile(freshProfile);
        setSyncErrorKey(null);
      } catch (error) {
        setSyncErrorKey(
          error instanceof FirestoreServiceError
            ? error.translationKey
            : 'authErrors.syncFailed',
        );
      }
    },
    [applyRemotePreferences, setLanguage],
  );

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((nextUser) => {
      setUser(nextUser);
      setIsAuthReady(true);

      if (!nextUser) {
        hydratedUidRef.current = null;
        setProfile(null);
        setSyncErrorKey(null);
        return;
      }

      void loadOrCreateProfile(nextUser);
    });

    return unsubscribe;
  }, [loadOrCreateProfile]);

  const syncPatch = useCallback(
    async (patch: UserPreferencesPatch) => {
      if (!user) return;
      try {
        await updateUserPreferences(user.uid, user.uid, patch);
        setSyncErrorKey(null);
      } catch (error) {
        setSyncErrorKey(
          error instanceof FirestoreServiceError
            ? error.translationKey
            : 'authErrors.syncFailed',
        );
      }
    },
    [user],
  );

  useEffect(() => {
    if (!user || hydratedUidRef.current !== user.uid) {
      return;
    }

    const nextCustomization = cardsToCustomizationPreference(cards);
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            selectedLanguage: language,
            selectedPersona: persona,
            selectedInterests: interests,
            homepageCustomization: nextCustomization,
            updatedAt: new Date().toISOString(),
          }
        : prev,
    );

    void syncPatch({
      selectedLanguage: language,
      selectedPersona: persona,
      selectedInterests: interests,
      homepageCustomization: nextCustomization,
    });
  }, [cards, interests, language, persona, syncPatch, user]);

  const login = useCallback(async (email: string, password: string) => {
    await loginWithEmail(email, password);
  }, []);

  const register = useCallback(
    async (params: { displayName: string; email: string; password: string }) => {
      const currentLocal = latestLocalRef.current;
      await registerWithEmail({
        ...params,
        selectedLanguage: currentLocal.language,
        selectedPersona: currentLocal.persona,
        cards: currentLocal.cards,
      });
    },
    [],
  );

  const logout = useCallback(async () => {
    await logoutUser();
    hydratedUidRef.current = null;
    setProfile(null);
    setSyncErrorKey(null);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordReset(email);
  }, []);

  const persistGuestFavorites = useCallback((list: FavoriteLocationItem[]) => {
    setGuestFavorites(list);
    void AsyncStorage.setItem(STORAGE_KEY_GUEST_FAVORITES, JSON.stringify(list)).catch(
      () => {},
    );
  }, []);

  const toggleFavoriteLocation = useCallback(
    async (location: WeatherLocation) => {
      const locId = buildFavoriteLocationId(location.latitude, location.longitude);
      const existingList = user ? (profile?.favoriteLocations ?? []) : guestFavorites;
      const exists = existingList.some((item) => item.id === locId);

      const nextList: FavoriteLocationItem[] = exists
        ? existingList.filter((item) => item.id !== locId)
        : [
            {
              id: locId,
              name: location.name,
              region: location.region,
              latitude: location.latitude,
              longitude: location.longitude,
              addedAt: new Date().toISOString(),
            },
            ...existingList,
          ].slice(0, 20);

      persistGuestFavorites(nextList);

      if (user) {
        setProfile((prev) =>
          prev ? { ...prev, favoriteLocations: nextList } : prev,
        );
        await syncPatch({ favoriteLocations: nextList });
      }
    },
    [guestFavorites, persistGuestFavorites, profile?.favoriteLocations, syncPatch, user],
  );

  const removeFavoriteLocation = useCallback(
    async (locationId: string) => {
      const existingList = user ? (profile?.favoriteLocations ?? []) : guestFavorites;
      const nextList = existingList.filter((item) => item.id !== locationId);

      persistGuestFavorites(nextList);

      if (user) {
        setProfile((prev) =>
          prev ? { ...prev, favoriteLocations: nextList } : prev,
        );
        await syncPatch({ favoriteLocations: nextList });
      }
    },
    [guestFavorites, persistGuestFavorites, profile?.favoriteLocations, syncPatch, user],
  );

  const updateNotificationPrefs = useCallback(
    async (patch: Partial<NotificationPreferences>) => {
      const basePrefs = user
        ? (profile?.notificationPreferences ?? DEFAULT_NOTIFICATION_PREFERENCES)
        : guestNotifPrefs;
      const nextPrefs: NotificationPreferences = {
        ...basePrefs,
        ...patch,
      };

      setGuestNotifPrefs(nextPrefs);
      void AsyncStorage.setItem(
        STORAGE_KEY_GUEST_NOTIFICATIONS,
        JSON.stringify(nextPrefs),
      ).catch(() => {});

      if (user) {
        setProfile((prev) =>
          prev ? { ...prev, notificationPreferences: nextPrefs } : prev,
        );
        await syncPatch({ notificationPreferences: nextPrefs });
      }
    },
    [guestNotifPrefs, profile?.notificationPreferences, syncPatch, user],
  );

  const clearSyncError = useCallback(() => {
    setSyncErrorKey(null);
  }, []);

  const favoriteLocations = user
    ? (profile?.favoriteLocations ?? guestFavorites)
    : guestFavorites;

  const notificationPreferences = user
    ? (profile?.notificationPreferences ?? guestNotifPrefs)
    : guestNotifPrefs;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isAuthReady,
      isConfigured: configured,
      missingConfigKeys,
      syncErrorKey,
      favoriteLocations,
      notificationPreferences,
      login,
      register,
      logout,
      resetPassword,
      toggleFavoriteLocation,
      removeFavoriteLocation,
      updateNotificationPrefs,
      clearSyncError,
    }),
    [
      clearSyncError,
      configured,
      favoriteLocations,
      isAuthReady,
      login,
      logout,
      missingConfigKeys,
      notificationPreferences,
      profile,
      register,
      removeFavoriteLocation,
      resetPassword,
      syncErrorKey,
      toggleFavoriteLocation,
      updateNotificationPrefs,
      user,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
