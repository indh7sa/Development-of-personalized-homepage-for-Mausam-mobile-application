import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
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
  const { colors, cardShadow } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.iconButton,
        cardShadow,
        {
          backgroundColor: colors.backgroundSecondary,
          borderColor: colors.borderGlass,
        },
        pressed && styles.iconButtonPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Ionicons name={icon} size={19} color={colors.textPrimary} />
      {showDot ? (
        <View
          style={[
            styles.notificationDot,
            {
              backgroundColor: colors.accentPurple,
              borderColor: colors.backgroundSecondary,
            },
          ]}
        />
      ) : null}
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
  const { colors, gradients } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.leftColumn}>
        <View style={styles.brandRow}>
          <LinearGradient
            colors={gradients.accentPill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoMark}
          >
            <View
              style={[styles.logoInnerDot, { backgroundColor: colors.backgroundPrimary }]}
            />
          </LinearGradient>
          <Text style={[styles.brandText, { color: colors.textPrimary }]}>
            {t('common.appName')}
          </Text>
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
            color={colors.accentBlue}
          />
          <Text style={[styles.locationText, { color: colors.textSecondary }]} numberOfLines={1}>
            {regionLabel ? `${locationName}, ${regionLabel}` : locationName}
          </Text>
          <Ionicons name="chevron-down" size={13} color={colors.textMuted} style={styles.chevron} />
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
  },
  brandText: {
    ...TYPOGRAPHY.brandHeader,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    ...TYPOGRAPHY.caption,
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
    borderWidth: 1,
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
    borderWidth: 1,
  },
});
