import type { ComponentRef, RefObject } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BOTTOM_NAV_ITEMS } from '../constants/sampleWeather';
import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import type { NavTabKey } from '../types/weather';

interface BottomNavBarProps {
  activeTab?: NavTabKey;
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
}

/**
 * Visual-only glassmorphic bottom navigation bar for Phase 2.
 * Functional tab routing will be wired in Phase 3.
 */
export function BottomNavBar({ activeTab = 'home', blurTarget }: BottomNavBarProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, SPACING.sm);

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={styles.pillContainer}>
        <BlurView
          tint="dark"
          intensity={Platform.OS === 'ios' ? 45 : 32}
          blurMethod={Platform.OS === 'android' ? 'dimezisBlurViewSdk31Plus' : undefined}
          blurTarget={Platform.OS === 'android' ? blurTarget : undefined}
          style={styles.blurOverlay}
        >
          <View style={styles.navRow} accessibilityRole="tablist">
            {BOTTOM_NAV_ITEMS.map((item) => {
              const isActive = item.key === activeTab;

              return (
                <View
                  key={item.key}
                  style={styles.navItem}
                  accessible
                  accessibilityRole="tab"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected: isActive }}
                >
                  {isActive ? (
                    <LinearGradient
                      colors={GRADIENTS.accentPill}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.activePill}
                    >
                      <Ionicons name={item.activeIcon} size={18} color={COLORS.textPrimary} />
                      <Text style={styles.activeLabel}>{item.label}</Text>
                    </LinearGradient>
                  ) : (
                    <View style={styles.inactiveItem}>
                      <Ionicons name={item.icon} size={20} color={COLORS.textMuted} />
                      <Text style={styles.inactiveLabel}>{item.label}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </BlurView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    alignItems: 'center',
  },
  pillContainer: {
    width: '100%',
    maxWidth: 460,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    overflow: 'hidden',
    backgroundColor: Platform.OS === 'android' ? COLORS.surfaceNavAndroid : COLORS.surfaceNavIOS,
  },
  blurOverlay: {
    width: '100%',
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 2,
    gap: SPACING.xxs + 2,
  },
  activeLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  inactiveItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxs,
    gap: 2,
  },
  inactiveLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
});
