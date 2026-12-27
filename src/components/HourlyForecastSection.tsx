import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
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
  const { colors, gradients, cardShadow } = useTheme();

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
              style={[
                styles.hourCardOuter,
                cardShadow,
                {
                  borderColor: isCurrent ? colors.accentBlue : colors.borderGlass,
                  backgroundColor: colors.backgroundSecondary,
                },
              ]}
            >
              <LinearGradient
                colors={isCurrent ? gradients.heroCard : gradients.glassCard}
                start={{ x: 0, y: 0 }}
                end={{ x: 0.4, y: 1 }}
                style={styles.hourCardInner}
              >
                <Text
                  style={[
                    styles.timeText,
                    { color: isCurrent ? colors.textPrimary : colors.textSecondary },
                    isCurrent && styles.timeTextActive,
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                >
                  {slot.time}
                </Text>

                <Ionicons
                  name={iconName}
                  size={24}
                  color={slot.condition === 'sunny' ? colors.accentAmber : colors.accentBlue}
                  style={styles.weatherIcon}
                />

                <Text style={[styles.precipText, { color: colors.accentCyan }]}>{precipStr}%</Text>
                <Text style={[styles.tempText, { color: colors.textPrimary }]}>{tempStr}°</Text>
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
    overflow: 'hidden',
  },
  hourCardInner: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  timeTextActive: {
    fontWeight: '700',
  },
  weatherIcon: {
    marginBottom: SPACING.xs,
  },
  precipText: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  tempText: {
    ...TYPOGRAPHY.sectionTitle,
    lineHeight: 24,
  },
});
