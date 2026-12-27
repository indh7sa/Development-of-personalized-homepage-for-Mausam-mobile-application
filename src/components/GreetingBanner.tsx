import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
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
  const { colors, gradients } = useTheme();

  return (
    <GlassCard accent="purple" style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.greetingLeft}>
          <LinearGradient
            colors={gradients.accentPill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconBadge}
          >
            <Ionicons name="sparkles" size={14} color={colors.textOnAccent} />
          </LinearGradient>
          <Text style={[styles.greetingText, { color: colors.textPrimary }]}>{greeting}</Text>
        </View>

        {personaLabel ? (
          <View
            style={[
              styles.personaBadge,
              {
                backgroundColor: colors.glowPurple,
                borderColor: colors.borderPurple,
              },
            ]}
          >
            <Text style={[styles.personaBadgeText, { color: colors.textPrimary }]}>
              {personaLabel}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={[styles.messageText, { color: colors.textSecondary }]}>{message}</Text>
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
    flexShrink: 1,
    lineHeight: 24,
  },
  personaBadge: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  personaBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
  },
  messageText: {
    ...TYPOGRAPHY.body,
    lineHeight: 22,
  },
});
