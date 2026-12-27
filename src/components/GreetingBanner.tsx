import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { GlassCard } from './GlassCard';

interface GreetingBannerProps {
  greeting: string;
  message: string;
  personaLabel?: string;
}

/**
 * Personalized time-of-day greeting banner with persona-adapted weather guidance.
 */
export function GreetingBanner({ greeting, message, personaLabel }: GreetingBannerProps) {
  return (
    <GlassCard accent="purple" style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.greetingLeft}>
          <LinearGradient
            colors={GRADIENTS.accentPill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconBadge}
          >
            <Ionicons name="sparkles" size={14} color={COLORS.textPrimary} />
          </LinearGradient>
          <Text style={styles.greetingText}>{greeting}</Text>
        </View>

        {personaLabel ? (
          <View style={styles.personaBadge}>
            <Text style={styles.personaBadgeText}>{personaLabel}</Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.messageText}>{message}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
    gap: SPACING.xs,
    flexWrap: 'wrap',
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  iconBadge: {
    width: 26,
    height: 26,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.xs,
  },
  greetingText: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    flexShrink: 1,
    lineHeight: 24,
  },
  personaBadge: {
    backgroundColor: COLORS.glowPurple,
    borderWidth: 1,
    borderColor: COLORS.borderPurple,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  personaBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 16,
  },
  messageText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
});
