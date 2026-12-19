import type { AppLanguageCode } from '../i18n/languages';
import type { HomeCardId, UserPersonaId } from './weather';

export interface FavoriteLocationItem {
  id: string;
  name: string;
  region: string;
  latitude: number;
  longitude: number;
  addedAt: string;
}

export interface NotificationPreferences {
  severeAlerts: boolean;
  rainReminders: boolean;
  dailySummary: boolean;
}

export interface HomepageCustomizationPreference {
  cardOrder: HomeCardId[];
  hiddenCards: HomeCardId[];
}

export type TemperatureUnit = 'celsius';

export interface UserProfileDocument {
  uid: string;
  displayName: string;
  email: string;
  selectedLanguage: AppLanguageCode;
  selectedPersona: UserPersonaId;
  favoriteLocations: FavoriteLocationItem[];
  notificationPreferences: NotificationPreferences;
  homepageCustomization: HomepageCustomizationPreference;
  temperatureUnit: TemperatureUnit;
  createdAt: string;
  updatedAt: string;
}

export type UserPreferencesPatch = Partial<
  Pick<
    UserProfileDocument,
    | 'displayName'
    | 'selectedLanguage'
    | 'selectedPersona'
    | 'favoriteLocations'
    | 'notificationPreferences'
    | 'homepageCustomization'
    | 'temperatureUnit'
  >
>;

export interface AuthUserSummary {
  uid: string;
  email: string;
  displayName: string;
}
