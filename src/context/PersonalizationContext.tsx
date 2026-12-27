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

import type { HomeCardId, HomeCardPreference, UserInterestId, UserPersonaId } from '../types/weather';
import { DEFAULT_HOME_CARDS, USER_INTERESTS, USER_PERSONAS } from '../utils/personalization';

const STORAGE_KEY_PERSONA = 'mausam.persona.v1';
const STORAGE_KEY_CARDS = 'mausam.home_cards.v1';
const STORAGE_KEY_INTERESTS = 'mausam.interests.v1';

interface PersonalizationContextValue {
  persona: UserPersonaId;
  setPersona: (nextPersona: UserPersonaId) => void;
  interests: UserInterestId[];
  toggleInterest: (interestId: UserInterestId) => void;
  cards: HomeCardPreference[];
  moveCard: (cardId: HomeCardId, direction: 'up' | 'down') => void;
  toggleCardVisibility: (cardId: HomeCardId) => void;
  resetCardLayout: () => void;
  applyRemotePreferences: (remote: {
    persona?: UserPersonaId;
    interests?: UserInterestId[];
    cards?: HomeCardPreference[];
  }) => void;
}

const PersonalizationContext = createContext<PersonalizationContextValue | null>(null);

function isValidPersona(value: string): value is UserPersonaId {
  return USER_PERSONAS.some((item) => item.id === value);
}

function sanitizeInterests(raw: unknown): UserInterestId[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set(USER_INTERESTS.map((i) => i.id));
  const seen = new Set<UserInterestId>();
  const out: UserInterestId[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && valid.has(item as UserInterestId) && !seen.has(item as UserInterestId)) {
      seen.add(item as UserInterestId);
      out.push(item as UserInterestId);
    }
  }
  return out;
}

/**
 * Reconciles saved card order/visibility with DEFAULT_HOME_CARDS so newly added cards never vanish.
 */
export function mergeSavedCards(saved: unknown): HomeCardPreference[] {
  if (!Array.isArray(saved)) {
    return DEFAULT_HOME_CARDS;
  }

  const validIds = new Set(DEFAULT_HOME_CARDS.map((card) => card.id));
  const byId = new Map(DEFAULT_HOME_CARDS.map((card) => [card.id, card]));
  const seen = new Set<HomeCardId>();
  const merged: HomeCardPreference[] = [];

  for (const item of saved) {
    if (
      item &&
      typeof item === 'object' &&
      'id' in item &&
      typeof item.id === 'string' &&
      validIds.has(item.id as HomeCardId) &&
      !seen.has(item.id as HomeCardId)
    ) {
      const id = item.id as HomeCardId;
      const base = byId.get(id)!;
      const visible =
        'visible' in item && typeof item.visible === 'boolean' ? item.visible : base.visible;
      merged.push({ ...base, visible });
      seen.add(id);
    }
  }

  for (const card of DEFAULT_HOME_CARDS) {
    if (!seen.has(card.id)) {
      merged.push(card);
    }
  }

  if (!merged.some((card) => card.visible)) {
    merged[0] = { ...merged[0], visible: true };
  }

  return merged;
}

export function reorderCardsList(
  list: HomeCardPreference[],
  cardId: HomeCardId,
  direction: 'up' | 'down',
): HomeCardPreference[] {
  const index = list.findIndex((card) => card.id === cardId);
  if (index < 0) return list;

  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= list.length) {
    return list;
  }

  const next = [...list];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return next;
}

export function toggleCardInList(
  list: HomeCardPreference[],
  cardId: HomeCardId,
): HomeCardPreference[] {
  const target = list.find((card) => card.id === cardId);
  if (!target) return list;

  const visibleCount = list.filter((card) => card.visible).length;
  // Keep at least one section visible on the homepage
  if (target.visible && visibleCount <= 1) {
    return list;
  }

  return list.map((card) => (card.id === cardId ? { ...card, visible: !card.visible } : card));
}

export function PersonalizationProvider({ children }: { children: ReactNode }) {
  const [persona, setPersonaState] = useState<UserPersonaId>('commuter');
  const [interests, setInterestsState] = useState<UserInterestId[]>(['outdoorSports']);
  const [cards, setCards] = useState<HomeCardPreference[]>(DEFAULT_HOME_CARDS);

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      try {
        const [savedPersona, savedCardsRaw, savedInterestsRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY_PERSONA),
          AsyncStorage.getItem(STORAGE_KEY_CARDS),
          AsyncStorage.getItem(STORAGE_KEY_INTERESTS),
        ]);

        if (!active) return;

        if (savedPersona && isValidPersona(savedPersona)) {
          setPersonaState(savedPersona);
        }

        if (savedCardsRaw) {
          const parsed = JSON.parse(savedCardsRaw) as unknown;
          setCards(mergeSavedCards(parsed));
        }

        if (savedInterestsRaw) {
          const parsedInterests = JSON.parse(savedInterestsRaw) as unknown;
          setInterestsState(sanitizeInterests(parsedInterests));
        }
      } catch {
        // Ignore storage read issues and fall back to defaults cleanly
      }
    };

    void hydrate();

    return () => {
      active = false;
    };
  }, []);

  const persistCards = useCallback((nextCards: HomeCardPreference[]) => {
    const compact = nextCards.map(({ id, visible }) => ({ id, visible }));
    void AsyncStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(compact)).catch(() => {});
  }, []);

  const setPersona = useCallback((nextPersona: UserPersonaId) => {
    setPersonaState(nextPersona);
    void AsyncStorage.setItem(STORAGE_KEY_PERSONA, nextPersona).catch(() => {});
  }, []);

  const toggleInterest = useCallback((interestId: UserInterestId) => {
    setInterestsState((prev) => {
      const exists = prev.includes(interestId);
      const next = exists ? prev.filter((item) => item !== interestId) : [...prev, interestId];
      void AsyncStorage.setItem(STORAGE_KEY_INTERESTS, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const moveCard = useCallback(
    (cardId: HomeCardId, direction: 'up' | 'down') => {
      setCards((prev) => {
        const next = reorderCardsList(prev, cardId, direction);
        persistCards(next);
        return next;
      });
    },
    [persistCards],
  );

  const toggleCardVisibility = useCallback(
    (cardId: HomeCardId) => {
      setCards((prev) => {
        const next = toggleCardInList(prev, cardId);
        persistCards(next);
        return next;
      });
    },
    [persistCards],
  );

  const resetCardLayout = useCallback(() => {
    setCards(DEFAULT_HOME_CARDS);
    persistCards(DEFAULT_HOME_CARDS);
  }, [persistCards]);

  const applyRemotePreferences = useCallback(
    (remote: {
      persona?: UserPersonaId;
      interests?: UserInterestId[];
      cards?: HomeCardPreference[];
    }) => {
      if (remote.persona && isValidPersona(remote.persona)) {
        setPersonaState(remote.persona);
        void AsyncStorage.setItem(STORAGE_KEY_PERSONA, remote.persona).catch(() => {});
      }
      if (Array.isArray(remote.interests)) {
        const nextInterests = sanitizeInterests(remote.interests);
        setInterestsState(nextInterests);
        void AsyncStorage.setItem(STORAGE_KEY_INTERESTS, JSON.stringify(nextInterests)).catch(
          () => {},
        );
      }
      if (remote.cards && remote.cards.length > 0) {
        const merged = mergeSavedCards(remote.cards);
        setCards(merged);
        persistCards(merged);
      }
    },
    [persistCards],
  );

  const value = useMemo<PersonalizationContextValue>(
    () => ({
      persona,
      setPersona,
      interests,
      toggleInterest,
      cards,
      moveCard,
      toggleCardVisibility,
      resetCardLayout,
      applyRemotePreferences,
    }),
    [
      applyRemotePreferences,
      cards,
      interests,
      moveCard,
      persona,
      resetCardLayout,
      setPersona,
      toggleCardVisibility,
      toggleInterest,
    ],
  );

  return (
    <PersonalizationContext.Provider value={value}>{children}</PersonalizationContext.Provider>
  );
}

export function usePersonalization(): PersonalizationContextValue {
  const ctx = useContext(PersonalizationContext);
  if (!ctx) {
    throw new Error('usePersonalization must be used inside PersonalizationProvider.');
  }
  return ctx;
}
