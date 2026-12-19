import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { COLORS } from '../constants/theme';

interface ScreenContainerProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  edges?: Edge[];
}

const DEFAULT_EDGES: Edge[] = ['top', 'right', 'bottom', 'left'];

/**
 * Root screen wrapper that applies MAUSAM's deep-navy background,
 * light status bar styling, and cross-platform safe area insets.
 */
export function ScreenContainer({
  children,
  style,
  edges = DEFAULT_EDGES,
}: ScreenContainerProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <StatusBar style="light" />
      <View style={[styles.content, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.backgroundPrimary,
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.backgroundPrimary,
  },
});
