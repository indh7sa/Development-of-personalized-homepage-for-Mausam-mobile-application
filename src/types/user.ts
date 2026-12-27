import type { AppLanguageCode } from '../i18n/languages';
import type { HomeCardId, UserInterestId, UserPersonaId } from './weather';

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
  selectedInterests?: UserInterestId[];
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
    | 'selectedInterests'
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

export interface WeatherJournalEntry {
  id: string;
  uid?: string;
  dateIso: string;
  locationName: string;
  weatherSummary: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface FamilyLocationMember {
  id: string;
  uid?: string;
  memberName: string;
  locationName: string;
  region: string;
  latitude: number;
  longitude: number;
  consentConfirmed: boolean;
  updatedAt: string;
}
