import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { GlassCard } from './GlassCard';

type WeatherStateMode = 'loading' | 'permission_denied' | 'error';

interface WeatherStateViewProps {
  mode: WeatherStateMode;
  message?: string | null;
  onRetry?: () => void;
  onSearchCity?: () => void;
}

/**
 * Displays localized loading, denied-permission, and error/retry cards in MAUSAM's theme.
 */
export function WeatherStateView({
  mode,
  message,
  onRetry,
  onSearchCity,
}: WeatherStateViewProps) {
  const { t } = useTranslation();

  if (mode === 'loading') {
    return (
      <GlassCard
        accent="blue"
        style={styles.card}
        contentStyle={styles.cardContent}
        padding={SPACING.xxl}
      >
        <ActivityIndicator size="large" color={COLORS.accentBlue} style={styles.loader} />
        <Text style={styles.title}>{t('states.loadingTitle')}</Text>
        <Text style={styles.description}>{message ?? t('states.loadingMessage')}</Text>
      </GlassCard>
    );
  }

  const isDenied = mode === 'permission_denied';

  return (
    <GlassCard
      accent={isDenied ? 'purple' : 'blue'}
      style={styles.card}
      contentStyle={styles.cardContent}
      padding={SPACING.xl}
    >
      <View style={styles.iconBadge}>
        <Ionicons
          name={isDenied ? 'location-outline' : 'cloud-offline-outline'}
          size={28}
          color={isDenied ? COLORS.accentPurple : COLORS.accentBlue}
        />
      </View>

      <Text style={styles.title}>
        {isDenied ? t('states.permissionTitle') : t('states.errorTitle')}
      </Text>

      <Text style={styles.description}>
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
              colors={GRADIENTS.accentPill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryButton}
            >
              <Ionicons name="search-outline" size={17} color={COLORS.textPrimary} />
              <Text style={styles.primaryButtonText}>{t('states.searchCity')}</Text>
            </LinearGradient>
          </Pressable>
        ) : null}

        {onRetry ? (
          <Pressable
            onPress={onRetry}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
            accessibilityRole="button"
            accessibilityLabel={isDenied ? t('states.allowLocation') : t('common.retry')}
          >
            <Ionicons name="refresh-outline" size={17} color={COLORS.textPrimary} />
            <Text style={styles.secondaryButtonText}>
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
  loader: {
    marginBottom: SPACING.md,
  },
  iconBadge: {
    width: 60,
    height: 60,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
    lineHeight: 24,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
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
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.xs,
  },
  secondaryButtonText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
