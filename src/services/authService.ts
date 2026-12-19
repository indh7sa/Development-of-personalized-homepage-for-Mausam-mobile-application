import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';

import type { AppLanguageCode } from '../i18n/languages';
import type { AuthUserSummary } from '../types/user';
import type { HomeCardPreference, UserPersonaId } from '../types/weather';
import { getFirebaseServices } from './firebaseConfig';
import {
  buildDefaultUserProfile,
  saveUserProfile,
  type FirestoreOps,
} from './userProfileService';

export class AuthServiceError extends Error {
  readonly code: string;
  readonly translationKey: string;

  constructor(code: string, message: string, translationKey: string) {
    super(message);
    this.name = 'AuthServiceError';
    this.code = code;
    this.translationKey = translationKey;
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'authErrors.emailRequired';
  if (!EMAIL_REGEX.test(trimmed)) return 'authErrors.invalidEmail';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'authErrors.passwordRequired';
  if (password.length < 6) return 'authErrors.weakPassword';
  return null;
}

export function validateDisplayName(displayName: string): string | null {
  const trimmed = displayName.trim();
  if (!trimmed) return 'authErrors.nameRequired';
  if (trimmed.length < 2) return 'authErrors.nameTooShort';
  return null;
}

export function mapFirebaseAuthError(error: unknown): AuthServiceError {
  if (error instanceof AuthServiceError) {
    return error;
  }

  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : 'auth/unknown';

  switch (code) {
    case 'auth/invalid-email':
      return new AuthServiceError(code, 'Invalid email address.', 'authErrors.invalidEmail');
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return new AuthServiceError(
        code,
        'Incorrect email or password.',
        'authErrors.invalidCredentials',
      );
    case 'auth/email-already-in-use':
      return new AuthServiceError(
        code,
        'An account with this email already exists.',
        'authErrors.emailInUse',
      );
    case 'auth/weak-password':
      return new AuthServiceError(
        code,
        'Password must be at least 6 characters.',
        'authErrors.weakPassword',
      );
    case 'auth/too-many-requests':
      return new AuthServiceError(
        code,
        'Too many attempts. Please wait a moment and try again.',
        'authErrors.tooManyRequests',
      );
    case 'auth/network-request-failed':
      return new AuthServiceError(
        code,
        'Network error. Check your internet connection and retry.',
        'authErrors.network',
      );
    default:
      return new AuthServiceError(
        code,
        'Authentication failed. Please try again.',
        'authErrors.genericAuthFailed',
      );
  }
}

export function toAuthUserSummary(user: Pick<User, 'uid' | 'email' | 'displayName'>): AuthUserSummary {
  return {
    uid: user.uid,
    email: user.email ?? '',
    displayName: user.displayName ?? '',
  };
}

export interface AuthProviderDeps {
  auth?: Auth;
  firestoreOps?: FirestoreOps;
}

function requireAuth(customAuth?: Auth): Auth {
  if (customAuth) return customAuth;
  const services = getFirebaseServices();
  if (!services) {
    throw new AuthServiceError(
      'auth/not-configured',
      'Firebase configuration is missing. Add EXPO_PUBLIC_FIREBASE_* keys to .env.',
      'authErrors.notConfigured',
    );
  }
  return services.auth;
}

export async function registerWithEmail(
  params: {
    displayName: string;
    email: string;
    password: string;
    selectedLanguage?: AppLanguageCode;
    selectedPersona?: UserPersonaId;
    cards?: HomeCardPreference[];
  },
  deps: AuthProviderDeps = {},
): Promise<AuthUserSummary> {
  const auth = requireAuth(deps.auth);

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      params.email.trim(),
      params.password,
    );
    const trimmedName = params.displayName.trim();
    await updateProfile(credential.user, { displayName: trimmedName });

    const initialProfile = buildDefaultUserProfile({
      uid: credential.user.uid,
      displayName: trimmedName,
      email: credential.user.email ?? params.email.trim(),
      selectedLanguage: params.selectedLanguage,
      selectedPersona: params.selectedPersona,
      cards: params.cards,
    });

    await saveUserProfile(credential.user.uid, initialProfile, deps.firestoreOps);

    return {
      uid: credential.user.uid,
      email: credential.user.email ?? params.email.trim(),
      displayName: trimmedName,
    };
  } catch (error) {
    throw mapFirebaseAuthError(error);
  }
}

export async function loginWithEmail(
  email: string,
  password: string,
  deps: AuthProviderDeps = {},
): Promise<AuthUserSummary> {
  const auth = requireAuth(deps.auth);

  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return toAuthUserSummary(credential.user);
  } catch (error) {
    throw mapFirebaseAuthError(error);
  }
}

export async function logoutUser(deps: AuthProviderDeps = {}): Promise<void> {
  const auth = requireAuth(deps.auth);

  try {
    await signOut(auth);
  } catch (error) {
    throw mapFirebaseAuthError(error);
  }
}

export async function sendPasswordReset(
  email: string,
  deps: AuthProviderDeps = {},
): Promise<void> {
  const auth = requireAuth(deps.auth);

  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (error) {
    throw mapFirebaseAuthError(error);
  }
}

export function subscribeToAuthState(
  onUserChanged: (user: AuthUserSummary | null) => void,
): () => void {
  const services = getFirebaseServices();
  if (!services) {
    onUserChanged(null);
    return () => {};
  }

  return onAuthStateChanged(services.auth, (firebaseUser) => {
    onUserChanged(firebaseUser ? toAuthUserSummary(firebaseUser) : null);
  });
}
