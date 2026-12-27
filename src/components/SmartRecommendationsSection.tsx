import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { RecommendationItem } from '../types/weather';
import { GlassCard } from './GlassCard';
import { SectionHeader } from './SectionHeader';

interface SmartRecommendationsSectionProps {
  items: RecommendationItem[];
  personaLabel?: string;
}

/**
 * 2-column grid of persona-adapted recommendations distinguishing live weather guidance from general tips.
 */
export function SmartRecommendationsSection({
  items,
  personaLabel,
}: SmartRecommendationsSectionProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('recommendations.sectionTitle')}
        subtitle={
          personaLabel ? t('recommendations.tailoredFor', { persona: personaLabel }) : undefined
        }
        icon="compass-outline"
      />

      <View style={styles.grid}>
        {items.map((item) => {
          const isGeneral = item.basis === 'general';
          const badgeLabel =
            item.basisLabel ??
            (isGeneral
              ? t('recommendations.generalAdvice')
              : t('recommendations.weatherDriven'));

          return (
            <View key={item.id} style={styles.gridCell}>
              <GlassCard
                accent={isGeneral ? 'purple' : 'none'}
                style={styles.card}
                padding={SPACING.sm + 2}
              >
                <View style={styles.cardTop}>
                  <View
                    style={[
                      styles.iconContainer,
                      {
                        backgroundColor: `${item.accentColor}22`,
                        borderColor: `${item.accentColor}44`,
                      },
                    ]}
                  >
                    <Ionicons name={item.icon} size={18} color={item.accentColor} />
                  </View>
                  <Text style={[styles.categoryLabel, { color: colors.textMuted }]} numberOfLines={2}>
                    {item.category}
                  </Text>
                </View>

                <Text style={[styles.titleText, { color: colors.textPrimary }]} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={[styles.detailText, { color: colors.textSecondary }]} numberOfLines={4}>
                  {item.detail}
                </Text>

                <View
                  style={[
                    styles.basisPill,
                    isGeneral
                      ? {
                          backgroundColor: colors.tintSecondary,
                          borderColor: colors.borderPurple,
                        }
                      : {
                          backgroundColor: colors.tintPrimary,
                          borderColor: colors.borderAccent,
                        },
                  ]}
                >
                  <Text
                    style={[
                      styles.basisText,
                      { color: isGeneral ? colors.accentPurple : colors.accentBlue },
                    ]}
                  >
                    {badgeLabel}
                  </Text>
                </View>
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.xs,
  },
  categoryLabel: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    lineHeight: 17,
  },
  titleText: {
    ...TYPOGRAPHY.cardTitle,
    marginBottom: SPACING.xxs,
    lineHeight: 22,
  },
  detailText: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
    marginBottom: SPACING.xs,
  },
  basisPill: {
    alignSelf: 'flex-start',
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.xs,
    paddingVertical: 3,
    borderWidth: 1,
    marginTop: 'auto',
  },
  basisText: {
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 14,
  },
});
