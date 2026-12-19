import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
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
                  <Text style={styles.categoryLabel} numberOfLines={2}>
                    {item.category}
                  </Text>
                </View>

                <Text style={styles.titleText} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.detailText} numberOfLines={4}>
                  {item.detail}
                </Text>

                <View
                  style={[
                    styles.basisPill,
                    isGeneral ? styles.basisPillGeneral : styles.basisPillWeather,
                  ]}
                >
                  <Text
                    style={[
                      styles.basisText,
                      isGeneral ? styles.basisTextGeneral : styles.basisTextWeather,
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
    height: '100%',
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
    color: COLORS.textMuted,
    flex: 1,
    lineHeight: 17,
  },
  titleText: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xxs,
    lineHeight: 22,
  },
  detailText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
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
  basisPillWeather: {
    backgroundColor: 'rgba(77, 159, 255, 0.14)',
    borderColor: COLORS.borderAccent,
  },
  basisPillGeneral: {
    backgroundColor: 'rgba(147, 102, 255, 0.16)',
    borderColor: COLORS.borderPurple,
  },
  basisText: {
    fontSize: 10,
    fontWeight: '600',
    lineHeight: 14,
  },
  basisTextWeather: {
    color: COLORS.accentBlue,
  },
  basisTextGeneral: {
    color: COLORS.accentPurple,
  },
});
