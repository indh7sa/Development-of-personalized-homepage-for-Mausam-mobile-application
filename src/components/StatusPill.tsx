import { StyleSheet, Text, View } from 'react-native';

import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';

interface StatusPillProps {
  label: string;
}

/**
 * Compact status indicator pill styled with secondary navy surface and electric accents.
 */
export function StatusPill({ label }: StatusPillProps) {
  return (
    <View style={styles.container} accessibilityRole="text">
      <View style={styles.dotOuter}>
        <View style={styles.dotInner} />
      </View>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderColor: COLORS.borderAccent,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  dotOuter: {
    width: 14,
    height: 14,
    borderRadius: RADII.full,
    backgroundColor: COLORS.glowPurple,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  dotInner: {
    width: 7,
    height: 7,
    borderRadius: RADII.full,
    backgroundColor: COLORS.accentBlue,
  },
  label: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
  },
});
