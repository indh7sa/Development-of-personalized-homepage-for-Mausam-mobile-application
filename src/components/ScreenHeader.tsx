import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { IoniconName } from '../types/weather';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  icon?: IoniconName;
}

/**
 * Consistent top screen header for secondary tab screens.
 */
export function ScreenHeader({ title, subtitle, icon }: ScreenHeaderProps) {
  const { colors, gradients } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        {icon ? (
          <LinearGradient
            colors={gradients.accentPill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconBadge}
          >
            <Ionicons name={icon} size={18} color={colors.textOnAccent} />
          </LinearGradient>
        ) : null}

        <View style={styles.textGroup}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  textGroup: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.2,
    lineHeight: 28,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    lineHeight: 18,
  },
});
