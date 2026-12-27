import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import type { HourlyForecastItem } from '../types/weather';
import { getWeatherIconName } from '../utils/greeting';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { SectionHeader } from './SectionHeader';

interface HourlyForecastSectionProps {
  items: HourlyForecastItem[];
}

/**
 * Horizontal scrollable 24-hour forecast strip with active current-hour highlight.
 */
export function HourlyForecastSection({ items }: HourlyForecastSectionProps) {
  const { t } = useTranslation();
  const { language } = useLanguage();

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('hourly.title')}
        subtitle={t('hourly.subtitle')}
        icon="time-outline"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {items.map((slot) => {
          const iconName = getWeatherIconName(slot.condition, slot.isDay);
          const isCurrent = Boolean(slot.isCurrent);
          const precipStr = formatLocalizedNumber(slot.precipitationChance, language);
          const tempStr = formatLocalizedNumber(slot.temperature, language);

          return (
            <View
              key={slot.id}
              style={[styles.hourCardOuter, isCurrent && styles.hourCardActiveBorder]}
            >
              <LinearGradient
                colors={isCurrent ? GRADIENTS.heroCard : GRADIENTS.glassCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.4, y: 1 }}
                style={styles.hourCardInner}
              >
                <Text
                  style={[styles.timeText, isCurrent && styles.timeTextActive]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {slot.time}
                </Text>

                <Ionicons
                  name={iconName}
                  size={24}
                  color={slot.condition === 'sunny' ? COLORS.accentAmber : COLORS.accentBlue}
                  style={styles.weatherIcon}
                />

                <Text style={styles.precipText}>{precipStr}%</Text>
                <Text style={styles.tempText}>{tempStr}°</Text>
              </LinearGradient>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.xl,
  },
  scrollContent: {
    paddingRight: SPACING.md,
    gap: SPACING.xs + 2,
  },
  hourCardOuter: {
    width: 96,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    overflow: 'hidden',
    backgroundColor: COLORS.backgroundSecondary,
  },
  hourCardActiveBorder: {
    borderColor: COLORS.accentBlue,
  },
  hourCardInner: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  timeTextActive: {
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  weatherIcon: {
    marginBottom: SPACING.xs,
  },
  precipText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.accentCyan,
    marginBottom: SPACING.xs,
  },
  tempText: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    lineHeight: 24,
  },
});
