import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

const PLANNED_LAYERS = [
  { id: 'radar', key: 'weatherMap.layers.radar', icon: 'rainy-outline' as const },
  { id: 'temp', key: 'weatherMap.layers.temp', icon: 'thermometer-outline' as const },
  { id: 'wind', key: 'weatherMap.layers.wind', icon: 'navigate-outline' as const },
  { id: 'clouds', key: 'weatherMap.layers.clouds', icon: 'cloudy-outline' as const },
];

/**
 * Weather Map tab screen prepared for future live map/radar integration.
 */
export function WeatherMapScreen() {
  const { t } = useTranslation();

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.root}>
      <View style={styles.ambientGlow} pointerEvents="none" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentInner}>
          <ScreenHeader
            title={t('weatherMap.title')}
            subtitle={t('weatherMap.subtitle')}
            icon="map-outline"
          />

          <GlassCard accent="blue" style={styles.heroCard} padding={SPACING.xl}>
            <View style={styles.radarContainer}>
              <View style={styles.radarRingOuter}>
                <View style={styles.radarRingMiddle}>
                  <View style={styles.radarCenter}>
                    <Ionicons name="locate" size={26} color={COLORS.accentBlue} />
                  </View>
                </View>
              </View>
            </View>

            <Text style={styles.cardTitle}>{t('weatherMap.heroTitle')}</Text>
            <Text style={styles.cardDescription}>{t('weatherMap.heroDescription')}</Text>
          </GlassCard>

          <GlassCard style={styles.layersCard}>
            <Text style={styles.sectionLabel}>{t('weatherMap.supportedLayers')}</Text>
            <View style={styles.layerGrid}>
              {PLANNED_LAYERS.map((layer) => (
                <View key={layer.id} style={styles.layerChip}>
                  <Ionicons name={layer.icon} size={16} color={COLORS.accentBlue} />
                  <Text style={styles.layerText}>{t(layer.key)}</Text>
                </View>
              ))}
            </View>
          </GlassCard>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  ambientGlow: {
    position: 'absolute',
    top: -100,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: RADII.full,
    backgroundColor: COLORS.glowBlue,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  contentInner: {
    width: '100%',
    maxWidth: 520,
  },
  heroCard: {
    marginBottom: SPACING.md,
  },
  radarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  radarRingOuter: {
    width: 140,
    height: 140,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    backgroundColor: 'rgba(77, 159, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarRingMiddle: {
    width: 96,
    height: 96,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.borderPurple,
    backgroundColor: 'rgba(147, 102, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarCenter: {
    width: 52,
    height: 52,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
    lineHeight: 24,
  },
  cardDescription: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  layersCard: {
    marginBottom: SPACING.md,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 19,
  },
  layerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  layerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    gap: SPACING.xxs + 2,
  },
  layerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    lineHeight: 18,
  },
});
