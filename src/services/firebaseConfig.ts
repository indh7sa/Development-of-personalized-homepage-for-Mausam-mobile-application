import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import type { Auth, Persistence } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { Platform } from 'react-native';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

const REQUIRED_ENV_ENTRIES: {
  key: keyof FirebaseEnvConfig;
  envName: string;
}[] = [
  { key: 'apiKey', envName: 'EXPO_PUBLIC_FIREBASE_API_KEY' },
  { key: 'authDomain', envName: 'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN' },
  { key: 'projectId', envName: 'EXPO_PUBLIC_FIREBASE_PROJECT_ID' },
  { key: 'storageBucket', envName: 'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET' },
  { key: 'messagingSenderId', envName: 'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID' },
  { key: 'appId', envName: 'EXPO_PUBLIC_FIREBASE_APP_ID' },
];

export function readFirebaseEnvConfig(
  env: Record<string, string | undefined> = process.env,
): FirebaseEnvConfig {
  return {
    apiKey: env.EXPO_PUBLIC_FIREBASE_API_KEY?.trim() ?? '',
    authDomain: env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
    projectId: env.EXPO_PUBLIC_FIREBASE_PROJECT_ID?.trim() ?? '',
    storageBucket: env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
    messagingSenderId: env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
    appId: env.EXPO_PUBLIC_FIREBASE_APP_ID?.trim() ?? '',
  };
}

/**
 * Returns missing EXPO_PUBLIC_FIREBASE_* variable names so the UI can guide setup safely.
 */
export function getMissingFirebaseEnvKeys(
  env: Record<string, string | undefined> = process.env,
): string[] {
  const config = readFirebaseEnvConfig(env);
  return REQUIRED_ENV_ENTRIES.filter(({ key }) => !config[key]).map(({ envName }) => envName);
}

export function isFirebaseConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return getMissingFirebaseEnvKeys(env).length === 0;
}

let cachedServices: FirebaseServices | null = null;

function resolveReactNativePersistence(): Persistence | undefined {
  const authModule = FirebaseAuth as unknown as {
    getReactNativePersistence?: (storage: typeof AsyncStorage) => Persistence;
  };
  if (typeof authModule.getReactNativePersistence === 'function') {
    return authModule.getReactNativePersistence(AsyncStorage);
  }
  return undefined;
}

/**
 * Lazily initializes Firebase App, Auth (with AsyncStorage persistence on mobile), and Firestore.
 * Returns null cleanly when Firebase environment variables are not configured.
 */
export function getFirebaseServices(): FirebaseServices | null {
  if (cachedServices) {
    return cachedServices;
  }

  if (!isFirebaseConfigured()) {
    return null;
  }

  const config = readFirebaseEnvConfig();
  const alreadyInitialized = getApps().length > 0;
  const app = alreadyInitialized ? getApp() : initializeApp(config);

  let auth: Auth;
  if (alreadyInitialized) {
    auth = FirebaseAuth.getAuth(app);
  } else if (Platform.OS === 'web') {
    auth = FirebaseAuth.getAuth(app);
  } else {
    const persistence = resolveReactNativePersistence();
    auth = persistence
      ? FirebaseAuth.initializeAuth(app, { persistence })
      : FirebaseAuth.getAuth(app);
  }

  const db = getFirestore(app);
  cachedServices = { app, auth, db };
  return cachedServices;
}
