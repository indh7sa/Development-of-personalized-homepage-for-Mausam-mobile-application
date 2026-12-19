import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '../components/ScreenContainer';
import { StatusPill } from '../components/StatusPill';
import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

/**
 * Initial Phase 1 landing screen for MAUSAM.
 */
export function WelcomeScreen() {
  return (
    <ScreenContainer style={styles.container}>
      {/* Subtle atmospheric background accents */}
      <View style={styles.ambientTop} pointerEvents="none" />
      <View style={styles.ambientBottom} pointerEvents="none" />

      <View style={styles.heroCard}>
        <View style={styles.emblemWrapper}>
          <View style={styles.emblemPurpleOrb} />
          <View style={styles.emblemBlueOrb} />
        </View>

        <Text style={styles.brandTitle}>MAUSAM</Text>
        <Text style={styles.subtitle}>Personalized Weather Experience</Text>

        <View style={styles.divider} />

        <StatusPill label="Phase 1 Setup Complete" />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    overflow: 'hidden',
  },
  ambientTop: {
    position: 'absolute',
    top: -120,
    right: -90,
    width: 280,
    height: 280,
    borderRadius: RADII.full,
    backgroundColor: COLORS.glowBlue,
  },
  ambientBottom: {
    position: 'absolute',
    bottom: -140,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: RADII.full,
    backgroundColor: COLORS.glowPurple,
  },
  heroCard: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xxl,
  },
  emblemWrapper: {
    width: 64,
    height: 64,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  emblemBlueOrb: {
    width: 22,
    height: 22,
    borderRadius: RADII.full,
    backgroundColor: COLORS.accentBlue,
    transform: [{ translateX: -4 }, { translateY: 3 }],
  },
  emblemPurpleOrb: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: RADII.full,
    backgroundColor: COLORS.accentPurple,
    opacity: 0.85,
    transform: [{ translateX: 7 }, { translateY: -5 }],
  },
  brandTitle: {
    ...TYPOGRAPHY.heroTitle,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  divider: {
    width: 48,
    height: 2,
    borderRadius: RADII.full,
    backgroundColor: COLORS.accentPurple,
    opacity: 0.65,
    marginVertical: SPACING.lg,
  },
});
