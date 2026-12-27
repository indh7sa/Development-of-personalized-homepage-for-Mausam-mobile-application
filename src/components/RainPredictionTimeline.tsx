import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import type { HourlyForecastItem } from '../types/weather';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { GlassCard } from './GlassCard';
import { SectionHeader } from './SectionHeader';

interface RainPredictionTimelineProps {
  items: HourlyForecastItem[];
}

/**
 * Compact hourly rain probability and expected rainfall (mm) timeline powered by Open-Meteo hourly data.
 */
export function RainPredictionTimeline({ items }: RainPredictionTimelineProps) {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors, gradients } = useTheme();

  if (items.length === 0) {
    return (
      <View style={styles.section}>
        <SectionHeader
          title={t('rainTimeline.title')}
          subtitle={t('rainTimeline.subtitle')}
          icon="rainy-outline"
        />
        <GlassCard padding={SPACING.md}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('rainTimeline.unavailable')}
          </Text>
        </GlassCard>
      </View>
    );
  }

  const timelineSlots = items.slice(0, 12);
  const peakChance = Math.max(...timelineSlots.map((slot) => slot.precipitationChance));
  const hasMmData = timelineSlots.some((slot) => typeof slot.precipitationMm === 'number');
  const totalMm = hasMmData
    ? Number(
        timelineSlots
          .reduce((acc, slot) => acc + (slot.precipitationMm ?? 0), 0)
          .toFixed(1),
      )
    : null;

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('rainTimeline.title')}
        subtitle={t('rainTimeline.peakLabel', {
          percent: formatLocalizedNumber(peakChance, language),
        })}
        icon="rainy-outline"
      />

      <GlassCard padding={SPACING.md}>
        <View
          style={[
            styles.summaryRow,
            {
              backgroundColor: colors.surfaceOverlay,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <View style={styles.summaryItem}>
            <Ionicons name="umbrella-outline" size={15} color={colors.accentBlue} />
            <Text style={[styles.summaryText, { color: colors.textPrimary }]}>
              {peakChance >= 35
                ? t('rainTimeline.wetWindowNote', {
                    percent: formatLocalizedNumber(peakChance, language),
                  })
                : t('rainTimeline.dryWindowNote')}
            </Text>
          </View>
          {totalMm !== null ? (
            <Text style={[styles.totalMmText, { color: colors.accentCyan }]}>
              {t('rainTimeline.expectedTotal', {
                mm: formatLocalizedNumber(totalMm, language, {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                }),
              })}
            </Text>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.barsRow}
        >
          {timelineSlots.map((slot) => {
            const pct = Math.max(0, Math.min(100, slot.precipitationChance));
            const fillHeightPct = Math.max(8, pct);
            const mmLabel =
              typeof slot.precipitationMm === 'number'
                ? `${formatLocalizedNumber(slot.precipitationMm, language, {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}`
                : '--';

            return (
              <View key={slot.id} style={styles.barColumn}>
                <Text style={[styles.pctLabel, { color: colors.textPrimary }]}>
                  {formatLocalizedNumber(pct, language)}%
                </Text>

                <View style={[styles.track, { backgroundColor: colors.surfaceTrack }]}>
                  <LinearGradient
                    colors={gradients.tempRange}
                    start={{ x: 0.5, y: 1 }}
                    end={{ x: 0.5, y: 0 }}
                    style={[
                      styles.fill,
                      {
                        height: `${fillHeightPct}%`,
                        opacity: pct === 0 ? 0.25 : 1,
                      },
                    ]}
                  />
                </View>

                <Text style={[styles.mmLabel, { color: colors.accentCyan }]} numberOfLines={1}>
                  {mmLabel} {t('rainTimeline.mmUnit')}
                </Text>
                <Text
                  style={[
                    styles.timeLabel,
                    { color: slot.isCurrent ? colors.accentBlue : colors.textMuted },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.78}
                >
                  {slot.time}
                </Text>
              </View>
            );
          })}
        </ScrollView>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.xl,
  },
  emptyText: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    lineHeight: 18,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs + 2,
    marginBottom: SPACING.md,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  summaryText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    flexShrink: 1,
    lineHeight: 18,
  },
  totalMmText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    lineHeight: 18,
  },
  barsRow: {
    gap: SPACING.sm,
    paddingRight: SPACING.xs,
  },
  barColumn: {
    width: 52,
    alignItems: 'center',
  },
  pctLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
    lineHeight: 15,
  },
  track: {
    width: 14,
    height: 64,
    borderRadius: RADII.full,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 6,
  },
  fill: {
    width: '100%',
    borderRadius: RADII.full,
  },
  mmLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 2,
    lineHeight: 14,
  },
  timeLabel: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 16,
  },
});
