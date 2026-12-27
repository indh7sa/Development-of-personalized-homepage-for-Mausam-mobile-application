import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  type Firestore,
} from 'firebase/firestore';

import type { WeatherJournalEntry } from '../types/user';
import { getFirebaseServices } from './firebaseConfig';
import { assertUserIsolation, sanitizeProfilePayload } from './userProfileService';

export const STORAGE_KEY_JOURNAL = 'mausam.journal.v1';

export interface JournalOps {
  listEntries: (uid: string) => Promise<WeatherJournalEntry[]>;
  upsertEntry: (uid: string, entry: WeatherJournalEntry) => Promise<void>;
  removeEntry: (uid: string, entryId: string) => Promise<void>;
}

function createSdkJournalOps(db: Firestore): JournalOps {
  return {
    listEntries: async (uid: string) => {
      const colRef = collection(db, 'users', uid, 'journal');
      const snap = await getDocs(colRef);
      return snap.docs.map((d) => d.data() as WeatherJournalEntry);
    },
    upsertEntry: async (uid: string, entry: WeatherJournalEntry) => {
      const ref = doc(db, 'users', uid, 'journal', entry.id);
      await setDoc(ref, sanitizeProfilePayload({ ...entry, uid }), { merge: true });
    },
    removeEntry: async (uid: string, entryId: string) => {
      const ref = doc(db, 'users', uid, 'journal', entryId);
      await deleteDoc(ref);
    },
  };
}

function sortEntriesDesc(list: WeatherJournalEntry[]): WeatherJournalEntry[] {
  return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

async function readLocalJournal(): Promise<WeatherJournalEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_JOURNAL);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? sortEntriesDesc(parsed as WeatherJournalEntry[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalJournal(entries: WeatherJournalEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY_JOURNAL, JSON.stringify(sortEntriesDesc(entries)));
  } catch {
    // Non-blocking storage persistence
  }
}

export async function loadJournalEntries(
  uid?: string | null,
  customOps?: JournalOps,
): Promise<{ entries: WeatherJournalEntry[]; cloudError: boolean }> {
  const local = await readLocalJournal();
  if (!uid) {
    return { entries: local, cloudError: false };
  }

  const services = customOps ? null : getFirebaseServices();
  if (!customOps && !services) {
    return { entries: local, cloudError: false };
  }

  try {
    assertUserIsolation(uid, uid);
    const ops = customOps ?? createSdkJournalOps(services!.db);
    const remote = await ops.listEntries(uid);
    const byId = new Map<string, WeatherJournalEntry>();
    for (const item of [...local, ...remote]) {
      if (item?.id) {
        const existing = byId.get(item.id);
        if (!existing || item.updatedAt > existing.updatedAt) {
          byId.set(item.id, item);
        }
      }
    }
    const merged = sortEntriesDesc(Array.from(byId.values()));
    await writeLocalJournal(merged);
    return { entries: merged, cloudError: false };
  } catch {
    return { entries: local, cloudError: true };
  }
}

export async function saveJournalEntry(
  entry: WeatherJournalEntry,
  uid?: string | null,
  customOps?: JournalOps,
): Promise<{ entries: WeatherJournalEntry[]; cloudSynced: boolean }> {
  const current = await readLocalJournal();
  const cleanEntry: WeatherJournalEntry = {
    ...entry,
    note: entry.note.trim(),
    updatedAt: new Date().toISOString(),
  };

  const next = sortEntriesDesc([
    cleanEntry,
    ...current.filter((item) => item.id !== cleanEntry.id),
  ]);
  await writeLocalJournal(next);

  if (!uid) {
    return { entries: next, cloudSynced: false };
  }

  const services = customOps ? null : getFirebaseServices();
  if (!customOps && !services) {
    return { entries: next, cloudSynced: false };
  }

  try {
    assertUserIsolation(uid, uid);
    const ops = customOps ?? createSdkJournalOps(services!.db);
    await ops.upsertEntry(uid, { ...cleanEntry, uid });
    return { entries: next, cloudSynced: true };
  } catch {
    return { entries: next, cloudSynced: false };
  }
}

export async function deleteJournalEntry(
  entryId: string,
  uid?: string | null,
  customOps?: JournalOps,
): Promise<{ entries: WeatherJournalEntry[]; cloudSynced: boolean }> {
  const current = await readLocalJournal();
  const next = current.filter((item) => item.id !== entryId);
  await writeLocalJournal(next);

  if (!uid) {
    return { entries: next, cloudSynced: false };
  }

  const services = customOps ? null : getFirebaseServices();
  if (!customOps && !services) {
    return { entries: next, cloudSynced: false };
  }

  try {
    assertUserIsolation(uid, uid);
    const ops = customOps ?? createSdkJournalOps(services!.db);
    await ops.removeEntry(uid, entryId);
    return { entries: next, cloudSynced: true };
  } catch {
    return { entries: next, cloudSynced: false };
  }
}
