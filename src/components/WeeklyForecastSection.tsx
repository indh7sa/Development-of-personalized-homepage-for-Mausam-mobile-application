import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import type { DailyForecastItem } from '../types/weather';
import { getWeatherIconName } from '../utils/greeting';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { GlassCard } from './GlassCard';
import { SectionHeader } from './SectionHeader';

interface WeeklyForecastSectionProps {
  items: DailyForecastItem[];
}

/**
 * 7-day forecast card with localized day/date labels and temperature range bars.
 */
export function WeeklyForecastSection({ items }: WeeklyForecastSectionProps) {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors, gradients } = useTheme();

  const minWeekTemp = Math.min(...items.map((item) => item.lowTemp));
  const maxWeekTemp = Math.max(...items.map((item) => item.highTemp));
  const span = Math.max(1, maxWeekTemp - minWeekTemp);

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('weekly.title')}
        subtitle={t('weekly.subtitle')}
        icon="calendar-outline"
      />

      <GlassCard padding={SPACING.md}>
        {items.map((dayItem, index) => {
          const leftPercent = ((dayItem.lowTemp - minWeekTemp) / span) * 100;
          const widthPercent = Math.max(
            14,
            ((dayItem.highTemp - dayItem.lowTemp) / span) * 100,
          );
          const isLast = index === items.length - 1;
          const iconName = getWeatherIconName(dayItem.condition);

          return (
            <View
              key={dayItem.id}
              style={[
                styles.row,
                !isLast && [styles.rowDivider, { borderBottomColor: colors.borderSubtle }],
              ]}
            >
              <View style={styles.dayColumn}>
                <Text
                  style={[
                    styles.dayText,
                    { color: index === 0 ? colors.accentBlue : colors.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {dayItem.day}
                </Text>
                <Text style={[styles.dateText, { color: colors.textMuted }]} numberOfLines={1}>
                  {dayItem.dateLabel}
                </Text>
              </View>

              <View style={styles.conditionColumn}>
                <Ionicons
                  name={iconName}
                  size={20}
                  color={dayItem.condition === 'sunny' ? colors.accentAmber : colors.accentBlue}
                />
                {dayItem.precipitationChance >= 20 ? (
                  <Text style={[styles.precipText, { color: colors.accentCyan }]}>
                    {formatLocalizedNumber(dayItem.precipitationChance, language)}%
                  </Text>
                ) : null}
              </View>

              <View style={styles.rangeColumn}>
                <Text style={[styles.lowText, { color: colors.textMuted }]}>
                  {formatLocalizedNumber(dayItem.lowTemp, language)}°
                </Text>
                <View style={[styles.barTrack, { backgroundColor: colors.surfaceTrack }]}>
                  <LinearGradient
                    colors={gradients.tempRange}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={[
                      styles.barFill,
                      {
                        left: `${leftPercent}%`,
                        width: `${Math.min(100 - leftPercent, widthPercent)}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.highText, { color: colors.textPrimary }]}>
                  {formatLocalizedNumber(dayItem.highTemp, language)}°
                </Text>
              </View>
            </View>
          );
        })}
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  rowDivider: {
    borderBottomWidth: 1,
  },
  dayColumn: {
    width: 78,
    paddingRight: SPACING.xxs,
  },
  dayText: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 22,
  },
  dateText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    lineHeight: 16,
  },
  conditionColumn: {
    minWidth: 56,
    paddingRight: SPACING.xxs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
  },
  precipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  rangeColumn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  lowText: {
    ...TYPOGRAPHY.label,
    minWidth: 34,
    textAlign: 'right',
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  barFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: RADII.full,
  },
  highText: {
    ...TYPOGRAPHY.label,
    minWidth: 34,
    textAlign: 'left',
  },
});
