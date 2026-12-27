import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { WeatherStateView } from '../components/WeatherStateView';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useWeatherData } from '../hooks/useWeatherData';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { buildGoldenHourPlan } from '../utils/solarCalculations';

/**
 * Golden Hour & Photography Planner computing solar light windows from real location sunrise/sunset data.
 */
export function GoldenHourScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors } = useTheme();
  const { status, weather, retry } = useWeatherData();

  const plan = useMemo(() => {
    if (!weather) return null;
    return buildGoldenHourPlan(weather, language, t);
  }, [language, t, weather]);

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
            {t('goldenHour.title')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {weather ? weather.location.name : t('goldenHour.subtitle')}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.contentInner}>
          {status === 'loading' ? (
            <WeatherStateView mode="loading" />
          ) : !weather || !plan ? (
            <WeatherStateView
              mode="error"
              message={t('goldenHour.unavailable')}
              onRetry={() => void retry()}
            />
          ) : (
            <>
              <GlassCard accent="blue" style={styles.card} padding={SPACING.lg}>
                <View style={styles.suitabilityHeader}>
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: colors.tintPrimary, borderColor: colors.borderAccent },
                    ]}
                  >
                    <Ionicons name="camera-outline" size={22} color={colors.accentGold} />
                  </View>
                  <View style={styles.titleCol}>
                    <Text style={[styles.cardEyebrow, { color: colors.accentGold }]}>
                      {t('goldenHour.suitabilityLabel')}
                    </Text>
                    <Text style={[styles.suitabilityTitle, { color: colors.textPrimary }]}>
                      {plan.suitabilityTitle}
                    </Text>
                  </View>
                </View>

                <Text style={[styles.suitabilityDesc, { color: colors.textSecondary }]}>
                  {plan.suitabilityDetail}
                </Text>

                <View
                  style={[
                    styles.bestWindowBox,
                    { backgroundColor: colors.surfaceOverlay, borderColor: colors.borderAccent },
                  ]}
                >
                  <Text style={[styles.bestLabel, { color: colors.textMuted }]}>
                    {t('goldenHour.recommendedWindow')}
                  </Text>
                  <Text style={[styles.bestValue, { color: colors.accentGold }]}>
                    {plan.bestPhotoWindow}
                  </Text>
                </View>
              </GlassCard>

              <GlassCard style={styles.card} padding={SPACING.md}>
                {[
                  {
                    id: 'sunrise',
                    icon: 'sunny-outline' as const,
                    label: t('goldenHour.sunrise'),
                    value: plan.sunriseLabel,
                    accent: colors.accentGold,
                  },
                  {
                    id: 'morning-blue',
                    icon: 'moon-outline' as const,
                    label: t('goldenHour.morningBlueHour'),
                    value: plan.morningBlueHour,
                    accent: colors.accentSilver,
                  },
                  {
                    id: 'morning-golden',
                    icon: 'partly-sunny-outline' as const,
                    label: t('goldenHour.morningGoldenHour'),
                    value: plan.morningGoldenHour,
                    accent: colors.accentGold,
                  },
                  {
                    id: 'evening-golden',
                    icon: 'sunny' as const,
                    label: t('goldenHour.eveningGoldenHour'),
                    value: plan.eveningGoldenHour,
                    accent: colors.accentGold,
                  },
                  {
                    id: 'sunset',
                    icon: 'partly-sunny-outline' as const,
                    label: t('goldenHour.sunset'),
                    value: plan.sunsetLabel,
                    accent: colors.accentSilver,
                  },
                  {
                    id: 'evening-blue',
                    icon: 'cloudy-night-outline' as const,
                    label: t('goldenHour.eveningBlueHour'),
                    value: plan.eveningBlueHour,
                    accent: colors.accentSilver,
                  },
                ].map((row, idx, arr) => (
                  <View
                    key={row.id}
                    style={[
                      styles.timeRow,
                      idx < arr.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <View style={styles.rowLeft}>
                      <Ionicons name={row.icon} size={18} color={row.accent} />
                      <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                        {row.label}
                      </Text>
                    </View>
                    <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
                      {row.value}
                    </Text>
                  </View>
                ))}
              </GlassCard>

              <GlassCard accent="purple" padding={SPACING.md}>
                <View style={styles.cloudRow}>
                  <Ionicons name="cloud-outline" size={20} color={colors.accentSilver} />
                  <View style={styles.cloudInfo}>
                    <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>
                      {t('goldenHour.cloudCoverTitle')}
                    </Text>
                    <Text style={[styles.cloudValue, { color: colors.textSecondary }]}>
                      {formatLocalizedNumber(plan.cloudCoverPercent, language)}% ·{' '}
                      {t('goldenHour.cloudCoverNote')}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </>
          )}
        </View>
      </ScrollView>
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
  suitabilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: { flex: 1 },
  cardEyebrow: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', lineHeight: 15 },
  suitabilityTitle: { ...TYPOGRAPHY.sectionTitle, lineHeight: 24 },
  suitabilityDesc: { ...TYPOGRAPHY.body, lineHeight: 21, marginBottom: SPACING.md },
  bestWindowBox: {
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  bestLabel: { ...TYPOGRAPHY.caption, marginBottom: 2 },
  bestValue: { ...TYPOGRAPHY.cardTitle, lineHeight: 22 },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flex: 1 },
  rowLabel: { ...TYPOGRAPHY.cardTitle, flexShrink: 1, lineHeight: 22 },
  rowValue: { ...TYPOGRAPHY.label, textAlign: 'right' },
  cloudRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm },
  cloudInfo: { flex: 1 },
  cloudValue: { ...TYPOGRAPHY.caption, marginTop: 2, lineHeight: 18 },
  pressed: { opacity: 0.78 },
});
