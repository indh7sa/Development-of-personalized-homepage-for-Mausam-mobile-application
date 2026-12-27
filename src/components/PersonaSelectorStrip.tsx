import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { UserPersonaId } from '../types/weather';
import { getPersonaConfig, USER_PERSONAS } from '../utils/personalization';

interface PersonaSelectorStripProps {
  selectedPersona: UserPersonaId;
  onSelectPersona: (persona: UserPersonaId) => void;
  onOpenCustomize: () => void;
}

/**
 * Horizontal localized persona switcher paired with a quick Customize Cards trigger.
 */
export function PersonaSelectorStrip({
  selectedPersona,
  onSelectPersona,
  onOpenCustomize,
}: PersonaSelectorStripProps) {
  const { t } = useTranslation();
  const { colors, gradients } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: colors.textMuted }]}>
          {t('personas.personalizeFor')}
        </Text>
        <Pressable
          onPress={onOpenCustomize}
          style={({ pressed }) => [
            styles.customizeButton,
            {
              backgroundColor: colors.backgroundSecondary,
              borderColor: colors.borderAccent,
            },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('personas.customizeCards')}
        >
          <Ionicons name="options-outline" size={14} color={colors.accentBlue} />
          <Text style={[styles.customizeText, { color: colors.accentBlue }]}>
            {t('personas.customizeCards')}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {USER_PERSONAS.map((persona) => {
          const isActive = persona.id === selectedPersona;
          const localized = getPersonaConfig(persona.id, t);

          return (
            <Pressable
              key={persona.id}
              onPress={() => onSelectPersona(persona.id)}
              style={({ pressed }) => [styles.pillOuter, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={localized.label}
            >
              {isActive ? (
                <LinearGradient
                  colors={gradients.accentPill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.pillActive}
                >
                  <Ionicons name={persona.icon} size={15} color={colors.textOnAccent} />
                  <Text style={[styles.pillTextActive, { color: colors.textOnAccent }]}>
                    {localized.shortLabel}
                  </Text>
                </LinearGradient>
              ) : (
                <View
                  style={[
                    styles.pillInactive,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderGlass,
                    },
                  ]}
                >
                  <Ionicons name={persona.icon} size={15} color={colors.textSecondary} />
                  <Text style={[styles.pillTextInactive, { color: colors.textSecondary }]}>
                    {localized.shortLabel}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.xs,
    paddingHorizontal: SPACING.xxs,
    gap: SPACING.xs,
  },
  label: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  customizeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 1,
    gap: 5,
  },
  customizeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    lineHeight: 17,
  },
  scrollContent: {
    gap: SPACING.xs,
    paddingRight: SPACING.sm,
  },
  pillOuter: {
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  pillActive: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    gap: 6,
  },
  pillInactive: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    gap: 6,
  },
  pillTextActive: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  pillTextInactive: {
    ...TYPOGRAPHY.label,
    fontWeight: '500',
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.8,
  },
});
