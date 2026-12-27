import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, GRADIENTS, RADII, SPACING } from '../constants/theme';

type GlassAccent = 'none' | 'blue' | 'purple';

interface GlassCardProps {
  children: ReactNode;
  accent?: GlassAccent;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  padding?: number;
}

const BORDER_BY_ACCENT: Record<GlassAccent, string> = {
  none: COLORS.borderGlass,
  blue: COLORS.borderAccent,
  purple: COLORS.borderPurple,
};

/**
 * Reusable glassmorphic card surface with subtle linear sheen and hairline border.
 */
export function GlassCard({
  children,
  accent = 'none',
  style,
  contentStyle,
  padding = SPACING.md,
}: GlassCardProps) {
  return (
    <View style={[styles.wrapper, { borderColor: BORDER_BY_ACCENT[accent] }, style]}>
      <LinearGradient
        colors={GRADIENTS.glassCard}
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
    backgroundColor: COLORS.backgroundSecondary,
  },
  gradient: {
    width: '100%',
    flexGrow: 1,
  },
});
