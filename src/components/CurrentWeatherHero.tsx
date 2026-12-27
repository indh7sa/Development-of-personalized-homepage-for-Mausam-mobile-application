import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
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
  const { colors, gradients, cardShadow } = useTheme();

  const tempStr = formatLocalizedNumber(temperature, language);
  const feelsStr = formatLocalizedNumber(feelsLike, language);
  const highStr = formatLocalizedNumber(highTemp, language);
  const lowStr = formatLocalizedNumber(lowTemp, language);

  return (
    <View
      style={[
        styles.cardOuter,
        cardShadow,
        {
          borderColor: colors.borderAccent,
          backgroundColor: colors.backgroundSecondary,
        },
      ]}
    >
      <LinearGradient
        colors={gradients.heroCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardInner}
      >
        <View style={[styles.glowOrbTop, { backgroundColor: colors.glowBlue }]} pointerEvents="none" />

        <View style={styles.topRow}>
          <View
            style={[
              styles.conditionBadge,
              {
                backgroundColor: colors.surfaceOverlay,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <View style={[styles.liveDot, { backgroundColor: colors.accentEmerald }]} />
            <Text style={[styles.conditionText, { color: colors.textPrimary }]}>
              {conditionLabel}
            </Text>
          </View>

          <View
            style={[
              styles.updatedPill,
              {
                backgroundColor: colors.surfaceOverlay,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.updatedPillText, { color: colors.textSecondary }]}>
              {updatedAtLabel}
            </Text>
          </View>
        </View>

        <View style={styles.mainRow}>
          <View style={styles.tempBlock}>
            <Text style={[styles.tempValue, { color: colors.textPrimary }]}>{tempStr}°</Text>
            <Text style={[styles.tempUnit, { color: colors.accentGold }]}>{t('hero.tempUnit')}</Text>
          </View>
          <WeatherIllustration conditionType={conditionType} isDay={isDay} />
        </View>

        <View
          style={[
            styles.metricsStrip,
            {
              backgroundColor: colors.surfaceOverlay,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <View style={styles.metricItem}>
            <Ionicons name="thermometer-outline" size={15} color={colors.accentBlue} />
            <Text style={[styles.metricText, { color: colors.textSecondary }]}>
              {t('hero.feelsLike', { temp: feelsStr })}
            </Text>
          </View>

          <View style={styles.rangeGroup}>
            <View style={styles.metricItem}>
              <Ionicons name="arrow-up-outline" size={14} color={colors.accentAmber} />
              <Text style={[styles.metricText, { color: colors.textSecondary }]}>
                {t('hero.highShort', { temp: highStr })}
              </Text>
            </View>

            <View style={styles.metricItem}>
              <Ionicons name="arrow-down-outline" size={14} color={colors.accentCyan} />
              <Text style={[styles.metricText, { color: colors.textSecondary }]}>
                {t('hero.lowShort', { temp: lowStr })}
              </Text>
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
    overflow: 'hidden',
    marginBottom: SPACING.md,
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
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 2,
    borderWidth: 1,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: RADII.full,
    marginRight: SPACING.xs,
  },
  conditionText: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  updatedPill: {
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 1,
    borderWidth: 1,
  },
  updatedPillText: {
    ...TYPOGRAPHY.caption,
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
  },
  tempUnit: {
    ...TYPOGRAPHY.sectionTitle,
    marginTop: SPACING.sm,
    marginLeft: 2,
  },
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: RADII.md,
    borderWidth: 1,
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
    lineHeight: 19,
  },
});
