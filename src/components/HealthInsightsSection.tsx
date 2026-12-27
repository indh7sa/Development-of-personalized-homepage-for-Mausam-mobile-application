import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { HealthInsightItem } from '../utils/personalization';
import { GlassCard } from './GlassCard';
import { SectionHeader } from './SectionHeader';

interface HealthInsightsSectionProps {
  items: HealthInsightItem[];
}

/**
 * Displays real Open-Meteo AQI respiratory, UV skin protection, humidity comfort, and interest insights.
 */
export function HealthInsightsSection({ items }: HealthInsightsSectionProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('healthInsights.sectionTitle')}
        subtitle={t('healthInsights.sectionSubtitle')}
        icon="medkit-outline"
      />

      <GlassCard padding={SPACING.md}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <View
              key={item.id}
              style={[
                styles.row,
                !isLast && [styles.rowDivider, { borderBottomColor: colors.borderSubtle }],
              ]}
            >
              <View
                style={[
                  styles.iconWrap,
                  {
                    backgroundColor: `${item.accentColor}20`,
                    borderColor: `${item.accentColor}44`,
                  },
                ]}
              >
                <Ionicons name={item.icon} size={18} color={item.accentColor} />
              </View>

              <View style={styles.content}>
                <View style={styles.topLine}>
                  <Text style={[styles.title, { color: colors.textPrimary }]}>{item.title}</Text>
                  <Text style={[styles.status, { color: item.accentColor }]}>{item.status}</Text>
                </View>
                <Text style={[styles.detail, { color: colors.textSecondary }]}>{item.detail}</Text>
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
    alignItems: 'flex-start',
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  rowDivider: {
    borderBottomWidth: 1,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
    flexWrap: 'wrap',
    marginBottom: 2,
  },
  title: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 22,
  },
  status: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    lineHeight: 18,
  },
  detail: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
});
