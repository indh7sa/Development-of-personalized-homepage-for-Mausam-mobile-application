import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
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
          style={({ pressed }) => [styles.addChip, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t('favorites.addCityButton')}
        >
          <Ionicons name="add" size={15} color={COLORS.accentBlue} />
          <Text style={styles.addChipText}>{t('favorites.addCityButton')}</Text>
        </Pressable>
      </View>
      <Text style={styles.sectionSubtitle}>{t('favorites.liveSnapshots')}</Text>

      {entries.length === 0 ? (
        <GlassCard padding={SPACING.md}>
          <View style={styles.emptyRow}>
            <Ionicons name="location-outline" size={20} color={COLORS.accentBlue} />
            <Text style={styles.emptyText}>{t('favorites.emptyNote')}</Text>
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
                      <Text style={styles.cityName} numberOfLines={1}>
                        {location.name}
                      </Text>
                      <Text style={styles.regionName} numberOfLines={1}>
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
                      <Ionicons name="close-circle-outline" size={18} color={COLORS.textMuted} />
                    </Pressable>
                  </View>

                  {status === 'loading' ? (
                    <View style={styles.stateRow}>
                      <ActivityIndicator size="small" color={COLORS.accentBlue} />
                    </View>
                  ) : status === 'error' || !weather ? (
                    <Pressable
                      onPress={(event) => {
                        event.stopPropagation();
                        onRetryAll();
                      }}
                      style={styles.errorRow}
                    >
                      <Ionicons name="refresh-outline" size={15} color={COLORS.accentPurple} />
                      <Text style={styles.errorText}>{t('common.retry')}</Text>
                    </Pressable>
                  ) : (
                    <View style={styles.weatherRow}>
                      <View style={styles.tempGroup}>
                        <Text style={styles.tempValue}>
                          {formatLocalizedNumber(weather.currentTemperature, language)}°
                        </Text>
                        <Text style={styles.conditionLabel} numberOfLines={1}>
                          {conditionText}
                        </Text>
                      </View>

                      <View style={styles.rightStats}>
                        <Ionicons
                          name={getWeatherIconName(weather.conditionType, weather.isDay)}
                          size={22}
                          color={
                            weather.conditionType === 'sunny'
                              ? COLORS.accentAmber
                              : COLORS.accentBlue
                          }
                        />
                        <Text style={styles.rangeText}>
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
    color: COLORS.textMuted,
    paddingHorizontal: SPACING.xxs,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  addChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    gap: 4,
    flexShrink: 0,
  },
  addChipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.accentBlue,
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
    color: COLORS.textSecondary,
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
    color: COLORS.textPrimary,
    lineHeight: 21,
  },
  regionName: {
    fontSize: 11,
    color: COLORS.textMuted,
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
    color: COLORS.accentPurple,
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
    color: COLORS.textPrimary,
    lineHeight: 28,
  },
  conditionLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  rightStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  rangeText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
});
