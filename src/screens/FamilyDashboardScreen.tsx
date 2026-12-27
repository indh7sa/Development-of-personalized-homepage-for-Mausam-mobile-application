import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { CitySearchModal } from '../components/CitySearchModal';
import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  deleteFamilyMember,
  fetchFamilyWeatherEntries,
  loadFamilyMembers,
  saveFamilyMember,
  type FamilyLocationEntry,
} from '../services/familyWeatherService';
import type { FamilyLocationMember } from '../types/user';
import type { CitySearchResult } from '../types/weather';
import { getWeatherIconName } from '../utils/greeting';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { interpretWeatherCode } from '../utils/weatherCodes';

/**
 * Family Weather Dashboard managing explicit-consent saved locations with live comparison & rain alerts.
 */
export function FamilyDashboardScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors, gradients } = useTheme();
  const { user } = useAuth();

  const [members, setMembers] = useState<FamilyLocationMember[]>([]);
  const [entries, setEntries] = useState<FamilyLocationEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [memberName, setMemberName] = useState('');
  const [selectedCity, setSelectedCity] = useState<CitySearchResult | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  const refreshFamilyWeather = useCallback(async (list: FamilyLocationMember[]) => {
    if (list.length === 0) {
      setEntries([]);
      return;
    }
    const fetched = await fetchFamilyWeatherEntries(list);
    setEntries(fetched);
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void (async () => {
        setIsLoading(true);
        const res = await loadFamilyMembers(user?.uid);
        if (!active) return;
        setMembers(res.members);
        await refreshFamilyWeather(res.members);
        if (active) setIsLoading(false);
      })();
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [refreshFamilyWeather, user?.uid]);

  const handleSaveMember = async () => {
    if (!memberName.trim() || !selectedCity || !consentChecked) return;
    const member: FamilyLocationMember = {
      id: editingId ?? `fam-${Date.now()}`,
      uid: user?.uid,
      memberName: memberName.trim(),
      locationName: selectedCity.name,
      region: selectedCity.region,
      latitude: selectedCity.latitude,
      longitude: selectedCity.longitude,
      consentConfirmed: true,
      updatedAt: new Date().toISOString(),
    };
    const res = await saveFamilyMember(member, user?.uid);
    setMembers(res.members);
    setMemberName('');
    setSelectedCity(null);
    setConsentChecked(false);
    setEditingId(null);
    await refreshFamilyWeather(res.members);
  };

  const handleRemove = async (id: string) => {
    const res = await deleteFamilyMember(id, user?.uid);
    setMembers(res.members);
    await refreshFamilyWeather(res.members);
  };

  const handleStartEdit = (member: FamilyLocationMember) => {
    setEditingId(member.id);
    setMemberName(member.memberName);
    setSelectedCity({
      id: Math.abs(Math.round(member.latitude * 1000)) + 1,
      name: member.locationName,
      region: member.region,
      latitude: member.latitude,
      longitude: member.longitude,
    });
    setConsentChecked(member.consentConfirmed);
  };

  const comparison = useMemo(() => {
    const valid = entries.filter((item) => item.status === 'success' && item.weather);
    if (valid.length < 2) return null;
    const sorted = [...valid].sort(
      (a, b) => (a.weather?.currentTemperature ?? 0) - (b.weather?.currentTemperature ?? 0),
    );
    return {
      coolest: sorted[0],
      warmest: sorted[sorted.length - 1],
      rainAlerts: valid.filter((e) => e.hasRainAlert).length,
    };
  }, [entries]);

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
            {t('familyScreen.title')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {t('familyScreen.subtitle')}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentInner}>
          <GlassCard accent="purple" style={styles.card} padding={SPACING.md}>
            <View style={styles.consentBanner}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.accentGold} />
              <Text style={[styles.consentBannerText, { color: colors.textSecondary }]}>
                {t('familyScreen.privacyNotice')}
              </Text>
            </View>
          </GlassCard>

          <GlassCard accent="blue" style={styles.card} padding={SPACING.md}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {editingId ? t('familyScreen.editMemberTitle') : t('familyScreen.addMemberTitle')}
            </Text>

            <TextInput
              value={memberName}
              onChangeText={setMemberName}
              placeholder={t('familyScreen.memberNamePlaceholder')}
              placeholderTextColor={colors.textMuted}
              maxLength={60}
              style={[
                styles.input,
                {
                  backgroundColor: colors.backgroundPrimary,
                  borderColor: colors.borderGlass,
                  color: colors.textPrimary,
                },
              ]}
            />

            <Pressable
              onPress={() => setCityModalOpen(true)}
              style={[
                styles.cityPickerBtn,
                {
                  backgroundColor: colors.backgroundPrimary,
                  borderColor: selectedCity ? colors.borderAccent : colors.borderGlass,
                },
              ]}
            >
              <Ionicons name="location-outline" size={17} color={colors.accentGold} />
              <Text
                style={[
                  styles.cityPickerText,
                  { color: selectedCity ? colors.textPrimary : colors.textMuted },
                ]}
              >
                {selectedCity
                  ? `${selectedCity.name}, ${selectedCity.region}`
                  : t('familyScreen.selectCityButton')}
              </Text>
            </Pressable>

            <View style={styles.consentRow}>
              <Switch
                value={consentChecked}
                onValueChange={setConsentChecked}
                trackColor={{ false: colors.surfaceSwitchOff, true: colors.accentGold }}
                thumbColor={colors.textOnAccent}
              />
              <Text style={[styles.consentLabel, { color: colors.textSecondary }]}>
                {t('familyScreen.consentToggle')}
              </Text>
            </View>

            <Pressable
              onPress={() => void handleSaveMember()}
              disabled={!memberName.trim() || !selectedCity || !consentChecked}
              style={({ pressed }) => [
                styles.saveWrap,
                (!memberName.trim() || !selectedCity || !consentChecked) && styles.disabledBtn,
                pressed && styles.pressed,
              ]}
            >
              <LinearGradient
                colors={gradients.accentPill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.saveBtn}
              >
                <Text style={[styles.saveText, { color: colors.textOnAccent }]}>
                  {editingId ? t('familyScreen.updateButton') : t('familyScreen.saveButton')}
                </Text>
              </LinearGradient>
            </Pressable>
          </GlassCard>

          {comparison ? (
            <GlassCard style={styles.card} padding={SPACING.md}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                {t('familyScreen.comparisonTitle')}
              </Text>
              <View style={styles.compareRow}>
                <View style={styles.compareCol}>
                  <Text style={[styles.compareLabel, { color: colors.textMuted }]}>
                    {t('familyScreen.coolestLabel')}
                  </Text>
                  <Text style={[styles.compareVal, { color: colors.accentSilver }]}>
                    {comparison.coolest.member.memberName} (
                    {formatLocalizedNumber(
                      comparison.coolest.weather!.currentTemperature,
                      language,
                    )}
                    °C)
                  </Text>
                </View>
                <View style={styles.compareCol}>
                  <Text style={[styles.compareLabel, { color: colors.textMuted }]}>
                    {t('familyScreen.warmestLabel')}
                  </Text>
                  <Text style={[styles.compareVal, { color: colors.accentGold }]}>
                    {comparison.warmest.member.memberName} (
                    {formatLocalizedNumber(
                      comparison.warmest.weather!.currentTemperature,
                      language,
                    )}
                    °C)
                  </Text>
                </View>
              </View>
              {comparison.rainAlerts > 0 ? (
                <Text style={[styles.rainAlertCount, { color: colors.accentGold }]}>
                  {t('familyScreen.rainAlertsSummary', { count: comparison.rainAlerts })}
                </Text>
              ) : null}
            </GlassCard>
          ) : null}

          {isLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="small" color={colors.accentGold} />
            </View>
          ) : members.length === 0 ? (
            <GlassCard style={styles.emptyCard} padding={SPACING.lg}>
              <Ionicons name="people-outline" size={26} color={colors.accentGold} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                {t('familyScreen.emptyTitle')}
              </Text>
              <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                {t('familyScreen.emptyBody')}
              </Text>
            </GlassCard>
          ) : (
            entries.map(({ member, status, weather, hasRainAlert }) => (
              <GlassCard
                key={member.id}
                accent={hasRainAlert ? 'blue' : 'none'}
                style={styles.card}
                padding={SPACING.md}
              >
                <View style={styles.memberHeader}>
                  <View style={styles.memberInfo}>
                    <Text style={[styles.memberName, { color: colors.textPrimary }]}>
                      {member.memberName}
                    </Text>
                    <Text style={[styles.memberLoc, { color: colors.textSecondary }]}>
                      {member.locationName}, {member.region}
                    </Text>
                  </View>
                  <View style={styles.memberActions}>
                    <Pressable onPress={() => handleStartEdit(member)} hitSlop={8}>
                      <Ionicons name="create-outline" size={18} color={colors.accentSilver} />
                    </Pressable>
                    <Pressable onPress={() => void handleRemove(member.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>
                </View>

                {status === 'success' && weather ? (
                  <View style={styles.weatherRow}>
                    <View>
                      <Text style={[styles.tempText, { color: colors.textPrimary }]}>
                        {formatLocalizedNumber(weather.currentTemperature, language)}°C
                      </Text>
                      <Text style={[styles.condText, { color: colors.textSecondary }]}>
                        {interpretWeatherCode(weather.weatherCode, weather.isDay, t).label}
                      </Text>
                    </View>
                    <View style={styles.weatherRight}>
                      <Ionicons
                        name={getWeatherIconName(weather.conditionType, weather.isDay)}
                        size={24}
                        color={
                          weather.conditionType === 'sunny'
                            ? colors.accentGold
                            : colors.accentSilver
                        }
                      />
                      {hasRainAlert ? (
                        <View
                          style={[
                            styles.rainBadge,
                            {
                              backgroundColor: colors.tintPrimary,
                              borderColor: colors.borderAccent,
                            },
                          ]}
                        >
                          <Text style={[styles.rainBadgeText, { color: colors.accentGold }]}>
                            {t('familyScreen.rainAlertTag', {
                              rain: formatLocalizedNumber(weather.precipChanceToday, language),
                            })}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                ) : (
                  <Text style={[styles.condText, { color: colors.textMuted }]}>
                    {t('errors.genericWeatherError')}
                  </Text>
                )}
              </GlassCard>
            ))
          )}
        </View>
      </ScrollView>

      <CitySearchModal
        visible={cityModalOpen}
        onClose={() => setCityModalOpen(false)}
        onSelectCity={(city) => setSelectedCity(city)}
        onUseCurrentLocation={() => setCityModalOpen(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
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
  card: { marginBottom: SPACING.md },
  consentBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.xs },
  consentBannerText: { ...TYPOGRAPHY.caption, flex: 1, lineHeight: 18 },
  sectionTitle: { ...TYPOGRAPHY.cardTitle, marginBottom: SPACING.sm, lineHeight: 22 },
  input: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    height: 46,
    ...TYPOGRAPHY.body,
    marginBottom: SPACING.sm,
  },
  cityPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    height: 46,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  cityPickerText: { ...TYPOGRAPHY.body, flex: 1 },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  consentLabel: { ...TYPOGRAPHY.caption, flex: 1, lineHeight: 17 },
  saveWrap: { borderRadius: RADII.full, overflow: 'hidden' },
  saveBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
  saveText: { ...TYPOGRAPHY.label },
  disabledBtn: { opacity: 0.45 },
  compareRow: { flexDirection: 'row', gap: SPACING.md },
  compareCol: { flex: 1 },
  compareLabel: { ...TYPOGRAPHY.caption, marginBottom: 2 },
  compareVal: { ...TYPOGRAPHY.label, lineHeight: 19 },
  rainAlertCount: { ...TYPOGRAPHY.caption, fontWeight: '700', marginTop: SPACING.xs },
  center: { paddingVertical: SPACING.xl, alignItems: 'center' },
  emptyCard: { alignItems: 'center', gap: SPACING.xs },
  emptyTitle: { ...TYPOGRAPHY.cardTitle, textAlign: 'center', marginTop: SPACING.xs },
  emptyBody: { ...TYPOGRAPHY.caption, textAlign: 'center', lineHeight: 18 },
  memberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  memberInfo: { flex: 1 },
  memberName: { ...TYPOGRAPHY.sectionTitle, lineHeight: 24 },
  memberLoc: { ...TYPOGRAPHY.caption, lineHeight: 18 },
  memberActions: { flexDirection: 'row', gap: SPACING.sm },
  weatherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  tempText: { fontSize: 28, fontWeight: '600', lineHeight: 34 },
  condText: { ...TYPOGRAPHY.caption, lineHeight: 18 },
  weatherRight: { alignItems: 'flex-end', gap: 6 },
  rainBadge: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 3,
  },
  rainBadgeText: { fontSize: 10, fontWeight: '700' },
  pressed: { opacity: 0.78 },
});
