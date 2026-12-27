import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useTheme } from '../context/ThemeContext';

interface ScreenContainerProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: Edge[];
}

const DEFAULT_EDGES: Edge[] = ['top', 'right', 'bottom', 'left'];

/**
 * Root screen wrapper applying MAUSAM's active dark/light background, status bar style, and safe areas.
 */
export function ScreenContainer({
  children,
  style,
  edges = DEFAULT_EDGES,
}: ScreenContainerProps) {
  const { isDark, colors } = useTheme();

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.backgroundPrimary }]}
      edges={edges}
    >
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View
        style={[styles.content, { backgroundColor: colors.backgroundPrimary }, style]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});
