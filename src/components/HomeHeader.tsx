import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import type { IoniconName } from '../types/weather';

interface HomeHeaderProps {
  locationName: string;
  regionLabel: string;
  locationSource?: 'gps' | 'search';
  showFavoriteButton?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  onAssistantPress?: () => void;
  onLocationPress?: () => void;
  onSearchPress?: () => void;
  onNotificationsPress?: () => void;
}

interface HeaderIconButtonProps {
  icon: IoniconName;
  accessibilityLabel: string;
  showDot?: boolean;
  onPress?: () => void;
}

function HeaderIconButton({
  icon,
  accessibilityLabel,
  showDot = false,
  onPress,
}: HeaderIconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.iconButton, pressed && styles.iconButtonPressed]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={icon} size={19} color={COLORS.textPrimary} />
      {showDot ? <View style={styles.notificationDot} /> : null}
    </Pressable>
  );
}

/**
 * Top navigation header displaying the MAUSAM logo, current location, and quick action icons.
 */
export function HomeHeader({
  locationName,
  regionLabel,
  locationSource,
  showFavoriteButton = false,
  isFavorite = false,
  onToggleFavorite,
  onAssistantPress,
  onLocationPress,
  onSearchPress,
  onNotificationsPress,
}: HomeHeaderProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.leftColumn}>
        <View style={styles.brandRow}>
          <LinearGradient
            colors={GRADIENTS.accentPill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoMark}
          >
            <View style={styles.logoInnerDot} />
          </LinearGradient>
          <Text style={styles.brandText}>{t('common.appName')}</Text>
        </View>

        <Pressable
          onPress={onLocationPress ?? onSearchPress}
          style={({ pressed }) => [styles.locationRow, pressed && styles.iconButtonPressed]}
          accessibilityRole="button"
          accessibilityLabel={t('header.changeLocationA11y')}
        >
          <Ionicons
            name={locationSource === 'gps' ? 'navigate' : 'location-sharp'}
            size={13}
            color={COLORS.accentBlue}
          />
          <Text style={styles.locationText} numberOfLines={1}>
            {regionLabel ? `${locationName}, ${regionLabel}` : locationName}
          </Text>
          <Ionicons name="chevron-down" size={13} color={COLORS.textMuted} style={styles.chevron} />
        </Pressable>
      </View>

      <View style={styles.actionsRow}>
        {onAssistantPress ? (
          <HeaderIconButton
            icon="sparkles-outline"
            accessibilityLabel={t('assistant.title')}
            onPress={onAssistantPress}
          />
        ) : null}
        {showFavoriteButton && onToggleFavorite ? (
          <HeaderIconButton
            icon={isFavorite ? 'heart' : 'heart-outline'}
            accessibilityLabel={
              isFavorite ? t('favorites.removeA11y') : t('favorites.addA11y')
            }
            onPress={onToggleFavorite}
          />
        ) : null}
        <HeaderIconButton
          icon="search-outline"
          accessibilityLabel={t('header.searchLocationA11y')}
          onPress={onSearchPress}
        />
        <HeaderIconButton
          icon="notifications-outline"
          accessibilityLabel={t('header.notificationsA11y')}
          showDot
          onPress={onNotificationsPress}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  leftColumn: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xxs,
  },
  logoMark: {
    width: 22,
    height: 22,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.xs,
  },
  logoInnerDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundPrimary,
  },
  brandText: {
    ...TYPOGRAPHY.brandHeader,
    color: COLORS.textPrimary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xxs,
    flexShrink: 1,
    lineHeight: 18,
  },
  chevron: {
    marginLeft: 3,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: RADII.full,
    backgroundColor: COLORS.accentPurple,
    borderWidth: 1,
    borderColor: COLORS.backgroundSecondary,
  },
});
