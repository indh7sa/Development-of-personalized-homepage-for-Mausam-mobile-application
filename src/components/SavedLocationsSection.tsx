import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import type { SavedLocationWeatherEntry } from '../hooks/useSavedLocationsWeather';
import type { FavoriteLocationItem } from '../types/user';
import { getWeatherIconName } from '../utils/greeting';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { interpretWeatherCode } from '../utils/weatherCodes';
import { GlassCard } from './GlassCard';
import { SectionHeader } from './SectionHeader';

interface SavedLocationsSectionProps {
  entries: SavedLocationWeatherEntry[];
  activeLatitude?: number;
  activeLongitude?: number;
  onSelectLocation: (location: FavoriteLocationItem) => void;
  onRemoveLocation: (locationId: string) => void;
  onAddLocation: () => void;
  onRetryAll: () => void;
}

/**
 * Horizontal live weather cards for saved guest/cloud locations with add, select, remove, and retry actions.
 */
export function SavedLocationsSection({
  entries,
  activeLatitude,
  activeLongitude,
  onSelectLocation,
  onRemoveLocation,
  onAddLocation,
  onRetryAll,
}: SavedLocationsSectionProps) {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <View style={styles.headerWrap}>
        <SectionHeader
          title={t('favorites.savedCities')}
          icon="bookmarks-outline"
          style={styles.headerLeft}
        />
        <Pressable
          onPress={onAddLocation}
          style={({ pressed }) => [
            styles.addChip,
            {
              backgroundColor: colors.backgroundSecondary,
              borderColor: colors.borderAccent,
            },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('favorites.addCityButton')}
        >
          <Ionicons name="add" size={15} color={colors.accentBlue} />
          <Text style={[styles.addChipText, { color: colors.accentBlue }]}>
            {t('favorites.addCityButton')}
          </Text>
        </Pressable>
      </View>
      <Text style={[styles.sectionSubtitle, { color: colors.textMuted }]}>
        {t('favorites.liveSnapshots')}
      </Text>

      {entries.length === 0 ? (
        <GlassCard padding={SPACING.md}>
          <View style={styles.emptyRow}>
            <Ionicons name="location-outline" size={20} color={colors.accentBlue} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {t('favorites.emptyNote')}
            </Text>
          </View>
        </GlassCard>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {entries.map((entry) => {
            const { location, status, weather } = entry;
            const isActive =
              typeof activeLatitude === 'number' &&
              typeof activeLongitude === 'number' &&
              Math.abs(activeLatitude - location.latitude) < 0.01 &&
              Math.abs(activeLongitude - location.longitude) < 0.01;

            const conditionText = weather
              ? interpretWeatherCode(weather.weatherCode, weather.isDay, t).label
              : '';

            return (
              <Pressable
                key={location.id}
                onPress={() => onSelectLocation(location)}
                style={({ pressed }) => [styles.cardWrap, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={location.name}
              >
                <GlassCard
                  accent={isActive ? 'blue' : 'none'}
                  style={styles.card}
                  padding={SPACING.sm + 2}
                >
                  <View style={styles.cardTop}>
                    <View style={styles.cityGroup}>
                      <Text style={[styles.cityName, { color: colors.textPrimary }]} numberOfLines={1}>
                        {location.name}
                      </Text>
                      <Text style={[styles.regionName, { color: colors.textMuted }]} numberOfLines={1}>
                        {location.region}
                      </Text>
                    </View>

                    <Pressable
                      onPress={(event) => {
                        event.stopPropagation();
                        onRemoveLocation(location.id);
                      }}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={t('favorites.removeA11y')}
                    >
                      <Ionicons name="close-circle-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>

                  {status === 'loading' ? (
                    <View style={styles.stateRow}>
                      <ActivityIndicator size="small" color={colors.accentBlue} />
                    </View>
                  ) : status === 'error' || !weather ? (
                    <Pressable
                      onPress={(event) => {
                        event.stopPropagation();
                        onRetryAll();
                      }}
                      style={styles.errorRow}
                    >
                      <Ionicons name="refresh-outline" size={15} color={colors.accentPurple} />
                      <Text style={[styles.errorText, { color: colors.accentPurple }]}>
                        {t('common.retry')}
                      </Text>
                    </Pressable>
                  ) : (
                    <View style={styles.weatherRow}>
                      <View style={styles.tempGroup}>
                        <Text style={[styles.tempValue, { color: colors.textPrimary }]}>
                          {formatLocalizedNumber(weather.currentTemperature, language)}°
                        </Text>
                        <Text
                          style={[styles.conditionLabel, { color: colors.textSecondary }]}
                          numberOfLines={1}
                        >
                          {conditionText}
                        </Text>
                      </View>

                      <View style={styles.rightStats}>
                        <Ionicons
                          name={getWeatherIconName(weather.conditionType, weather.isDay)}
                          size={22}
                          color={
                            weather.conditionType === 'sunny'
                              ? colors.accentAmber
                              : colors.accentBlue
                          }
                        />
                        <Text style={[styles.rangeText, { color: colors.textMuted }]}>
                          {formatLocalizedNumber(weather.highTemp, language)}° /{' '}
                          {formatLocalizedNumber(weather.lowTemp, language)}°
                        </Text>
                      </View>
                    </View>
                  )}
                </GlassCard>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.xl,
  },
  headerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
    marginBottom: 2,
  },
  headerLeft: {
    flex: 1,
    marginBottom: 0,
  },
  sectionSubtitle: {
    ...TYPOGRAPHY.caption,
    paddingHorizontal: SPACING.xxs,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    gap: 4,
    flexShrink: 0,
  },
  addChipText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    lineHeight: 16,
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  emptyText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    lineHeight: 18,
  },
  scrollContent: {
    gap: SPACING.sm,
    paddingRight: SPACING.md,
  },
  cardWrap: {
    width: 192,
  },
  card: {
    minHeight: 112,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    gap: SPACING.xs,
  },
  cityGroup: {
    flex: 1,
  },
  cityName: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 21,
  },
  regionName: {
    fontSize: 11,
    lineHeight: 15,
  },
  stateRow: {
    paddingVertical: SPACING.sm,
    alignItems: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: SPACING.xs,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  weatherRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  tempGroup: {
    flex: 1,
    marginRight: SPACING.xs,
  },
  tempValue: {
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 28,
  },
  conditionLabel: {
    fontSize: 11,
    lineHeight: 16,
  },
  rightStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  rangeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
