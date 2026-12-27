import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { RADII, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { GlassCard } from './GlassCard';

/**
 * Animated shimmer-like loading skeleton mirroring MAUSAM's homepage card structure.
 */
export function WeatherSkeleton() {
  const { colors, isDark } = useTheme();
  const [pulse] = useState(() => new Animated.Value(0.35));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.85,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [pulse]);

  const blockBg = isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.09)';

  return (
    <Animated.View style={[styles.container, { opacity: pulse }]}>
      <GlassCard accent="blue" style={styles.heroSkeleton} padding={SPACING.lg}>
        <View style={styles.rowBetween}>
          <View style={[styles.pill, { backgroundColor: blockBg }]} />
          <View style={[styles.pillShort, { backgroundColor: blockBg }]} />
        </View>
        <View style={styles.heroCenterRow}>
          <View style={[styles.tempBlock, { backgroundColor: blockBg }]} />
          <View style={[styles.orbBlock, { backgroundColor: blockBg }]} />
        </View>
        <View style={[styles.stripBlock, { backgroundColor: blockBg }]} />
      </GlassCard>

      <GlassCard accent="purple" style={styles.bannerSkeleton} padding={SPACING.md}>
        <View style={[styles.lineWide, { backgroundColor: blockBg }]} />
        <View style={[styles.lineMedium, { backgroundColor: blockBg }]} />
      </GlassCard>

      <View style={styles.grid}>
        {[0, 1, 2, 3].map((idx) => (
          <View key={idx} style={styles.gridCell}>
            <GlassCard padding={SPACING.md}>
              <View style={[styles.circleSmall, { backgroundColor: blockBg }]} />
              <View style={[styles.lineWide, { backgroundColor: blockBg }]} />
              <View style={[styles.lineShort, { backgroundColor: blockBg }]} />
            </GlassCard>
          </View>
        ))}
      </View>

      <View style={styles.hourlyRow}>
        {[0, 1, 2, 3].map((idx) => (
          <View
            key={idx}
            style={[
              styles.hourlyCard,
              {
                backgroundColor: colors.backgroundSecondary,
                borderColor: colors.borderGlass,
              },
            ]}
          >
            <View style={[styles.lineShort, { backgroundColor: blockBg }]} />
            <View style={[styles.circleSmall, { backgroundColor: blockBg }]} />
            <View style={[styles.lineShort, { backgroundColor: blockBg }]} />
          </View>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.xs,
  },
  heroSkeleton: {
    marginBottom: SPACING.md,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  pill: {
    width: 118,
    height: 26,
    borderRadius: RADII.full,
  },
  pillShort: {
    width: 82,
    height: 24,
    borderRadius: RADII.full,
  },
  heroCenterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  tempBlock: {
    width: 130,
    height: 68,
    borderRadius: RADII.md,
  },
  orbBlock: {
    width: 86,
    height: 86,
    borderRadius: RADII.full,
  },
  stripBlock: {
    height: 36,
    borderRadius: RADII.md,
  },
  bannerSkeleton: {
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SPACING.xxs - 2,
    marginBottom: SPACING.md,
  },
  gridCell: {
    width: '50%',
    padding: SPACING.xxs + 2,
  },
  circleSmall: {
    width: 30,
    height: 30,
    borderRadius: RADII.full,
    marginBottom: SPACING.sm,
  },
  lineWide: {
    width: '85%',
    height: 14,
    borderRadius: RADII.sm,
    marginBottom: SPACING.xs,
  },
  lineMedium: {
    width: '62%',
    height: 12,
    borderRadius: RADII.sm,
  },
  lineShort: {
    width: '48%',
    height: 12,
    borderRadius: RADII.sm,
  },
  hourlyRow: {
    flexDirection: 'row',
    gap: SPACING.xs + 2,
  },
  hourlyCard: {
    flex: 1,
    height: 112,
    borderRadius: RADII.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
  },
});
