import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { COLORS, RADII } from '../constants/theme';
import type { WeatherConditionType } from '../types/weather';

interface WeatherIllustrationProps {
  conditionType?: WeatherConditionType;
  isDay?: boolean;
}

/**
 * Animated atmospheric illustration tailored to live weather condition and day/night state.
 */
export function WeatherIllustration({
  conditionType = 'partly-cloudy',
  isDay = true,
}: WeatherIllustrationProps) {
  const [floatAnim] = useState(() => new Animated.Value(0));
  const [pulseAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 3200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 2800,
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
    outputRange: [0, -6],
  });

  const haloScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.12],
  });

  const haloOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.32, 0.58],
  });

  const showCelestialOrb =
    conditionType === 'sunny' ||
    conditionType === 'partly-cloudy' ||
    conditionType === 'clear-night';
  const showCloud = conditionType !== 'sunny' && conditionType !== 'clear-night';
  const isNightOrb = !isDay || conditionType === 'clear-night';

  const orbColors = isNightOrb
    ? (['#A9B8FF', '#9366FF'] as const)
    : (['#FFD27D', '#FF9F43'] as const);

  const isWetCloud = conditionType === 'rain' || conditionType === 'storm';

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
              isNightOrb && styles.nightHalo,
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
          <View style={[styles.cloudPuffLeft, isWetCloud && styles.wetCloudPuffLeft]} />
          <View style={[styles.cloudPuffRight, isWetCloud && styles.wetCloudPuffRight]} />
          <LinearGradient
            colors={
              isWetCloud
                ? ['rgba(186, 206, 240, 0.92)', 'rgba(118, 146, 196, 0.88)']
                : ['rgba(240, 246, 255, 0.96)', 'rgba(182, 204, 238, 0.88)']
            }
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={styles.cloudBase}
          />
          {isWetCloud || conditionType === 'snow' ? (
            <View style={styles.precipBadge}>
              <Ionicons
                name={
                  conditionType === 'storm'
                    ? 'flash'
                    : conditionType === 'snow'
                      ? 'snow'
                      : 'water'
                }
                size={15}
                color={conditionType === 'storm' ? COLORS.accentAmber : COLORS.accentBlue}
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
    width: 118,
    height: 98,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunHalo: {
    position: 'absolute',
    top: 4,
    right: 12,
    width: 68,
    height: 68,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255, 184, 77, 0.28)',
  },
  nightHalo: {
    backgroundColor: 'rgba(147, 102, 255, 0.28)',
  },
  centeredHalo: {
    top: 12,
    right: 22,
    width: 74,
    height: 74,
  },
  sunOrb: {
    position: 'absolute',
    top: 14,
    right: 22,
    width: 48,
    height: 48,
    borderRadius: RADII.full,
  },
  centeredOrb: {
    top: 22,
    right: 32,
    width: 54,
    height: 54,
  },
  cloudGroup: {
    position: 'absolute',
    bottom: 10,
    left: 8,
    width: 92,
    height: 52,
  },
  centeredCloud: {
    bottom: 22,
    left: 13,
  },
  cloudPuffLeft: {
    position: 'absolute',
    top: 4,
    left: 14,
    width: 38,
    height: 38,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(232, 241, 255, 0.95)',
  },
  cloudPuffRight: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(218, 232, 252, 0.92)',
  },
  wetCloudPuffLeft: {
    backgroundColor: 'rgba(196, 214, 242, 0.94)',
  },
  wetCloudPuffRight: {
    backgroundColor: 'rgba(176, 198, 232, 0.9)',
  },
  cloudBase: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 34,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
  },
  precipBadge: {
    position: 'absolute',
    bottom: -10,
    alignSelf: 'center',
    width: 24,
    height: 24,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
