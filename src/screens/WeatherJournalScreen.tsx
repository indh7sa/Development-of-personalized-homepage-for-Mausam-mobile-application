import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useWeatherData } from '../hooks/useWeatherData';
import {
  deleteJournalEntry,
  loadJournalEntries,
  saveJournalEntry,
} from '../services/journalService';
import type { WeatherJournalEntry } from '../types/user';
import { formatLocalizedDailyDate, formatLocalizedNumber } from '../utils/localeFormatting';
import { interpretWeatherCode } from '../utils/weatherCodes';

/**
 * Personal Weather Journal allowing users to save, edit, and delete weather memories
 * synced securely to Firebase Firestore (or local storage in guest mode).
 */
export function WeatherJournalScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors, gradients } = useTheme();
  const { user } = useAuth();
  const { weather } = useWeatherData();

  const [entries, setEntries] = useState<WeatherJournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void (async () => {
        setIsLoading(true);
        const res = await loadJournalEntries(user?.uid);
        if (!active) return;
        setEntries(res.entries);
        setIsLoading(false);
      })();
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [user?.uid]);

  const handleSaveNote = async () => {
    const trimmed = noteText.trim();
    if (!trimmed || isSaving) return;

    setIsSaving(true);
    try {
      const existing = editingId ? entries.find((item) => item.id === editingId) : undefined;
      const nowIso = new Date().toISOString();
      const dateIso = existing?.dateIso ?? weather?.rawCurrentTime ?? nowIso;
      const locationName =
        existing?.locationName ?? weather?.location.name ?? t('common.currentLocation');
      const weatherSummary =
        existing?.weatherSummary ??
        (weather
          ? `${formatLocalizedNumber(weather.currentTemperature, language)}°C · ${
              interpretWeatherCode(weather.weatherCode, weather.isDay, t).label
            }`
          : t('journalScreen.noWeatherSnapshot'));

      const entry: WeatherJournalEntry = {
        id: existing?.id ?? `jr-${Date.now()}`,
        uid: user?.uid,
        dateIso,
        locationName,
        weatherSummary,
        note: trimmed,
        createdAt: existing?.createdAt ?? nowIso,
        updatedAt: nowIso,
      };

      const res = await saveJournalEntry(entry, user?.uid);
      setEntries(res.entries);
      setNoteText('');
      setEditingId(null);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (entryId: string) => {
    const res = await deleteJournalEntry(entryId, user?.uid);
    setEntries(res.entries);
    if (editingId === entryId) {
      setEditingId(null);
      setNoteText('');
    }
  };

  const handleStartEdit = (entry: WeatherJournalEntry) => {
    setEditingId(entry.id);
    setNoteText(entry.note);
  };

  return (
    <ScreenContainer edges={['top', 'right', 'bottom', 'left']} style={styles.root}>
      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            { backgroundColor: colors.backgroundSecondary, borderColor: colors.borderGlass },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('languageScreen.backA11y')}
        >
          <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.headerTextGroup}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            {t('journalScreen.title')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {user ? t('journalScreen.cloudSyncedNote') : t('journalScreen.guestLocalNote')}
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.contentInner}>
            <GlassCard accent="blue" style={styles.composerCard} padding={SPACING.md}>
              <Text style={[styles.composerTitle, { color: colors.textPrimary }]}>
                {editingId ? t('journalScreen.editHeading') : t('journalScreen.newHeading')}
              </Text>
              <TextInput
                value={noteText}
                onChangeText={setNoteText}
                placeholder={t('journalScreen.placeholder')}
                placeholderTextColor={colors.textMuted}
                multiline
                maxLength={1000}
                style={[
                  styles.noteInput,
                  {
                    backgroundColor: colors.backgroundPrimary,
                    borderColor: colors.borderGlass,
                    color: colors.textPrimary,
                  },
                ]}
              />
              <View style={styles.composerActions}>
                {editingId ? (
                  <Pressable
                    onPress={() => {
                      setEditingId(null);
                      setNoteText('');
                    }}
                    style={[
                      styles.cancelBtn,
                      {
                        backgroundColor: colors.backgroundPrimary,
                        borderColor: colors.borderGlass,
                      },
                    ]}
                  >
                    <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                      {t('journalScreen.cancelEdit')}
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={() => void handleSaveNote()}
                  disabled={!noteText.trim() || isSaving}
                  style={({ pressed }) => [
                    styles.saveWrap,
                    (!noteText.trim() || isSaving) && styles.disabledBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <LinearGradient
                    colors={gradients.accentPill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.saveBtn}
                  >
                    {isSaving ? (
                      <ActivityIndicator size="small" color={colors.textOnAccent} />
                    ) : (
                      <Text style={[styles.saveText, { color: colors.textOnAccent }]}>
                        {editingId ? t('journalScreen.updateButton') : t('journalScreen.saveButton')}
                      </Text>
                    )}
                  </LinearGradient>
                </Pressable>
              </View>
            </GlassCard>

            {isLoading ? (
              <View style={styles.centerState}>
                <ActivityIndicator size="small" color={colors.accentGold} />
              </View>
            ) : entries.length === 0 ? (
              <GlassCard style={styles.emptyCard} padding={SPACING.lg}>
                <Ionicons name="journal-outline" size={26} color={colors.accentGold} />
                <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                  {t('journalScreen.emptyTitle')}
                </Text>
                <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                  {t('journalScreen.emptyBody')}
                </Text>
              </GlassCard>
            ) : (
              entries.map((entry) => {
                const datePart = entry.dateIso.split('T')[0] || entry.dateIso;
                const formatted = formatLocalizedDailyDate(
                  datePart,
                  1,
                  language,
                  t('weekly.today'),
                );
                return (
                  <GlassCard key={entry.id} style={styles.entryCard} padding={SPACING.md}>
                    <View style={styles.entryHeader}>
                      <View style={styles.entryMeta}>
                        <Text style={[styles.entryLocation, { color: colors.accentGold }]}>
                          {entry.locationName} · {formatted.dateLabel || datePart}
                        </Text>
                        <Text style={[styles.entryWeather, { color: colors.textMuted }]}>
                          {entry.weatherSummary}
                        </Text>
                      </View>
                      <View style={styles.entryActions}>
                        <Pressable
                          onPress={() => handleStartEdit(entry)}
                          hitSlop={8}
                          accessibilityRole="button"
                        >
                          <Ionicons name="create-outline" size={18} color={colors.accentSilver} />
                        </Pressable>
                        <Pressable
                          onPress={() => void handleDelete(entry.id)}
                          hitSlop={8}
                          accessibilityRole="button"
                        >
                          <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                        </Pressable>
                      </View>
                    </View>
                    <Text style={[styles.entryNote, { color: colors.textPrimary }]}>
                      {entry.note}
                    </Text>
                  </GlassCard>
                );
              })
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextGroup: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '700', lineHeight: 28 },
  headerSubtitle: { ...TYPOGRAPHY.caption, lineHeight: 18 },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  contentInner: { width: '100%', maxWidth: 520 },
  composerCard: { marginBottom: SPACING.md },
  composerTitle: { ...TYPOGRAPHY.cardTitle, marginBottom: SPACING.xs, lineHeight: 22 },
  noteInput: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.sm + 2,
    minHeight: 88,
    textAlignVertical: 'top',
    ...TYPOGRAPHY.body,
    marginBottom: SPACING.sm,
  },
  composerActions: { flexDirection: 'row', gap: SPACING.sm, justifyContent: 'flex-end' },
  cancelBtn: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { ...TYPOGRAPHY.label },
  saveWrap: { flex: 1, borderRadius: RADII.full, overflow: 'hidden' },
  saveBtn: { height: 42, alignItems: 'center', justifyContent: 'center' },
  saveText: { ...TYPOGRAPHY.label },
  disabledBtn: { opacity: 0.45 },
  centerState: { paddingVertical: SPACING.xl, alignItems: 'center' },
  emptyCard: { alignItems: 'center', gap: SPACING.xs },
  emptyTitle: { ...TYPOGRAPHY.cardTitle, textAlign: 'center', marginTop: SPACING.xs },
  emptyBody: { ...TYPOGRAPHY.caption, textAlign: 'center', lineHeight: 18 },
  entryCard: { marginBottom: SPACING.sm },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  entryMeta: { flex: 1 },
  entryLocation: { ...TYPOGRAPHY.caption, fontWeight: '700', lineHeight: 18 },
  entryWeather: { fontSize: 11, lineHeight: 16 },
  entryActions: { flexDirection: 'row', gap: SPACING.sm },
  entryNote: { ...TYPOGRAPHY.body, lineHeight: 21 },
  pressed: { opacity: 0.78 },
});
