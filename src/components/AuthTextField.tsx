import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { IoniconName } from '../types/weather';

interface AuthTextFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  icon: IoniconName;
  error?: string | null;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  showToggleLabel?: string;
  hideToggleLabel?: string;
}

/**
 * Accessible adaptive input field with leading icon, password toggle, and validation error state.
 */
export function AuthTextField({
  label,
  value,
  onChangeText,
  placeholder,
  icon,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  showToggleLabel = 'Show password',
  hideToggleLabel = 'Hide password',
}: AuthTextFieldProps) {
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(secureTextEntry);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>

      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.backgroundPrimary,
            borderColor: error ? colors.accentPurple : colors.borderGlass,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={18}
          color={error ? colors.accentPurple : colors.accentBlue}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry && hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          style={[styles.input, { color: colors.textPrimary }]}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? showToggleLabel : hideToggleLabel}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? <Text style={[styles.errorText, { color: colors.accentPurple }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    ...TYPOGRAPHY.label,
    marginBottom: SPACING.xs,
    lineHeight: 19,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    height: 50,
    gap: SPACING.xs,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.body,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    marginTop: 4,
    lineHeight: 17,
  },
});
