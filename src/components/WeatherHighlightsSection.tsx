import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { WeatherHighlightItem } from '../types/weather';
import { GlassCard } from './GlassCard';
import { SectionHeader } from './SectionHeader';

interface WeatherHighlightsSectionProps {
  items: WeatherHighlightItem[];
}

/**
 * 2-column atmospheric highlight grid covering UV, humidity, wind, daylight, precipitation, and real AQI when available.
 */
export function WeatherHighlightsSection({ items }: WeatherHighlightsSectionProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('highlights.title')}
        subtitle={t('highlights.subtitle')}
        icon="analytics-outline"
      />

      <View style={styles.grid}>
        {items.map((item) => {
          const clampedProgress = Math.max(0.08, Math.min(1, item.progress));

          return (
            <View key={item.id} style={styles.gridCell}>
              <GlassCard style={styles.card} padding={SPACING.md}>
                <View style={styles.headerRow}>
                  <View style={[styles.iconPill, { backgroundColor: `${item.accentColor}20` }]}>
                    <Ionicons name={item.icon} size={16} color={item.accentColor} />
                  </View>
                  <Text style={[styles.labelText, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.label}
                  </Text>
                </View>

                <Text style={[styles.valueText, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.value}
                </Text>

                <Text style={[styles.statusText, { color: item.accentColor }]} numberOfLines={2}>
                  {item.status}
                </Text>

                <View style={[styles.progressTrack, { backgroundColor: colors.surfaceTrack }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${clampedProgress * 100}%`,
                        backgroundColor: item.accentColor,
                      },
                    ]}
                  />
                </View>

                <Text style={[styles.detailText, { color: colors.textMuted }]} numberOfLines={2}>
                  {item.detail}
                </Text>
              </GlassCard>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xxs - 2,
  },
  gridCell: {
    width: '50%',
    padding: SPACING.xxs + 2,
  },
  card: {
    flexGrow: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  iconPill: {
    width: 28,
    height: 28,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.xs,
  },
  labelText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    lineHeight: 17,
  },
  valueText: {
    fontSize: 23,
    fontWeight: '700',
    marginBottom: 2,
    lineHeight: 30,
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    marginBottom: SPACING.sm,
    lineHeight: 17,
  },
  progressTrack: {
    height: 4,
    borderRadius: RADII.full,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  progressFill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  detailText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    lineHeight: 16,
  },
});
