import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { RADII } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { WeatherConditionType } from '../types/weather';

interface WeatherIllustrationProps {
  conditionType?: WeatherConditionType;
  isDay?: boolean;
}

/**
 * Refined Obsidian, Champagne Gold & Platinum Silver atmospheric illustration.
 */
export function WeatherIllustration({
  conditionType = 'partly-cloudy',
  isDay = true,
}: WeatherIllustrationProps) {
  const { colors, isDark } = useTheme();
  const [floatAnim] = useState(() => new Animated.Value(0));
  const [pulseAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 4200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 3800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 3800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    floatLoop.start();
    pulseLoop.start();

    return () => {
      floatLoop.stop();
      pulseLoop.stop();
    };
  }, [floatAnim, pulseAnim]);

  const cloudTranslateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -4],
  });

  const haloScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.07],
  });

  const haloOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.22, 0.36],
  });

  const showCelestialOrb =
    conditionType === 'sunny' ||
    conditionType === 'partly-cloudy' ||
    conditionType === 'clear-night';
  const showCloud = conditionType !== 'sunny' && conditionType !== 'clear-night';
  const isNightOrb = !isDay || conditionType === 'clear-night';
  const isWetCloud = conditionType === 'rain' || conditionType === 'storm';

  // Champagne Gold sun vs. Platinum Silver moon
  const orbColors = isNightOrb
    ? (['#DCE0E6', '#8E95A0'] as const)
    : (['#E8CA8C', '#A88B52'] as const);

  const cloudColors = isWetCloud
    ? (['rgba(165, 172, 184, 0.90)', 'rgba(84, 90, 102, 0.90)'] as const)
    : isDark
      ? (['rgba(218, 223, 230, 0.92)', 'rgba(138, 145, 158, 0.88)'] as const)
      : (['rgba(225, 228, 234, 0.96)', 'rgba(176, 182, 192, 0.92)'] as const);

  const puffLeftColor = isWetCloud
    ? 'rgba(155, 162, 174, 0.92)'
    : 'rgba(208, 214, 222, 0.94)';
  const puffRightColor = isWetCloud
    ? 'rgba(136, 143, 156, 0.88)'
    : 'rgba(186, 193, 204, 0.90)';

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={`${conditionType} weather illustration`}
    >
      {showCelestialOrb ? (
        <>
          <Animated.View
            style={[
              styles.sunHalo,
              {
                backgroundColor: isNightOrb
                  ? 'rgba(197, 203, 212, 0.22)'
                  : 'rgba(212, 175, 112, 0.24)',
              },
              !showCloud && styles.centeredHalo,
              {
                transform: [{ scale: haloScale }],
                opacity: haloOpacity,
              },
            ]}
          />
          <LinearGradient
            colors={orbColors}
            start={{ x: 0.2, y: 0.1 }}
            end={{ x: 0.9, y: 0.9 }}
            style={[styles.sunOrb, !showCloud && styles.centeredOrb]}
          />
        </>
      ) : null}

      {showCloud ? (
        <Animated.View
          style={[
            styles.cloudGroup,
            !showCelestialOrb && styles.centeredCloud,
            { transform: [{ translateY: cloudTranslateY }] },
          ]}
        >
          <View style={[styles.cloudPuffLeft, { backgroundColor: puffLeftColor }]} />
          <View style={[styles.cloudPuffRight, { backgroundColor: puffRightColor }]} />
          <LinearGradient
            colors={cloudColors}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={[styles.cloudBase, { borderColor: colors.borderGlass }]}
          />
          {isWetCloud || conditionType === 'snow' ? (
            <View
              style={[
                styles.precipBadge,
                {
                  backgroundColor: colors.backgroundPrimary,
                  borderColor: colors.borderAccent,
                },
              ]}
            >
              <Ionicons
                name={
                  conditionType === 'storm'
                    ? 'flash'
                    : conditionType === 'snow'
                      ? 'snow'
                      : 'water'
                }
                size={14}
                color={conditionType === 'storm' ? colors.accentGold : colors.accentSilver}
              />
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 114,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunHalo: {
    position: 'absolute',
    top: 4,
    right: 12,
    width: 66,
    height: 66,
    borderRadius: RADII.full,
  },
  centeredHalo: {
    top: 12,
    right: 21,
    width: 72,
    height: 72,
  },
  sunOrb: {
    position: 'absolute',
    top: 14,
    right: 22,
    width: 46,
    height: 46,
    borderRadius: RADII.full,
  },
  centeredOrb: {
    top: 22,
    right: 30,
    width: 52,
    height: 52,
  },
  cloudGroup: {
    position: 'absolute',
    bottom: 10,
    left: 8,
    width: 90,
    height: 50,
  },
  centeredCloud: {
    bottom: 22,
    left: 12,
  },
  cloudPuffLeft: {
    position: 'absolute',
    top: 4,
    left: 14,
    width: 36,
    height: 36,
    borderRadius: RADII.full,
  },
  cloudPuffRight: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 30,
    height: 30,
    borderRadius: RADII.full,
  },
  cloudBase: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 33,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  precipBadge: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    width: 24,
    height: 24,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
