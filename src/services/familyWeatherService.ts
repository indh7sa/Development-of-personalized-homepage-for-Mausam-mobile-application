import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  type Firestore,
} from 'firebase/firestore';

import type { FamilyLocationMember } from '../types/user';
import type { LiveWeatherData } from '../types/weather';
import { getFirebaseServices } from './firebaseConfig';
import { assertUserIsolation, sanitizeProfilePayload } from './userProfileService';
import { fetchWeatherForLocation } from './weatherApi';

export const STORAGE_KEY_FAMILY_LOCATIONS = 'mausam.family_locations.v1';

export interface FamilyLocationEntry {
  member: FamilyLocationMember;
  status: 'loading' | 'success' | 'error';
  weather: LiveWeatherData | null;
  hasRainAlert: boolean;
}

export interface FamilyOps {
  listMembers: (uid: string) => Promise<FamilyLocationMember[]>;
  upsertMember: (uid: string, member: FamilyLocationMember) => Promise<void>;
  removeMember: (uid: string, memberId: string) => Promise<void>;
}

function createSdkFamilyOps(db: Firestore): FamilyOps {
  return {
    listMembers: async (uid: string) => {
      const colRef = collection(db, 'users', uid, 'familyLocations');
      const snap = await getDocs(colRef);
      return snap.docs.map((d) => d.data() as FamilyLocationMember);
    },
    upsertMember: async (uid: string, member: FamilyLocationMember) => {
      const ref = doc(db, 'users', uid, 'familyLocations', member.id);
      await setDoc(ref, sanitizeProfilePayload({ ...member, uid }), { merge: true });
    },
    removeMember: async (uid: string, memberId: string) => {
      const ref = doc(db, 'users', uid, 'familyLocations', memberId);
      await deleteDoc(ref);
    },
  };
}

async function readLocalFamily(): Promise<FamilyLocationMember[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_FAMILY_LOCATIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as FamilyLocationMember[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalFamily(list: FamilyLocationMember[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY_FAMILY_LOCATIONS, JSON.stringify(list.slice(0, 15)));
  } catch {
    // Non-blocking
  }
}

export async function loadFamilyMembers(
  uid?: string | null,
  customOps?: FamilyOps,
): Promise<{ members: FamilyLocationMember[]; cloudError: boolean }> {
  const local = await readLocalFamily();
  if (!uid) {
    return { members: local, cloudError: false };
  }

  const services = customOps ? null : getFirebaseServices();
  if (!customOps && !services) {
    return { members: local, cloudError: false };
  }

  try {
    assertUserIsolation(uid, uid);
    const ops = customOps ?? createSdkFamilyOps(services!.db);
    const remote = await ops.listMembers(uid);
    const byId = new Map<string, FamilyLocationMember>();
    for (const item of [...local, ...remote]) {
      if (item?.id && item.consentConfirmed) {
        const existing = byId.get(item.id);
        if (!existing || item.updatedAt > existing.updatedAt) {
          byId.set(item.id, item);
        }
      }
    }
    const merged = Array.from(byId.values()).slice(0, 15);
    await writeLocalFamily(merged);
    return { members: merged, cloudError: false };
  } catch {
    return { members: local, cloudError: true };
  }
}

export async function saveFamilyMember(
  member: FamilyLocationMember,
  uid?: string | null,
  customOps?: FamilyOps,
): Promise<{ members: FamilyLocationMember[]; cloudSynced: boolean }> {
  if (!member.consentConfirmed) {
    throw new Error('Explicit consent confirmation is required to save a family location.');
  }

  const current = await readLocalFamily();
  const cleanMember: FamilyLocationMember = {
    ...member,
    memberName: member.memberName.trim(),
    updatedAt: new Date().toISOString(),
  };
  const next = [
    cleanMember,
    ...current.filter((item) => item.id !== cleanMember.id),
  ].slice(0, 15);
  await writeLocalFamily(next);

  if (!uid) {
    return { members: next, cloudSynced: false };
  }

  const services = customOps ? null : getFirebaseServices();
  if (!customOps && !services) {
    return { members: next, cloudSynced: false };
  }

  try {
    assertUserIsolation(uid, uid);
    const ops = customOps ?? createSdkFamilyOps(services!.db);
    await ops.upsertMember(uid, { ...cleanMember, uid });
    return { members: next, cloudSynced: true };
  } catch {
    return { members: next, cloudSynced: false };
  }
}

export async function deleteFamilyMember(
  memberId: string,
  uid?: string | null,
  customOps?: FamilyOps,
): Promise<{ members: FamilyLocationMember[]; cloudSynced: boolean }> {
  const current = await readLocalFamily();
  const next = current.filter((item) => item.id !== memberId);
  await writeLocalFamily(next);

  if (!uid) {
    return { members: next, cloudSynced: false };
  }

  const services = customOps ? null : getFirebaseServices();
  if (!customOps && !services) {
    return { members: next, cloudSynced: false };
  }

  try {
    assertUserIsolation(uid, uid);
    const ops = customOps ?? createSdkFamilyOps(services!.db);
    await ops.removeMember(uid, memberId);
    return { members: next, cloudSynced: true };
  } catch {
    return { members: next, cloudSynced: false };
  }
}

export function hasFamilyRainAlert(weather: LiveWeatherData | null): boolean {
  if (!weather) return false;
  return (
    weather.precipChanceToday >= 50 ||
    weather.precipitationMm >= 0.5 ||
    weather.weatherCode >= 61
  );
}

export async function fetchFamilyWeatherEntries(
  members: FamilyLocationMember[],
): Promise<FamilyLocationEntry[]> {
  const settled = await Promise.allSettled(
    members.map((member) =>
      fetchWeatherForLocation({
        latitude: member.latitude,
        longitude: member.longitude,
        name: member.locationName,
        region: member.region,
        source: 'search',
      }),
    ),
  );

  return members.map((member, index) => {
    const res = settled[index];
    if (res && res.status === 'fulfilled') {
      return {
        member,
        status: 'success',
        weather: res.value,
        hasRainAlert: hasFamilyRainAlert(res.value),
      };
    }
    return {
      member,
      status: 'error',
      weather: null,
      hasRainAlert: false,
    };
  });
}
