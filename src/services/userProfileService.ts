import { doc, getDoc, setDoc, type Firestore } from 'firebase/firestore';

import type { AppLanguageCode } from '../i18n/languages';
import type {
  HomepageCustomizationPreference,
  NotificationPreferences,
  UserPreferencesPatch,
  UserProfileDocument,
} from '../types/user';
import type { HomeCardId, HomeCardPreference, UserPersonaId } from '../types/weather';
import { DEFAULT_HOME_CARDS } from '../utils/personalization';
import { getFirebaseServices } from './firebaseConfig';

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  severeAlerts: true,
  rainReminders: true,
  dailySummary: false,
};

export class FirestoreServiceError extends Error {
  readonly code: string;
  readonly translationKey: string;

  constructor(code: string, message: string, translationKey: string) {
    super(message);
    this.name = 'FirestoreServiceError';
    this.code = code;
    this.translationKey = translationKey;
  }
}

export function cardsToCustomizationPreference(
  cards: HomeCardPreference[],
): HomepageCustomizationPreference {
  return {
    cardOrder: cards.map((card) => card.id),
    hiddenCards: cards.filter((card) => !card.visible).map((card) => card.id),
  };
}

export function customizationPreferenceToCards(
  pref: HomepageCustomizationPreference | undefined,
): HomeCardPreference[] {
  if (!pref || !Array.isArray(pref.cardOrder)) {
    return DEFAULT_HOME_CARDS;
  }

  const byId = new Map(DEFAULT_HOME_CARDS.map((card) => [card.id, card]));
  const hiddenSet = new Set<HomeCardId>(
    Array.isArray(pref.hiddenCards) ? pref.hiddenCards : [],
  );
  const seen = new Set<HomeCardId>();
  const result: HomeCardPreference[] = [];

  for (const id of pref.cardOrder) {
    const base = byId.get(id);
    if (base && !seen.has(id)) {
      result.push({ ...base, visible: !hiddenSet.has(id) });
      seen.add(id);
    }
  }

  for (const card of DEFAULT_HOME_CARDS) {
    if (!seen.has(card.id)) {
      result.push({ ...card, visible: !hiddenSet.has(card.id) });
    }
  }

  if (!result.some((card) => card.visible)) {
    result[0] = { ...result[0], visible: true };
  }

  return result;
}

export function buildDefaultUserProfile(params: {
  uid: string;
  displayName: string;
  email: string;
  selectedLanguage?: AppLanguageCode;
  selectedPersona?: UserPersonaId;
  cards?: HomeCardPreference[];
}): UserProfileDocument {
  const now = new Date().toISOString();
  return {
    uid: params.uid,
    displayName: params.displayName.trim() || 'MAUSAM User',
    email: params.email.trim(),
    selectedLanguage: params.selectedLanguage ?? 'en',
    selectedPersona: params.selectedPersona ?? 'commuter',
    favoriteLocations: [],
    notificationPreferences: { ...DEFAULT_NOTIFICATION_PREFERENCES },
    homepageCustomization: cardsToCustomizationPreference(params.cards ?? DEFAULT_HOME_CARDS),
    temperatureUnit: 'celsius',
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Prevents cross-user document access at the client service boundary.
 */
export function assertUserIsolation(authenticatedUid: string | null | undefined, targetUid: string): void {
  if (!authenticatedUid || authenticatedUid !== targetUid) {
    throw new FirestoreServiceError(
      'permission-denied',
      'Unauthorized profile access.',
      'authErrors.unauthorizedProfileAccess',
    );
  }
}

/**
 * Strips any accidental sensitive keys before writing to Firestore.
 */
export function sanitizeProfilePayload<T extends Record<string, unknown>>(
  payload: T,
): Omit<T, 'password' | 'passwordHash'> {
  const copy = { ...payload };
  delete (copy as Record<string, unknown>).password;
  delete (copy as Record<string, unknown>).passwordHash;
  return copy;
}

export interface FirestoreOps {
  getUserDoc: (uid: string) => Promise<UserProfileDocument | null>;
  setUserDoc: (uid: string, data: Record<string, unknown>) => Promise<void>;
}

function createSdkFirestoreOps(db: Firestore): FirestoreOps {
  return {
    getUserDoc: async (uid: string) => {
      const ref = doc(db, 'users', uid);
      const snap = await getDoc(ref);
      return snap.exists() ? (snap.data() as UserProfileDocument) : null;
    },
    setUserDoc: async (uid: string, data: Record<string, unknown>) => {
      const ref = doc(db, 'users', uid);
      await setDoc(ref, data, { merge: true });
    },
  };
}

function resolveFirestoreOps(customOps?: FirestoreOps): FirestoreOps {
  if (customOps) {
    return customOps;
  }

  const services = getFirebaseServices();
  if (!services) {
    throw new FirestoreServiceError(
      'not-configured',
      'Firebase is not configured.',
      'authErrors.notConfigured',
    );
  }
  return createSdkFirestoreOps(services.db);
}

function mapFirestoreError(error: unknown): FirestoreServiceError {
  if (error instanceof FirestoreServiceError) {
    return error;
  }
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : 'unknown';

  if (code.includes('permission-denied')) {
    return new FirestoreServiceError(
      code,
      'Permission denied accessing user profile.',
      'authErrors.unauthorizedProfileAccess',
    );
  }
  if (code.includes('unavailable') || code.includes('network')) {
    return new FirestoreServiceError(
      code,
      'Network unavailable while syncing preferences.',
      'authErrors.network',
    );
  }
  return new FirestoreServiceError(
    code,
    'Unable to sync user preferences right now.',
    'authErrors.syncFailed',
  );
}

export async function fetchUserProfile(
  authenticatedUid: string,
  targetUid: string,
  customOps?: FirestoreOps,
): Promise<UserProfileDocument | null> {
  assertUserIsolation(authenticatedUid, targetUid);
  const ops = resolveFirestoreOps(customOps);

  try {
    return await ops.getUserDoc(targetUid);
  } catch (error) {
    throw mapFirestoreError(error);
  }
}

export async function saveUserProfile(
  authenticatedUid: string,
  profile: UserProfileDocument,
  customOps?: FirestoreOps,
): Promise<void> {
  assertUserIsolation(authenticatedUid, profile.uid);
  const ops = resolveFirestoreOps(customOps);
  const cleanPayload = sanitizeProfilePayload({
    ...profile,
    updatedAt: new Date().toISOString(),
  });

  try {
    await ops.setUserDoc(profile.uid, cleanPayload);
  } catch (error) {
    throw mapFirestoreError(error);
  }
}

export async function updateUserPreferences(
  authenticatedUid: string,
  targetUid: string,
  patch: UserPreferencesPatch,
  customOps?: FirestoreOps,
): Promise<void> {
  assertUserIsolation(authenticatedUid, targetUid);
  const ops = resolveFirestoreOps(customOps);
  const cleanPatch = sanitizeProfilePayload({
    ...patch,
    updatedAt: new Date().toISOString(),
  });

  try {
    await ops.setUserDoc(targetUid, cleanPatch);
  } catch (error) {
    throw mapFirestoreError(error);
  }
}
