import { useCallback, useEffect, useMemo, useState } from 'react';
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
import { getLanguageMeta } from '../i18n/languages';
import { fetchExtendedDailyForecast } from '../services/weatherApi';
import type { DailyForecastItem } from '../types/weather';
import { getWeatherIconName } from '../utils/greeting';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { buildLocalizedWeeklyForecast } from '../utils/personalization';

const WEEKDAY_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

function toIsoDateKey(year: number, monthIndex: number, day: number): string {
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

/**
 * Interactive Monthly Weather Calendar using live 14-day Open-Meteo forecasts only.
 */
export function WeatherCalendarScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors } = useTheme();
  const { weather, activeLocation } = useWeatherData();

  const today = useMemo(() => new Date(), []);
  const [monthOffset, setMonthOffset] = useState(0);
  const [rawForecast, setRawForecast] = useState<DailyForecastItem[]>(
    weather?.weeklyForecast ?? [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedIso, setSelectedIso] = useState<string>(
    weather?.weeklyForecast[0]?.rawDate ?? toIsoDateKey(today.getFullYear(), today.getMonth(), today.getDate()),
  );

  const loadCalendarForecast = useCallback(async (signal?: AbortSignal) => {
    const loc = weather?.location ?? activeLocation;
    if (!loc) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const days = await fetchExtendedDailyForecast(loc.latitude, loc.longitude, 14, { signal });
      if (signal?.aborted) return;
      setRawForecast(days);
      if (days[0]?.rawDate) {
        setSelectedIso((prev) =>
          days.some((d) => d.rawDate === prev) ? prev : days[0].rawDate!,
        );
      }
    } catch {
      if (!signal?.aborted) setErrorMsg(t('errors.genericWeatherError'));
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, [activeLocation, t, weather?.location]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadCalendarForecast(controller.signal);
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadCalendarForecast]);

  const localizedDays = useMemo(
    () => buildLocalizedWeeklyForecast(rawForecast, t, language),
    [language, rawForecast, t],
  );

  const forecastByDate = useMemo(() => {
    const map = new Map<string, DailyForecastItem>();
    for (const item of localizedDays) {
      if (item.rawDate) {
        map.set(item.rawDate, item);
      }
    }
    return map;
  }, [localizedDays]);

  const viewDate = useMemo(
    () => new Date(today.getFullYear(), today.getMonth() + monthOffset, 1),
    [monthOffset, today],
  );
  const year = viewDate.getFullYear();
  const monthIndex = viewDate.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstWeekday = viewDate.getDay();

  const { localeTag } = getLanguageMeta(language);
  const monthTitle = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(localeTag, { month: 'long', year: 'numeric' }).format(
        viewDate,
      );
    } catch {
      return `${year}-${monthIndex + 1}`;
    }
  }, [localeTag, monthIndex, viewDate, year]);

  const selectedForecast = forecastByDate.get(selectedIso) ?? null;

  const calendarCells = useMemo(() => {
    const cells: { key: string; dayNum: number | null; iso: string | null }[] = [];
    for (let i = 0; i < firstWeekday; i += 1) {
      cells.push({ key: `blank-${i}`, dayNum: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({
        key: `day-${d}`,
        dayNum: d,
        iso: toIsoDateKey(year, monthIndex, d),
      });
    }
    return cells;
  }, [daysInMonth, firstWeekday, monthIndex, year]);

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
            {t('calendarScreen.title')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {weather?.location.name ?? activeLocation?.name ?? t('calendarScreen.subtitle')}
          </Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.contentInner}>
          {isLoading && rawForecast.length === 0 ? (
            <WeatherStateView mode="loading" />
          ) : errorMsg && rawForecast.length === 0 ? (
            <WeatherStateView
              mode="error"
              message={errorMsg}
              onRetry={() => void loadCalendarForecast()}
            />
          ) : (
            <>
              <GlassCard accent="blue" style={styles.calendarCard} padding={SPACING.md}>
                <View style={styles.monthBar}>
                  <Pressable
                    onPress={() => setMonthOffset((prev) => Math.max(0, prev - 1))}
                    disabled={monthOffset === 0}
                    style={[
                      styles.monthNavBtn,
                      {
                        backgroundColor: colors.backgroundPrimary,
                        borderColor: colors.borderGlass,
                        opacity: monthOffset === 0 ? 0.35 : 1,
                      },
                    ]}
                    accessibilityRole="button"
                  >
                    <Ionicons name="chevron-back" size={16} color={colors.textPrimary} />
                  </Pressable>
                  <Text style={[styles.monthTitle, { color: colors.textPrimary }]}>
                    {monthTitle}
                  </Text>
                  <Pressable
                    onPress={() => setMonthOffset((prev) => Math.min(1, prev + 1))}
                    disabled={monthOffset >= 1}
                    style={[
                      styles.monthNavBtn,
                      {
                        backgroundColor: colors.backgroundPrimary,
                        borderColor: colors.borderGlass,
                        opacity: monthOffset >= 1 ? 0.35 : 1,
                      },
                    ]}
                    accessibilityRole="button"
                  >
                    <Ionicons name="chevron-forward" size={16} color={colors.textPrimary} />
                  </Pressable>
                </View>

                <View style={styles.weekdaysRow}>
                  {WEEKDAY_HEADERS.map((wd, idx) => (
                    <Text
                      key={`${wd}-${idx}`}
                      style={[styles.weekdayText, { color: colors.textMuted }]}
                    >
                      {wd}
                    </Text>
                  ))}
                </View>

                <View style={styles.grid}>
                  {calendarCells.map((cell) => {
                    if (!cell.dayNum || !cell.iso) {
                      return <View key={cell.key} style={styles.dayCell} />;
                    }

                    const forecast = forecastByDate.get(cell.iso);
                    const isSelected = cell.iso === selectedIso;
                    const isImportant =
                      Boolean(forecast) &&
                      ((forecast?.precipitationChance ?? 0) >= 60 ||
                        forecast?.condition === 'storm' ||
                        (forecast?.highTemp ?? 0) >= 36);

                    return (
                      <Pressable
                        key={cell.key}
                        onPress={() => setSelectedIso(cell.iso!)}
                        style={[
                          styles.dayCell,
                          styles.dayCellBox,
                          {
                            backgroundColor: isSelected
                              ? colors.tintPrimary
                              : forecast
                                ? colors.backgroundPrimary
                                : 'transparent',
                            borderColor: isSelected
                              ? colors.accentGold
                              : isImportant
                                ? colors.borderPurple
                                : forecast
                                  ? colors.borderSubtle
                                  : 'transparent',
                          },
                        ]}
                        accessibilityRole="button"
                      >
                        <Text
                          style={[
                            styles.dayNum,
                            {
                              color: isSelected
                                ? colors.accentGold
                                : forecast
                                  ? colors.textPrimary
                                  : colors.textMuted,
                            },
                          ]}
                        >
                          {formatLocalizedNumber(cell.dayNum, language)}
                        </Text>

                        {forecast ? (
                          <>
                            <Ionicons
                              name={getWeatherIconName(forecast.condition)}
                              size={13}
                              color={
                                forecast.condition === 'sunny'
                                  ? colors.accentGold
                                  : colors.accentSilver
                              }
                            />
                            <Text style={[styles.cellTemp, { color: colors.textSecondary }]}>
                              {formatLocalizedNumber(forecast.highTemp, language)}°
                            </Text>
                            {isImportant ? (
                              <View
                                style={[styles.importantDot, { backgroundColor: colors.accentGold }]}
                              />
                            ) : null}
                          </>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={[styles.legendText, { color: colors.textMuted }]}>
                  {t('calendarScreen.legendNote')}
                </Text>
              </GlassCard>

              <GlassCard accent="purple" padding={SPACING.lg}>
                {selectedForecast ? (
                  <>
                    <View style={styles.detailHeader}>
                      <View style={styles.detailLeft}>
                        <Text style={[styles.detailTitle, { color: colors.textPrimary }]}>
                          {selectedForecast.day} · {selectedForecast.dateLabel}
                        </Text>
                        <Text style={[styles.detailCondition, { color: colors.accentGold }]}>
                          {selectedForecast.conditionLabel}
                        </Text>
                      </View>
                      <Ionicons
                        name={getWeatherIconName(selectedForecast.condition)}
                        size={28}
                        color={
                          selectedForecast.condition === 'sunny'
                            ? colors.accentGold
                            : colors.accentSilver
                        }
                      />
                    </View>

                    <View
                      style={[
                        styles.detailMetrics,
                        {
                          backgroundColor: colors.surfaceOverlay,
                          borderColor: colors.borderSubtle,
                        },
                      ]}
                    >
                      <View style={styles.detailMetricItem}>
                        <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                          {t('calendarScreen.tempRange')}
                        </Text>
                        <Text style={[styles.metricValue, { color: colors.textPrimary }]}>
                          {formatLocalizedNumber(selectedForecast.lowTemp, language)}° /{' '}
                          {formatLocalizedNumber(selectedForecast.highTemp, language)}°C
                        </Text>
                      </View>
                      <View style={styles.detailMetricItem}>
                        <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                          {t('calendarScreen.rainChance')}
                        </Text>
                        <Text style={[styles.metricValue, { color: colors.accentGold }]}>
                          {formatLocalizedNumber(selectedForecast.precipitationChance, language)}%
                        </Text>
                      </View>
                    </View>
                  </>
                ) : (
                  <View style={styles.unavailableBox}>
                    <Ionicons name="calendar-outline" size={24} color={colors.textMuted} />
                    <Text style={[styles.unavailableTitle, { color: colors.textPrimary }]}>
                      {t('calendarScreen.noForecastTitle')}
                    </Text>
                    <Text style={[styles.unavailableBody, { color: colors.textSecondary }]}>
                      {t('calendarScreen.noForecastBody')}
                    </Text>
                  </View>
                )}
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
  calendarCard: { marginBottom: SPACING.md },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  monthNavBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitle: { ...TYPOGRAPHY.sectionTitle, lineHeight: 24 },
  weekdaysRow: {
    flexDirection: 'row',
    marginBottom: SPACING.xs,
  },
  weekdayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    minHeight: 54,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellBox: {
    borderRadius: RADII.sm,
    borderWidth: 1,
    gap: 2,
  },
  dayNum: { fontSize: 11, fontWeight: '700', lineHeight: 14 },
  cellTemp: { fontSize: 10, fontWeight: '500', lineHeight: 13 },
  importantDot: { width: 4, height: 4, borderRadius: RADII.full },
  legendText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 16,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  detailLeft: { flex: 1 },
  detailTitle: { ...TYPOGRAPHY.sectionTitle, lineHeight: 24 },
  detailCondition: { ...TYPOGRAPHY.label, marginTop: 2, lineHeight: 19 },
  detailMetrics: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  detailMetricItem: { flex: 1 },
  metricLabel: { ...TYPOGRAPHY.caption, marginBottom: 2 },
  metricValue: { ...TYPOGRAPHY.cardTitle, lineHeight: 22 },
  unavailableBox: { alignItems: 'center', gap: SPACING.xs, paddingVertical: SPACING.sm },
  unavailableTitle: { ...TYPOGRAPHY.cardTitle, textAlign: 'center' },
  unavailableBody: { ...TYPOGRAPHY.caption, textAlign: 'center', lineHeight: 18 },
  pressed: { opacity: 0.78 },
});
