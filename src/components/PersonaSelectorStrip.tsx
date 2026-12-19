import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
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

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.label}>{t('personas.personalizeFor')}</Text>
        <Pressable
          onPress={onOpenCustomize}
          style={({ pressed }) => [styles.customizeButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t('personas.customizeCards')}
        >
          <Ionicons name="options-outline" size={14} color={COLORS.accentBlue} />
          <Text style={styles.customizeText}>{t('personas.customizeCards')}</Text>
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
                  colors={GRADIENTS.accentPill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.pillActive}
                >
                  <Ionicons name={persona.icon} size={15} color={COLORS.textPrimary} />
                  <Text style={styles.pillTextActive}>{localized.shortLabel}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.pillInactive}>
                  <Ionicons name={persona.icon} size={15} color={COLORS.textSecondary} />
                  <Text style={styles.pillTextInactive}>{localized.shortLabel}</Text>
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
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  customizeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xxs + 1,
    gap: 5,
  },
  customizeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.accentBlue,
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
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    gap: 6,
  },
  pillTextActive: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  pillTextInactive: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    fontWeight: '500',
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.8,
  },
});
