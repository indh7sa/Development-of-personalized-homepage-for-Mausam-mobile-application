import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS, RADII, SPACING } from '../constants/theme';
import type { IoniconName } from '../types/weather';
import type { RootTabParamList } from './types';

interface TabVisualConfig {
  labelKey: string;
  activeIcon: IoniconName;
  inactiveIcon: IoniconName;
}

const TAB_CONFIG: Record<keyof RootTabParamList, TabVisualConfig> = {
  Home: {
    labelKey: 'tabs.home',
    activeIcon: 'home',
    inactiveIcon: 'home-outline',
  },
  WeatherMap: {
    labelKey: 'tabs.weatherMap',
    activeIcon: 'map',
    inactiveIcon: 'map-outline',
  },
  Alerts: {
    labelKey: 'tabs.alerts',
    activeIcon: 'notifications',
    inactiveIcon: 'notifications-outline',
  },
  Profile: {
    labelKey: 'tabs.profile',
    activeIcon: 'person',
    inactiveIcon: 'person-outline',
  },
};

interface TabBarItemProps {
  routeName: keyof RootTabParamList;
  isFocused: boolean;
  label: string;
  accessibilityLabel?: string;
  testID?: string;
  onPress: () => void;
  onLongPress: () => void;
}

function TabBarItem({
  routeName,
  isFocused,
  label,
  accessibilityLabel,
  testID,
  onPress,
  onLongPress,
}: TabBarItemProps) {
  const config = TAB_CONFIG[routeName];
  const [focusAnim] = useState(() => new Animated.Value(isFocused ? 1 : 0));

  useEffect(() => {
    Animated.spring(focusAnim, {
      toValue: isFocused ? 1 : 0,
      useNativeDriver: true,
      speed: 20,
      bounciness: 6,
    }).start();
  }, [focusAnim, isFocused]);

  const iconScale = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const pillOpacity = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel ?? label}
      testID={testID}
      style={({ pressed }) => [styles.tabButton, pressed && styles.tabButtonPressed]}
    >
      <View style={styles.iconSlot}>
        <Animated.View style={[styles.activePill, { opacity: pillOpacity }]} />
        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
          <Ionicons
            name={isFocused ? config.activeIcon : config.inactiveIcon}
            size={21}
            color={isFocused ? COLORS.accentBlue : COLORS.textMuted}
          />
        </Animated.View>
      </View>

      <Text
        style={[styles.tabLabel, isFocused ? styles.tabLabelActive : styles.tabLabelInactive]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Custom deep-navy bottom navigation bar with localized tab labels and safe-area support.
 */
export function MausamTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, SPACING.xs);

  return (
    <View style={[styles.container, { paddingBottom: bottomPadding }]}>
      <View style={styles.row} accessibilityRole="tablist">
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          const options = descriptor.options;
          const isFocused = state.index === index;
          const routeName = route.name as keyof RootTabParamList;
          const label = t(TAB_CONFIG[routeName].labelKey);

          const handlePress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const handleLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabBarItem
              key={route.key}
              routeName={routeName}
              isFocused={isFocused}
              label={label}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarButtonTestID}
              onPress={handlePress}
              onLongPress={handleLongPress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.backgroundPrimary,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingTop: SPACING.xs,
    paddingHorizontal: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxs,
  },
  tabButtonPressed: {
    opacity: 0.8,
  },
  iconSlot: {
    width: 52,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },
  activePill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(77, 159, 255, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  tabLabelActive: {
    color: COLORS.accentBlue,
    fontWeight: '700',
  },
  tabLabelInactive: {
    color: COLORS.textMuted,
    fontWeight: '500',
  },
});
