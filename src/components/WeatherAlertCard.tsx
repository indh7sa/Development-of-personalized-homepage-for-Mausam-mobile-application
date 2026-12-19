import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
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

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('alerts.sectionTitle')}
        subtitle={t('alerts.sectionSubtitle')}
        icon="shield-checkmark-outline"
      />

      <View style={styles.cardOuter}>
        <LinearGradient
          colors={GRADIENTS.alertCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardInner}
        >
          <View style={styles.topRow}>
            <View style={styles.badge}>
              <Ionicons name="alert-circle" size={14} color={COLORS.accentPurple} />
              <Text style={styles.badgeText}>{alert.severity}</Text>
            </View>

            <View style={styles.timeRow}>
              <Ionicons name="time-outline" size={13} color={COLORS.textSecondary} />
              <Text style={styles.timeText}>{alert.timeWindow}</Text>
            </View>
          </View>

          <Text style={styles.title}>{alert.title}</Text>
          <Text style={styles.summary}>{alert.summary}</Text>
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
    borderColor: COLORS.borderPurple,
    backgroundColor: COLORS.backgroundSecondary,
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
    backgroundColor: 'rgba(147, 102, 255, 0.18)',
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.borderPurple,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs,
    gap: SPACING.xxs + 1,
  },
  badgeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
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
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  title: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xxs + 2,
    lineHeight: 22,
  },
  summary: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
});
