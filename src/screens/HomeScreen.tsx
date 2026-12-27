import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';

import { AnimatedWeatherBackground } from '../components/AnimatedWeatherBackground';
import { CitySearchModal } from '../components/CitySearchModal';
import { CurrentWeatherHero } from '../components/CurrentWeatherHero';
import { CustomizeHomepageModal } from '../components/CustomizeHomepageModal';
import { GlassCard } from '../components/GlassCard';
import { GreetingBanner } from '../components/GreetingBanner';
import { HealthInsightsSection } from '../components/HealthInsightsSection';
import { HomeHeader } from '../components/HomeHeader';
import { HourlyForecastSection } from '../components/HourlyForecastSection';
import { PersonaSelectorStrip } from '../components/PersonaSelectorStrip';
import { RainPredictionTimeline } from '../components/RainPredictionTimeline';
import { SavedLocationsSection } from '../components/SavedLocationsSection';
import { ScreenContainer } from '../components/ScreenContainer';
import { SmartRecommendationsSection } from '../components/SmartRecommendationsSection';
import { WeatherAlertCard } from '../components/WeatherAlertCard';
import { WeatherHighlightsSection } from '../components/WeatherHighlightsSection';
import { WeatherStateView } from '../components/WeatherStateView';
import { WeeklyForecastSection } from '../components/WeeklyForecastSection';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { buildFavoriteLocationId, useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { useTheme } from '../context/ThemeContext';
import { useSavedLocationsWeather } from '../hooks/useSavedLocationsWeather';
import { useWeatherData } from '../hooks/useWeatherData';
import type { RootStackParamList, RootTabParamList } from '../navigation/types';
import { evaluateAndDispatchWeatherNotifications } from '../services/notificationService';
import type { HomeCardId } from '../types/weather';
import { getTimeBasedGreeting } from '../utils/greeting';
import { formatLocalizedTime } from '../utils/localeFormatting';
import {
  buildHealthInsights,
  buildLocalizedAlert,
  buildLocalizedHighlights,
  buildLocalizedHourlyForecast,
  buildLocalizedWeeklyForecast,
  buildPersonaRecommendations,
  buildPersonalizedBrief,
  getPersonaConfig,
} from '../utils/personalization';
import { interpretWeatherCode } from '../utils/weatherCodes';

/**
 * MAUSAM Personalized, Multilingual, Cloud-Synced Homepage powered by live Open-Meteo data.
 */
export function HomeScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors } = useTheme();
  const {
    favoriteLocations,
    notificationPreferences,
    toggleFavoriteLocation,
    removeFavoriteLocation,
  } = useAuth();
  const tabNavigation = useNavigation<BottomTabNavigationProp<RootTabParamList>>();
  const stackNavigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [customizeModalVisible, setCustomizeModalVisible] = useState(false);

  const {
    persona,
    setPersona,
    interests,
    cards,
    moveCard,
    toggleCardVisibility,
    resetCardLayout,
  } = usePersonalization();

  const {
    status,
    weather,
    activeLocation,
    errorKey,
    errorParams,
    errorMessage,
    isRefreshing,
    loadCurrentLocationWeather,
    selectCity,
    retry,
    refresh,
  } = useWeatherData();

  const { entries: savedEntries, reloadSavedWeather } =
    useSavedLocationsWeather(favoriteLocations);

  const [entranceOpacity] = useState(() => new Animated.Value(0));
  const [entranceTranslateY] = useState(() => new Animated.Value(14));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(entranceOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(entranceTranslateY, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [entranceOpacity, entranceTranslateY]);

  useEffect(() => {
    if (status === 'success' && weather) {
      void evaluateAndDispatchWeatherNotifications({
        weather,
        preferences: notificationPreferences,
        language,
        t,
      });
    }
  }, [language, notificationPreferences, status, t, weather]);

  const greeting = getTimeBasedGreeting(new Date(), t);
  const personaConfig = getPersonaConfig(persona, t);

  const rawLocationName = weather?.location.name ?? activeLocation?.name;
  const headerLocationName =
    rawLocationName === 'Current Location'
      ? t('common.currentLocation')
      : (rawLocationName ?? t('header.selectLocation'));

  const headerRegionLabel =
    weather?.location.region ??
    activeLocation?.region ??
    (status === 'permission_denied' ? t('header.locationDenied') : t('header.searching'));

  const localizedErrorMessage = errorKey
    ? t(errorKey, { ...errorParams, defaultValue: errorMessage ?? '' })
    : errorMessage;

  const localizedCondition = weather
    ? interpretWeatherCode(weather.weatherCode, weather.isDay, t).label
    : '';
  const localizedUpdatedAt = weather
    ? t('hero.updatedAt', {
        time: formatLocalizedTime(weather.rawCurrentTime, language, true),
      })
    : '';

  const currentLocationObj = weather?.location ?? activeLocation;
  const isCurrentFavorite = currentLocationObj
    ? favoriteLocations.some(
        (item) =>
          item.id ===
          buildFavoriteLocationId(currentLocationObj.latitude, currentLocationObj.longitude),
      )
    : false;

  const handleRefreshAll = async () => {
    await Promise.all([refresh(), reloadSavedWeather()]);
  };

  const renderSectionById = (cardId: HomeCardId) => {
    if (!weather) return null;

    switch (cardId) {
      case 'greeting':
        return (
          <GreetingBanner
            key="greeting"
            greeting={greeting}
            personaLabel={personaConfig.label}
            message={buildPersonalizedBrief(weather, persona, t, language)}
          />
        );
      case 'savedLocations':
        return (
          <SavedLocationsSection
            key="savedLocations"
            entries={savedEntries}
            activeLatitude={currentLocationObj?.latitude}
            activeLongitude={currentLocationObj?.longitude}
            onSelectLocation={(loc) =>
              void selectCity({
                id: Number.parseInt(loc.id.replace(/\D/g, ''), 10) || Date.now(),
                name: loc.name,
                region: loc.region,
                latitude: loc.latitude,
                longitude: loc.longitude,
              })
            }
            onRemoveLocation={(id) => void removeFavoriteLocation(id)}
            onAddLocation={() => setSearchModalVisible(true)}
            onRetryAll={() => void reloadSavedWeather()}
          />
        );
      case 'recommendations':
        return (
          <SmartRecommendationsSection
            key="recommendations"
            personaLabel={personaConfig.label}
            items={buildPersonaRecommendations(weather, persona, t, language)}
          />
        );
      case 'healthInsights':
        return (
          <HealthInsightsSection
            key="healthInsights"
            items={buildHealthInsights(weather, interests, t, language)}
          />
        );
      case 'hourly':
        return (
          <HourlyForecastSection
            key="hourly"
            items={buildLocalizedHourlyForecast(weather.hourlyForecast, t, language)}
          />
        );
      case 'rainTimeline':
        return (
          <RainPredictionTimeline
            key="rainTimeline"
            items={buildLocalizedHourlyForecast(weather.hourlyForecast, t, language)}
          />
        );
      case 'weekly':
        return (
          <WeeklyForecastSection
            key="weekly"
            items={buildLocalizedWeeklyForecast(weather.weeklyForecast, t, language)}
          />
        );
      case 'highlights':
        return (
          <WeatherHighlightsSection
            key="highlights"
            items={buildLocalizedHighlights(weather, t, language)}
          />
        );
      case 'alerts':
        return (
          <WeatherAlertCard
            key="alerts"
            alert={buildLocalizedAlert(weather, t, language)}
          />
        );
    }
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.root}>
      {/* Animated atmospheric background matched to live weather */}
      <AnimatedWeatherBackground
        conditionType={weather?.conditionType}
        isDay={weather?.isDay}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void handleRefreshAll()}
            tintColor={colors.accentBlue}
            colors={[colors.accentBlue]}
          />
        }
      >
        <Animated.View
          style={[
            styles.contentInner,
            {
              opacity: entranceOpacity,
              transform: [{ translateY: entranceTranslateY }],
            },
          ]}
        >
          <HomeHeader
            locationName={headerLocationName}
            regionLabel={headerRegionLabel}
            locationSource={weather?.location.source ?? activeLocation?.source}
            showFavoriteButton={Boolean(currentLocationObj)}
            isFavorite={isCurrentFavorite}
            onToggleFavorite={
              currentLocationObj ? () => void toggleFavoriteLocation(currentLocationObj) : undefined
            }
            onAssistantPress={() => stackNavigation.navigate('Assistant')}
            onLocationPress={() => setSearchModalVisible(true)}
            onSearchPress={() => setSearchModalVisible(true)}
            onNotificationsPress={() => tabNavigation.navigate('Alerts')}
          />

          {status === 'loading' ? (
            <WeatherStateView mode="loading" />
          ) : status === 'permission_denied' ? (
            <WeatherStateView
              mode="permission_denied"
              message={localizedErrorMessage}
              onRetry={() => void loadCurrentLocationWeather()}
              onSearchCity={() => setSearchModalVisible(true)}
            />
          ) : status === 'error' || !weather ? (
            <WeatherStateView
              mode="error"
              message={localizedErrorMessage}
              onRetry={() => void retry()}
              onSearchCity={() => setSearchModalVisible(true)}
            />
          ) : (
            <>
              <CurrentWeatherHero
                temperature={weather.currentTemperature}
                conditionLabel={localizedCondition}
                conditionType={weather.conditionType}
                isDay={weather.isDay}
                feelsLike={weather.feelsLike}
                highTemp={weather.highTemp}
                lowTemp={weather.lowTemp}
                updatedAtLabel={localizedUpdatedAt}
              />

              <View style={styles.quickHubRow}>
                <Pressable
                  onPress={() => stackNavigation.navigate('Assistant')}
                  style={({ pressed }) => [styles.quickHubCard, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('assistant.title')}
                >
                  <GlassCard
                    accent="blue"
                    padding={SPACING.sm + 2}
                    style={styles.quickHubInner}
                    contentStyle={styles.quickHubContent}
                  >
                    <View style={styles.assistantBannerRow}>
                      <View
                        style={[
                          styles.assistantIcon,
                          {
                            backgroundColor: colors.glowBlue,
                            borderColor: colors.borderAccent,
                          },
                        ]}
                      >
                        <Ionicons name="sparkles" size={16} color={colors.accentBlue} />
                      </View>
                      <View style={styles.assistantTextGroup}>
                        <Text style={[styles.assistantTitle, { color: colors.textPrimary }]}>
                          {t('assistant.title')}
                        </Text>
                        <Text style={[styles.assistantSubtitle, { color: colors.textSecondary }]}>
                          {t('assistant.bannerTitle')}
                        </Text>
                      </View>
                    </View>
                  </GlassCard>
                </Pressable>

                <Pressable
                  onPress={() => stackNavigation.navigate('TravelPlanner')}
                  style={({ pressed }) => [styles.quickHubCard, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('travelPlanner.title')}
                >
                  <GlassCard
                    accent="purple"
                    padding={SPACING.sm + 2}
                    style={styles.quickHubInner}
                    contentStyle={styles.quickHubContent}
                  >
                    <View style={styles.assistantBannerRow}>
                      <View
                        style={[
                          styles.assistantIcon,
                          {
                            backgroundColor: colors.glowPurple,
                            borderColor: colors.borderPurple,
                          },
                        ]}
                      >
                        <Ionicons name="airplane-outline" size={16} color={colors.accentPurple} />
                      </View>
                      <View style={styles.assistantTextGroup}>
                        <Text style={[styles.assistantTitle, { color: colors.textPrimary }]}>
                          {t('travelPlanner.title')}
                        </Text>
                        <Text style={[styles.assistantSubtitle, { color: colors.textSecondary }]}>
                          {t('travelPlanner.quickSubtitle')}
                        </Text>
                      </View>
                    </View>
                  </GlassCard>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.luxuryToolsScroll}
                style={styles.luxuryToolsWrap}
              >
                <Pressable
                  onPress={() => stackNavigation.navigate('WeatherCalendar')}
                  style={({ pressed }) => [
                    styles.luxuryToolChip,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderSubtle,
                    },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('homeTools.calendar')}
                >
                  <Ionicons name="calendar-outline" size={15} color={colors.accentGold} />
                  <Text style={[styles.luxuryToolText, { color: colors.textPrimary }]}>
                    {t('homeTools.calendar')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => stackNavigation.navigate('GoldenHour')}
                  style={({ pressed }) => [
                    styles.luxuryToolChip,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderSubtle,
                    },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('homeTools.goldenHour')}
                >
                  <Ionicons name="sunny-outline" size={15} color={colors.accentGold} />
                  <Text style={[styles.luxuryToolText, { color: colors.textPrimary }]}>
                    {t('homeTools.goldenHour')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => stackNavigation.navigate('WeatherJournal')}
                  style={({ pressed }) => [
                    styles.luxuryToolChip,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderSubtle,
                    },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('homeTools.journal')}
                >
                  <Ionicons name="book-outline" size={15} color={colors.accentGold} />
                  <Text style={[styles.luxuryToolText, { color: colors.textPrimary }]}>
                    {t('homeTools.journal')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => stackNavigation.navigate('FamilyDashboard')}
                  style={({ pressed }) => [
                    styles.luxuryToolChip,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderSubtle,
                    },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('homeTools.family')}
                >
                  <Ionicons name="people-outline" size={15} color={colors.accentGold} />
                  <Text style={[styles.luxuryToolText, { color: colors.textPrimary }]}>
                    {t('homeTools.family')}
                  </Text>
                </Pressable>
              </ScrollView>

              <PersonaSelectorStrip
                selectedPersona={persona}
                onSelectPersona={setPersona}
                onOpenCustomize={() => setCustomizeModalVisible(true)}
              />

              {cards
                .filter((card) => card.visible)
                .map((card) => renderSectionById(card.id))}

              <Text style={[styles.attributionText, { color: colors.textMuted }]}>
                {t('common.attribution')}
              </Text>
            </>
          )}
        </Animated.View>
      </ScrollView>

      <CitySearchModal
        visible={searchModalVisible}
        onClose={() => setSearchModalVisible(false)}
        onSelectCity={(city) => void selectCity(city)}
        onUseCurrentLocation={() => void loadCurrentLocationWeather()}
      />

      <CustomizeHomepageModal
        visible={customizeModalVisible}
        cards={cards}
        onClose={() => setCustomizeModalVisible(false)}
        onMoveCard={moveCard}
        onToggleCard={toggleCardVisibility}
        onResetLayout={resetCardLayout}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  scrollContent: {
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  contentInner: {
    width: '100%',
    maxWidth: 520,
  },
  quickHubRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  quickHubCard: {
    flex: 1,
  },
  quickHubInner: {
    flexGrow: 1,
    minHeight: 74,
  },
  quickHubContent: {
    justifyContent: 'center',
  },
  assistantBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  assistantIcon: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  assistantTextGroup: {
    flex: 1,
  },
  assistantTitle: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  assistantSubtitle: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    lineHeight: 16,
  },
  luxuryToolsWrap: {
    marginBottom: SPACING.md,
  },
  luxuryToolsScroll: {
    gap: SPACING.xs,
    paddingRight: SPACING.xs,
  },
  luxuryToolChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 2,
    gap: 6,
  },
  luxuryToolText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  attributionText: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.8,
  },
});
