import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';
import type { IoniconName } from '../types/weather';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  icon?: IoniconName;
  style?: StyleProp<ViewStyle>;
}

/**
 * Consistent section title header with optional leading icon and trailing label.
 */
export function SectionHeader({ title, subtitle, icon, style }: SectionHeaderProps) {
  return (
    <View style={[styles.row, style]}>
      <View style={styles.titleGroup}>
        {icon ? (
          <Ionicons
            name={icon}
            size={18}
            color={COLORS.accentBlue}
            style={styles.icon}
          />
        ) : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  icon: {
    marginRight: SPACING.xs,
  },
  title: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    flexShrink: 1,
    lineHeight: 24,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    flexShrink: 1,
    textAlign: 'right',
    lineHeight: 18,
  },
});
