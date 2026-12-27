import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { GlassCard } from './GlassCard';
import { WeatherSkeleton } from './WeatherSkeleton';

type WeatherStateMode = 'loading' | 'permission_denied' | 'error';

interface WeatherStateViewProps {
  mode: WeatherStateMode;
  message?: string | null;
  onRetry?: () => void;
  onSearchCity?: () => void;
}

/**
 * Displays localized shimmer skeleton loading, denied-permission, and error/retry states.
 */
export function WeatherStateView({
  mode,
  message,
  onRetry,
  onSearchCity,
}: WeatherStateViewProps) {
  const { t } = useTranslation();
  const { colors, gradients } = useTheme();

  if (mode === 'loading') {
    return <WeatherSkeleton />;
  }

  const isDenied = mode === 'permission_denied';

  return (
    <GlassCard
      accent={isDenied ? 'purple' : 'blue'}
      style={styles.card}
      contentStyle={styles.cardContent}
      padding={SPACING.xl}
    >
      <View
        style={[
          styles.iconBadge,
          {
            backgroundColor: colors.backgroundPrimary,
            borderColor: colors.borderGlass,
          },
        ]}
      >
        <Ionicons
          name={isDenied ? 'location-outline' : 'cloud-offline-outline'}
          size={28}
          color={isDenied ? colors.accentPurple : colors.accentBlue}
        />
      </View>

      <Text style={[styles.title, { color: colors.textPrimary }]}>
        {isDenied ? t('states.permissionTitle') : t('states.errorTitle')}
      </Text>

      <Text style={[styles.description, { color: colors.textSecondary }]}>
        {message ??
          (isDenied ? t('states.permissionDefault') : t('states.errorDefault'))}
      </Text>

      <View style={styles.actionsRow}>
        {onSearchCity ? (
          <Pressable
            onPress={onSearchCity}
            style={({ pressed }) => [styles.primaryButtonWrap, pressed && styles.buttonPressed]}
            accessibilityRole="button"
            accessibilityLabel={t('states.searchCity')}
          >
            <LinearGradient
              colors={gradients.accentPill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryButton}
            >
              <Ionicons name="search-outline" size={17} color={colors.textOnAccent} />
              <Text style={[styles.primaryButtonText, { color: colors.textOnAccent }]}>
                {t('states.searchCity')}
              </Text>
            </LinearGradient>
          </Pressable>
        ) : null}

        {onRetry ? (
          <Pressable
            onPress={onRetry}
            style={({ pressed }) => [
              styles.secondaryButton,
              {
                backgroundColor: colors.backgroundPrimary,
                borderColor: colors.borderAccent,
              },
              pressed && styles.buttonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={isDenied ? t('states.allowLocation') : t('common.retry')}
          >
            <Ionicons name="refresh-outline" size={17} color={colors.textPrimary} />
            <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>
              {isDenied ? t('states.allowLocation') : t('common.retry')}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACING.md,
  },
  cardContent: {
    alignItems: 'center',
  },
  iconBadge: {
    width: 60,
    height: 60,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
    textAlign: 'center',
    marginBottom: SPACING.xs,
    lineHeight: 24,
  },
  description: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 22,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  primaryButtonWrap: {
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.xs,
  },
  primaryButtonText: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.xs,
  },
  secondaryButtonText: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
