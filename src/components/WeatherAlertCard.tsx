import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { WeatherAlertItem } from '../types/weather';
import { SectionHeader } from './SectionHeader';

interface WeatherAlertCardProps {
  alert: WeatherAlertItem;
}

/**
 * Highlighted advisory card presenting forecast-driven weather alert details clearly.
 */
export function WeatherAlertCard({ alert }: WeatherAlertCardProps) {
  const { t } = useTranslation();
  const { colors, gradients, cardShadow } = useTheme();

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('alerts.sectionTitle')}
        subtitle={t('alerts.sectionSubtitle')}
        icon="shield-checkmark-outline"
      />

      <View
        style={[
          styles.cardOuter,
          cardShadow,
          {
            borderColor: colors.borderPurple,
            backgroundColor: colors.backgroundSecondary,
          },
        ]}
      >
        <LinearGradient
          colors={gradients.alertCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardInner}
        >
          <View style={styles.topRow}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: colors.tintSecondary,
                  borderColor: colors.borderPurple,
                },
              ]}
            >
              <Ionicons name="alert-circle" size={14} color={colors.accentPurple} />
              <Text style={[styles.badgeText, { color: colors.textPrimary }]}>
                {alert.severity}
              </Text>
            </View>

            <View style={styles.timeRow}>
              <Ionicons name="time-outline" size={13} color={colors.textSecondary} />
              <Text style={[styles.timeText, { color: colors.textSecondary }]}>
                {alert.timeWindow}
              </Text>
            </View>
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>{alert.title}</Text>
          <Text style={[styles.summary, { color: colors.textSecondary }]}>{alert.summary}</Text>
        </LinearGradient>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.lg,
  },
  cardOuter: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardInner: {
    padding: SPACING.md + 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.full,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    gap: SPACING.xxs + 1,
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    lineHeight: 17,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xxs,
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    lineHeight: 17,
  },
  title: {
    ...TYPOGRAPHY.cardTitle,
    marginBottom: SPACING.xxs + 2,
    lineHeight: 22,
  },
  summary: {
    ...TYPOGRAPHY.body,
    lineHeight: 22,
  },
});
