import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import type { WeatherConditionType } from '../types/weather';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { WeatherIllustration } from './WeatherIllustration';

interface CurrentWeatherHeroProps {
  temperature: number;
  conditionLabel: string;
  conditionType: WeatherConditionType;
  isDay: boolean;
  feelsLike: number;
  highTemp: number;
  lowTemp: number;
  updatedAtLabel: string;
}

/**
 * Primary hero card showcasing current live temperature, condition, high/low, and illustration.
 */
export function CurrentWeatherHero({
  temperature,
  conditionLabel,
  conditionType,
  isDay,
  feelsLike,
  highTemp,
  lowTemp,
  updatedAtLabel,
}: CurrentWeatherHeroProps) {
  const { t } = useTranslation();
  const { language } = useLanguage();

  const tempStr = formatLocalizedNumber(temperature, language);
  const feelsStr = formatLocalizedNumber(feelsLike, language);
  const highStr = formatLocalizedNumber(highTemp, language);
  const lowStr = formatLocalizedNumber(lowTemp, language);

  return (
    <View style={styles.cardOuter}>
      <LinearGradient
        colors={GRADIENTS.heroCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardInner}
      >
        <View style={styles.glowOrbTop} pointerEvents="none" />

        <View style={styles.topRow}>
          <View style={styles.conditionBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.conditionText}>{conditionLabel}</Text>
          </View>

          <View style={styles.updatedPill}>
            <Text style={styles.updatedPillText}>{updatedAtLabel}</Text>
          </View>
        </View>

        <View style={styles.mainRow}>
          <View style={styles.tempBlock}>
            <Text style={styles.tempValue}>{tempStr}°</Text>
            <Text style={styles.tempUnit}>{t('hero.tempUnit')}</Text>
          </View>
          <WeatherIllustration conditionType={conditionType} isDay={isDay} />
        </View>

        <View style={styles.metricsStrip}>
          <View style={styles.metricItem}>
            <Ionicons name="thermometer-outline" size={15} color={COLORS.accentBlue} />
            <Text style={styles.metricText}>{t('hero.feelsLike', { temp: feelsStr })}</Text>
          </View>

          <View style={styles.rangeGroup}>
            <View style={styles.metricItem}>
              <Ionicons name="arrow-up-outline" size={14} color={COLORS.accentAmber} />
              <Text style={styles.metricText}>{t('hero.highShort', { temp: highStr })}</Text>
            </View>

            <View style={styles.metricItem}>
              <Ionicons name="arrow-down-outline" size={14} color={COLORS.accentCyan} />
              <Text style={styles.metricText}>{t('hero.lowShort', { temp: lowStr })}</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  cardOuter: {
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    backgroundColor: COLORS.backgroundSecondary,
  },
  cardInner: {
    padding: SPACING.lg,
  },
  glowOrbTop: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: RADII.full,
    backgroundColor: COLORS.glowBlue,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    gap: SPACING.xs,
    flexWrap: 'wrap',
  },
  conditionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(8, 13, 27, 0.45)',
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 2,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: RADII.full,
    backgroundColor: COLORS.accentEmerald,
    marginRight: SPACING.xs,
  },
  conditionText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  updatedPill: {
    backgroundColor: 'rgba(8, 13, 27, 0.4)',
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 1,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  updatedPillText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontSize: 11,
    lineHeight: 16,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  tempBlock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tempValue: {
    ...TYPOGRAPHY.heroTemp,
    color: COLORS.textPrimary,
  },
  tempUnit: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
    marginLeft: 2,
  },
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(8, 13, 27, 0.48)',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
  },
  rangeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  metricText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
});
