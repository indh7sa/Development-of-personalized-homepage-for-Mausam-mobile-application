import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { RADII } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { WeatherConditionType } from '../types/weather';

interface AnimatedWeatherBackgroundProps {
  conditionType?: WeatherConditionType;
  isDay?: boolean;
}

const RAIN_DROPS = [
  { left: '14%', height: 18 },
  { left: '29%', height: 22 },
  { left: '47%', height: 20 },
  { left: '66%', height: 24 },
  { left: '84%', height: 18 },
] as const;

const STARS = [
  { top: 38, left: '20%', size: 2.5 },
  { top: 72, left: '46%', size: 2 },
  { top: 48, left: '74%', size: 2.5 },
  { top: 106, left: '86%', size: 2 },
] as const;

/**
 * Whisper-quiet obsidian and silver/gold atmospheric backdrop free of flashy animations.
 */
export function AnimatedWeatherBackground({
  conditionType = 'partly-cloudy',
  isDay = true,
}: AnimatedWeatherBackgroundProps) {
  const { isDark, colors } = useTheme();
  const [pulseAnim] = useState(() => new Animated.Value(0));
  const [driftAnim] = useState(() => new Animated.Value(0));
  const [dropAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const driftLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(driftAnim, {
          toValue: 1,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(driftAnim, {
          toValue: 0,
          duration: 8000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const dropLoop = Animated.loop(
      Animated.timing(dropAnim, {
        toValue: 1,
        duration: conditionType === 'snow' ? 3800 : 1900,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    pulseLoop.start();
    driftLoop.start();
    if (conditionType === 'rain' || conditionType === 'storm' || conditionType === 'snow') {
      dropLoop.start();
    }

    return () => {
      pulseLoop.stop();
      driftLoop.stop();
      dropLoop.stop();
    };
  }, [conditionType, driftAnim, dropAnim, pulseAnim]);

  const topOrbScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const driftX = driftAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-12, 14],
  });

  const precipY = dropAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-30, 220],
  });

  const precipOpacity = dropAnim.interpolate({
    inputRange: [0, 0.25, 0.8, 1],
    outputRange: [0, 0.28, 0.22, 0],
  });

  const isSunny = conditionType === 'sunny';
  const isNight = !isDay || conditionType === 'clear-night';
  const isRainOrStorm = conditionType === 'rain' || conditionType === 'storm';

  const topGlowColor = isSunny
    ? isDark
      ? 'rgba(212, 175, 112, 0.08)'
      : 'rgba(158, 123, 59, 0.08)'
    : isRainOrStorm
      ? isDark
        ? 'rgba(197, 203, 212, 0.06)'
        : 'rgba(91, 98, 110, 0.06)'
      : colors.glowBlue;

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View
        style={[
          styles.topOrb,
          { backgroundColor: topGlowColor, transform: [{ scale: topOrbScale }] },
        ]}
      />
      <Animated.View
        style={[
          styles.bottomOrb,
          { backgroundColor: colors.glowPurple, transform: [{ translateX: driftX }] },
        ]}
      />

      {conditionType === 'cloudy' ||
      conditionType === 'partly-cloudy' ||
      conditionType === 'fog' ? (
        <Animated.View
          style={[
            styles.cloudBand,
            {
              backgroundColor: isDark
                ? 'rgba(197, 203, 212, 0.035)'
                : 'rgba(91, 98, 110, 0.04)',
              transform: [{ translateX: driftX }],
            },
          ]}
        />
      ) : null}

      {isNight && isDark
        ? STARS.map((star, index) => (
            <Animated.View
              key={`star-${index}`}
              style={[
                styles.star,
                {
                  top: star.top,
                  left: star.left,
                  width: star.size,
                  height: star.size,
                  backgroundColor: colors.accentSilver,
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: index % 2 === 0 ? [0.2, 0.55] : [0.5, 0.15],
                  }),
                },
              ]}
            />
          ))
        : null}

      {isRainOrStorm || conditionType === 'snow'
        ? RAIN_DROPS.map((drop, index) => (
            <Animated.View
              key={`precip-${index}`}
              style={[
                conditionType === 'snow' ? styles.snowFlake : styles.rainStreak,
                {
                  left: drop.left,
                  height: conditionType === 'snow' ? 5 : drop.height,
                  backgroundColor: colors.accentSilver,
                  opacity: precipOpacity,
                  transform: [
                    { translateY: precipY },
                    { rotate: conditionType === 'snow' ? '0deg' : '10deg' },
                  ],
                },
              ]}
            />
          ))
        : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  topOrb: {
    position: 'absolute',
    top: -120,
    right: -95,
    width: 280,
    height: 280,
    borderRadius: RADII.full,
  },
  bottomOrb: {
    position: 'absolute',
    bottom: 40,
    left: -130,
    width: 260,
    height: 260,
    borderRadius: RADII.full,
  },
  cloudBand: {
    position: 'absolute',
    top: 90,
    left: -40,
    right: -40,
    height: 100,
    borderRadius: RADII.full,
  },
  star: {
    position: 'absolute',
    borderRadius: RADII.full,
  },
  rainStreak: {
    position: 'absolute',
    top: 0,
    width: 1.5,
    borderRadius: RADII.full,
  },
  snowFlake: {
    position: 'absolute',
    top: 0,
    width: 5,
    borderRadius: RADII.full,
  },
});
