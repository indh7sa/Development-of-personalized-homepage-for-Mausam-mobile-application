import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import { WeatherStateView } from '../components/WeatherStateView';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { buildFavoriteLocationId, useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { useTheme } from '../context/ThemeContext';
import { useWeatherData } from '../hooks/useWeatherData';
import { searchCitiesByName } from '../services/geocodingApi';
import { WeatherServiceError } from '../services/httpClient';
import { buildTravelPlanSummary, type TripWindowId } from '../services/travelPlannerService';
import { fetchWeatherForLocation } from '../services/weatherApi';
import type { CitySearchResult, LiveWeatherData, WeatherLocation } from '../types/weather';
import { getWeatherIconName } from '../utils/greeting';
import { formatLocalizedNumber } from '../utils/localeFormatting';

const TRIP_WINDOWS: { id: TripWindowId; labelKey: string }[] = [
  { id: 'today', labelKey: 'travelPlanner.windows.today' },
  { id: 'threeDays', labelKey: 'travelPlanner.windows.threeDays' },
  { id: 'fullWeek', labelKey: 'travelPlanner.windows.fullWeek' },
];

/**
 * Smart Travel Planner fetching real Open-Meteo destination forecasts, trip readiness,
 * best sightseeing windows, and packing/outfit advice.
 */
export function TravelPlannerScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { persona } = usePersonalization();
  const { colors, gradients } = useTheme();
  const { weather: homeWeather } = useWeatherData();
  const { favoriteLocations, toggleFavoriteLocation } = useAuth();

  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<CitySearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [windowId, setWindowId] = useState<TripWindowId>('threeDays');
  const [destLocation, setDestLocation] = useState<WeatherLocation | null>(
    homeWeather?.location ?? null,
  );
  const [destWeather, setDestWeather] = useState<LiveWeatherData | null>(homeWeather);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const searchAbortRef = useRef<AbortController | null>(null);
  const forecastAbortRef = useRef<AbortController | null>(null);

  const loadDestinationWeather = useCallback(
    async (location: WeatherLocation) => {
      forecastAbortRef.current?.abort();
      const controller = new AbortController();
      forecastAbortRef.current = controller;

      setDestLocation(location);
      setIsLoadingPlan(true);
      setPlanError(null);

      try {
        const data = await fetchWeatherForLocation(location, { signal: controller.signal });
        setDestWeather(data);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
        if (error instanceof WeatherServiceError) {
          setPlanError(
            t(error.translationKey, { ...error.translationParams, defaultValue: error.message }),
          );
        } else {
          setPlanError(t('errors.genericWeatherError'));
        }
        setDestWeather(null);
      } finally {
        setIsLoadingPlan(false);
      }
    },
    [t],
  );

  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (text.trim().length < 2) {
      searchAbortRef.current?.abort();
      setSearchResults([]);
      setSearchError(null);
      setIsSearching(false);
    }
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const timer = setTimeout(() => {
      searchAbortRef.current?.abort();
      const controller = new AbortController();
      searchAbortRef.current = controller;
      setIsSearching(true);
      setSearchError(null);

      void searchCitiesByName(trimmed, { signal: controller.signal })
        .then((cities) => {
          setSearchResults(cities);
        })
        .catch((error: unknown) => {
          if (error instanceof Error && error.name === 'AbortError') return;
          setSearchError(t('errors.citySearchError'));
          setSearchResults([]);
        })
        .finally(() => {
          setIsSearching(false);
        });
    }, 350);

    return () => clearTimeout(timer);
  }, [query, t]);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      forecastAbortRef.current?.abort();
    };
  }, []);

  const plan = useMemo(() => {
    if (!destWeather) return null;
    return buildTravelPlanSummary({
      weather: destWeather,
      windowId,
      persona,
      language,
      t,
    });
  }, [destWeather, language, persona, t, windowId]);

  return (
    <ScreenContainer edges={['top', 'right', 'bottom', 'left']} style={styles.root}>
      <View style={[styles.ambientGlow, { backgroundColor: colors.glowBlue }]} pointerEvents="none" />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: colors.backgroundSecondary,
              borderColor: colors.borderGlass,
            },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('languageScreen.backA11y')}
        >
          <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.headerTextGroup}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            {t('travelPlanner.title')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {t('travelPlanner.subtitle')}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentInner}>
          <View
            style={[
              styles.searchBar,
              {
                backgroundColor: colors.backgroundSecondary,
                borderColor: colors.borderAccent,
              },
            ]}
          >
            <Ionicons name="airplane-outline" size={18} color={colors.accentBlue} />
            <TextInput
              value={query}
              onChangeText={handleQueryChange}
              placeholder={t('travelPlanner.searchPlaceholder')}
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { color: colors.textPrimary }]}
              returnKeyType="search"
              autoCorrect={false}
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {isSearching ? (
            <View style={styles.inlineLoader}>
              <ActivityIndicator size="small" color={colors.accentBlue} />
              <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                {t('searchModal.searching')}
              </Text>
            </View>
          ) : searchError ? (
            <Text style={[styles.errorHint, { color: colors.accentPurple }]}>{searchError}</Text>
          ) : searchResults.length > 0 ? (
            <GlassCard style={styles.resultsCard} padding={SPACING.sm}>
              {searchResults.slice(0, 5).map((city, idx) => (
                <Pressable
                  key={city.id}
                  onPress={() => {
                    setQuery('');
                    setSearchResults([]);
                    void loadDestinationWeather({
                      latitude: city.latitude,
                      longitude: city.longitude,
                      name: city.name,
                      region: city.region,
                      source: 'search',
                    });
                  }}
                  style={({ pressed }) => [
                    styles.resultRow,
                    idx < Math.min(4, searchResults.length - 1) && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.borderSubtle,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.resultTextGroup}>
                    <Text style={[styles.resultCity, { color: colors.textPrimary }]}>
                      {city.name}
                    </Text>
                    <Text style={[styles.resultRegion, { color: colors.textSecondary }]}>
                      {city.region}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.accentBlue} />
                </Pressable>
              ))}
            </GlassCard>
          ) : null}

          <View style={styles.windowsRow}>
            {TRIP_WINDOWS.map((win) => {
              const active = win.id === windowId;
              return (
                <Pressable
                  key={win.id}
                  onPress={() => setWindowId(win.id)}
                  style={({ pressed }) => [styles.windowPillWrap, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  {active ? (
                    <LinearGradient
                      colors={gradients.accentPill}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.windowPillActive}
                    >
                      <Text style={[styles.windowTextActive, { color: colors.textOnAccent }]}>
                        {t(win.labelKey)}
                      </Text>
                    </LinearGradient>
                  ) : (
                    <View
                      style={[
                        styles.windowPillInactive,
                        {
                          backgroundColor: colors.backgroundSecondary,
                          borderColor: colors.borderGlass,
                        },
                      ]}
                    >
                      <Text style={[styles.windowTextInactive, { color: colors.textSecondary }]}>
                        {t(win.labelKey)}
                      </Text>
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>

          {isLoadingPlan ? (
            <WeatherStateView mode="loading" />
          ) : planError ? (
            <WeatherStateView
              mode="error"
              message={planError}
              onRetry={
                destLocation ? () => void loadDestinationWeather(destLocation) : undefined
              }
            />
          ) : !plan ? (
            <GlassCard accent="blue" padding={SPACING.xl}>
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                {t('travelPlanner.emptyTitle')}
              </Text>
              <Text style={[styles.emptyBody, { color: colors.textSecondary }]}>
                {t('travelPlanner.emptyBody')}
              </Text>
            </GlassCard>
          ) : (
            <>
              <GlassCard accent="blue" style={styles.summaryCard} padding={SPACING.lg}>
                <View style={styles.summaryHeader}>
                  <View style={styles.destInfo}>
                    <Text style={[styles.destName, { color: colors.textPrimary }]}>
                      {plan.destinationName}
                    </Text>
                    <Text style={[styles.destRegion, { color: colors.textSecondary }]}>
                      {plan.regionLabel}
                    </Text>
                  </View>
                  <View style={styles.headerActionsRight}>
                    {destWeather ? (
                      <Pressable
                        onPress={() => void toggleFavoriteLocation(destWeather.location)}
                        style={({ pressed }) => [
                          styles.favPillBtn,
                          {
                            backgroundColor: favoriteLocations.some(
                              (loc) =>
                                loc.id ===
                                buildFavoriteLocationId(
                                  destWeather.location.latitude,
                                  destWeather.location.longitude,
                                ),
                            )
                              ? colors.tintPrimary
                              : colors.surfaceOverlay,
                            borderColor: favoriteLocations.some(
                              (loc) =>
                                loc.id ===
                                buildFavoriteLocationId(
                                  destWeather.location.latitude,
                                  destWeather.location.longitude,
                                ),
                            )
                              ? colors.borderAccent
                              : colors.borderSubtle,
                          },
                          pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={t('travelPlanner.saveFavorite')}
                      >
                        <Ionicons
                          name={
                            favoriteLocations.some(
                              (loc) =>
                                loc.id ===
                                buildFavoriteLocationId(
                                  destWeather.location.latitude,
                                  destWeather.location.longitude,
                                ),
                            )
                              ? 'heart'
                              : 'heart-outline'
                          }
                          size={14}
                          color={colors.accentGold}
                        />
                        <Text style={[styles.favPillText, { color: colors.textPrimary }]}>
                          {favoriteLocations.some(
                            (loc) =>
                              loc.id ===
                              buildFavoriteLocationId(
                                destWeather.location.latitude,
                                destWeather.location.longitude,
                              ),
                          )
                            ? t('travelPlanner.savedFavorite')
                            : t('travelPlanner.saveFavorite')}
                        </Text>
                      </Pressable>
                    ) : null}
                    <View
                      style={[
                        styles.readinessBadge,
                        {
                          backgroundColor: `${plan.readinessColor}22`,
                          borderColor: `${plan.readinessColor}55`,
                        },
                      ]}
                    >
                      <Text style={[styles.readinessText, { color: plan.readinessColor }]}>
                        {plan.readinessLabel}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={[styles.readinessDesc, { color: colors.textSecondary }]}>
                  {plan.readinessSummary}
                </Text>

                <View
                  style={[
                    styles.metricsBar,
                    {
                      backgroundColor: colors.surfaceOverlay,
                      borderColor: colors.borderSubtle,
                    },
                  ]}
                >
                  <View style={styles.metricItem}>
                    <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                      {t('travelPlanner.tempRangeLabel')}
                    </Text>
                    <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
                      {formatLocalizedNumber(plan.tempMin, language)}° –{' '}
                      {formatLocalizedNumber(plan.tempMax, language)}°C
                    </Text>
                  </View>
                  <View style={styles.metricItem}>
                    <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                      {t('travelPlanner.peakRainLabel')}
                    </Text>
                    <Text style={[styles.metricVal, { color: colors.accentBlue }]}>
                      {formatLocalizedNumber(plan.maxRainChance, language)}%
                    </Text>
                  </View>
                </View>
              </GlassCard>

              {homeWeather &&
              destWeather &&
              homeWeather.location.name !== destWeather.location.name ? (
                <GlassCard style={styles.sectionCard} padding={SPACING.md}>
                  <View style={styles.compareHeaderRow}>
                    <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>
                      {t('travelPlanner.compareTitle')}
                    </Text>
                    <View
                      style={[
                        styles.deltaPill,
                        {
                          backgroundColor: colors.tintPrimary,
                          borderColor: colors.borderAccent,
                        },
                      ]}
                    >
                      <Text style={[styles.deltaText, { color: colors.accentGold }]}>
                        {destWeather.currentTemperature - homeWeather.currentTemperature > 0
                          ? t('travelPlanner.warmerDelta', {
                              diff: formatLocalizedNumber(
                                Math.round(
                                  destWeather.currentTemperature - homeWeather.currentTemperature,
                                ),
                                language,
                              ),
                            })
                          : destWeather.currentTemperature - homeWeather.currentTemperature < 0
                            ? t('travelPlanner.coolerDelta', {
                                diff: formatLocalizedNumber(
                                  Math.round(
                                    homeWeather.currentTemperature - destWeather.currentTemperature,
                                  ),
                                  language,
                                ),
                              })
                            : t('travelPlanner.sameTempDelta')}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.metricsBar,
                      {
                        backgroundColor: colors.surfaceOverlay,
                        borderColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <View style={styles.metricItem}>
                      <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                        {t('travelPlanner.currentCityLabel', {
                          city: homeWeather.location.name,
                        })}
                      </Text>
                      <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
                        {formatLocalizedNumber(homeWeather.currentTemperature, language)}°C ·{' '}
                        {formatLocalizedNumber(homeWeather.precipChanceToday, language)}%
                      </Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Text style={[styles.metricLabel, { color: colors.textMuted }]}>
                        {t('travelPlanner.destCityLabel', {
                          city: destWeather.location.name,
                        })}
                      </Text>
                      <Text style={[styles.metricVal, { color: colors.accentGold }]}>
                        {formatLocalizedNumber(destWeather.currentTemperature, language)}°C ·{' '}
                        {formatLocalizedNumber(plan.maxRainChance, language)}%
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              ) : null}

              <GlassCard accent="purple" style={styles.sectionCard} padding={SPACING.md}>
                <View style={styles.bestWindowHeader}>
                  <Ionicons name="time-outline" size={18} color={colors.accentPurple} />
                  <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>
                    {t('travelPlanner.bestSightseeingTitle')}
                  </Text>
                </View>
                <Text style={[styles.bestWindowValue, { color: colors.accentBlue }]}>
                  {plan.bestWindowLabel}
                </Text>
                <Text style={[styles.bestWindowDesc, { color: colors.textSecondary }]}>
                  {plan.bestWindowSummary}
                </Text>
              </GlassCard>

              <GlassCard style={styles.sectionCard} padding={SPACING.md}>
                <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>
                  {t('travelPlanner.packingTitle')}
                </Text>
                {plan.packingItems.map((item, idx) => (
                  <View
                    key={item.id}
                    style={[
                      styles.packRow,
                      idx < plan.packingItems.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.packIcon,
                        { backgroundColor: `${item.accentColor}20` },
                      ]}
                    >
                      <Ionicons name={item.icon} size={17} color={item.accentColor} />
                    </View>
                    <View style={styles.packTextGroup}>
                      <Text style={[styles.packLabel, { color: colors.textPrimary }]}>
                        {item.label}
                      </Text>
                      <Text style={[styles.packReason, { color: colors.textSecondary }]}>
                        {item.reason}
                      </Text>
                    </View>
                  </View>
                ))}
              </GlassCard>

              <GlassCard style={styles.sectionCard} padding={SPACING.md}>
                <Text style={[styles.cardSectionTitle, { color: colors.textPrimary }]}>
                  {t('travelPlanner.forecastTitle')}
                </Text>
                {plan.days.map((day, idx) => (
                  <View
                    key={day.id}
                    style={[
                      styles.dayRow,
                      idx < plan.days.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: colors.borderSubtle,
                      },
                    ]}
                  >
                    <View style={styles.dayLeft}>
                      <Text style={[styles.dayName, { color: colors.textPrimary }]}>
                        {day.day} · {day.dateLabel}
                      </Text>
                      <Text style={[styles.dayCondition, { color: colors.textSecondary }]}>
                        {day.conditionLabel}
                      </Text>
                    </View>
                    <View style={styles.dayRight}>
                      <Ionicons
                        name={getWeatherIconName(day.condition)}
                        size={19}
                        color={day.condition === 'sunny' ? colors.accentAmber : colors.accentBlue}
                      />
                      <Text style={[styles.dayTemp, { color: colors.textPrimary }]}>
                        {formatLocalizedNumber(day.lowTemp, language)}° /{' '}
                        {formatLocalizedNumber(day.highTemp, language)}°
                      </Text>
                    </View>
                  </View>
                ))}
              </GlassCard>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  ambientGlow: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: RADII.full,
  },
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
  headerTextGroup: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  contentInner: {
    width: '100%',
    maxWidth: 520,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md,
    height: 48,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.body,
  },
  inlineLoader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  helperText: {
    ...TYPOGRAPHY.caption,
  },
  errorHint: {
    ...TYPOGRAPHY.caption,
    marginBottom: SPACING.sm,
  },
  resultsCard: {
    marginBottom: SPACING.md,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
  },
  resultTextGroup: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  resultCity: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 22,
  },
  resultRegion: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  windowsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  windowPillWrap: {
    flex: 1,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  windowPillActive: {
    paddingVertical: SPACING.xs + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  windowPillInactive: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingVertical: SPACING.xs + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  windowTextActive: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
  },
  windowTextInactive: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  emptyTitle: {
    ...TYPOGRAPHY.sectionTitle,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  emptyBody: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  summaryCard: {
    marginBottom: SPACING.md,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  destInfo: {
    flex: 1,
  },
  destName: {
    fontSize: 21,
    fontWeight: '700',
    lineHeight: 28,
  },
  destRegion: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  headerActionsRight: {
    alignItems: 'flex-end',
    gap: SPACING.xs,
  },
  favPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    gap: 4,
  },
  favPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  compareHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  deltaPill: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  deltaText: {
    fontSize: 11,
    fontWeight: '700',
  },
  readinessBadge: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },
  readinessText: {
    fontSize: 11,
    fontWeight: '700',
  },
  readinessDesc: {
    ...TYPOGRAPHY.body,
    lineHeight: 21,
    marginBottom: SPACING.md,
  },
  metricsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  metricItem: {
    flex: 1,
  },
  metricLabel: {
    ...TYPOGRAPHY.caption,
    marginBottom: 2,
  },
  metricVal: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 22,
  },
  sectionCard: {
    marginBottom: SPACING.md,
  },
  bestWindowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  cardSectionTitle: {
    ...TYPOGRAPHY.sectionTitle,
    marginBottom: SPACING.xs,
    lineHeight: 24,
  },
  bestWindowValue: {
    ...TYPOGRAPHY.cardTitle,
    marginBottom: 2,
    lineHeight: 22,
  },
  bestWindowDesc: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  packRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  packIcon: {
    width: 34,
    height: 34,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  packTextGroup: {
    flex: 1,
  },
  packLabel: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 22,
  },
  packReason: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  dayLeft: {
    flex: 1,
  },
  dayName: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 22,
  },
  dayCondition: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  dayRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  dayTemp: {
    ...TYPOGRAPHY.label,
  },
  pressed: {
    opacity: 0.78,
  },
});
