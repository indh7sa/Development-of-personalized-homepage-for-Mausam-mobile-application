import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { RADII, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

type GlassAccent = 'none' | 'blue' | 'purple';

interface GlassCardProps {
  children: ReactNode;
  accent?: GlassAccent;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  padding?: number;
}

/**
 * Reusable glassmorphic card surface with adaptive dark/light sheen, soft shadow, and border.
 */
export function GlassCard({
  children,
  accent = 'none',
  style,
  contentStyle,
  padding = SPACING.md,
}: GlassCardProps) {
  const { colors, gradients, cardShadow } = useTheme();

  const borderColor =
    accent === 'blue'
      ? colors.borderAccent
      : accent === 'purple'
        ? colors.borderPurple
        : colors.borderGlass;

  return (
    <View
      style={[
        styles.wrapper,
        cardShadow,
        {
          borderColor,
          backgroundColor: colors.backgroundSecondary,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={gradients.glassCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { padding }, contentStyle]}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gradient: {
    width: '100%',
    flexGrow: 1,
  },
});
