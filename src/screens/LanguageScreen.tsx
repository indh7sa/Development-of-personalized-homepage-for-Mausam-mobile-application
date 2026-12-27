import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../i18n/languages';

/**
 * Dedicated language selection screen supporting all six MAUSAM languages with instant switching.
 */
export function LanguageScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { colors, gradients } = useTheme();
  const activeMeta = getLanguageMeta(language);

  return (
    <ScreenContainer edges={['top', 'right', 'bottom', 'left']} style={styles.root}>
      <View
        style={[styles.ambientTopGlow, { backgroundColor: colors.glowBlue }]}
        pointerEvents="none"
      />
      <View
        style={[styles.ambientBottomGlow, { backgroundColor: colors.glowPurple }]}
        pointerEvents="none"
      />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: colors.backgroundSecondary,
              borderColor: colors.borderGlass,
            },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={t('languageScreen.backA11y')}
        >
          <Ionicons name="arrow-back" size={20} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.headerTextGroup}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            {t('languageScreen.title')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {t('languageScreen.subtitle')}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentInner}>
          <GlassCard accent="purple" style={styles.summaryCard} padding={SPACING.md}>
            <View style={styles.summaryRow}>
              <LinearGradient
                colors={gradients.accentPill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.activeBadge}
              >
                <Text style={[styles.activeBadgeScript, { color: colors.textOnAccent }]}>
                  {activeMeta.scriptBadge}
                </Text>
              </LinearGradient>

              <View style={styles.summaryTextGroup}>
                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
                  {t('languageScreen.currentLabel')}
                </Text>
                <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>
                  {activeMeta.nativeName} · {activeMeta.englishName}
                </Text>
              </View>
            </View>
          </GlassCard>

          <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
            {t('languageScreen.selectTitle')}
          </Text>

          <View style={styles.optionsList}>
            {SUPPORTED_LANGUAGES.map((option) => {
              const isSelected = option.code === language;

              return (
                <Pressable
                  key={option.code}
                  onPress={() => void setLanguage(option.code)}
                  style={({ pressed }) => [pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${option.nativeName} (${option.englishName})`}
                >
                  <GlassCard
                    accent={isSelected ? 'blue' : 'none'}
                    padding={SPACING.md}
                  >
                    <View style={styles.optionRow}>
                      <View
                        style={[
                          styles.scriptCircle,
                          {
                            backgroundColor: isSelected
                              ? colors.tintPrimary
                              : colors.backgroundPrimary,
                            borderColor: isSelected ? colors.borderAccent : colors.borderSubtle,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.scriptText,
                            { color: isSelected ? colors.accentBlue : colors.textSecondary },
                          ]}
                        >
                          {option.scriptBadge}
                        </Text>
                      </View>

                      <View style={styles.optionTextGroup}>
                        <Text style={[styles.nativeTitle, { color: colors.textPrimary }]}>
                          {option.nativeName}
                        </Text>
                        <Text style={[styles.englishSubtitle, { color: colors.textSecondary }]}>
                          {option.englishName} ({option.code.toUpperCase()})
                        </Text>
                      </View>

                      <Ionicons
                        name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={isSelected ? colors.accentBlue : colors.textMuted}
                      />
                    </View>
                  </GlassCard>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.noteText, { color: colors.textMuted }]}>
            {t('languageScreen.note')}
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  ambientTopGlow: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: RADII.full,
  },
  ambientBottomGlow: {
    position: 'absolute',
    bottom: -100,
    left: -100,
    width: 240,
    height: 240,
    borderRadius: RADII.full,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextGroup: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  contentInner: {
    width: '100%',
    maxWidth: 520,
  },
  summaryCard: {
    marginBottom: SPACING.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  activeBadge: {
    width: 48,
    height: 48,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBadgeScript: {
    fontSize: 20,
    fontWeight: '700',
  },
  summaryTextGroup: {
    flex: 1,
  },
  summaryLabel: {
    ...TYPOGRAPHY.caption,
    marginBottom: 2,
  },
  summaryValue: {
    ...TYPOGRAPHY.sectionTitle,
    lineHeight: 24,
  },
  groupHeading: {
    ...TYPOGRAPHY.label,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
  },
  optionsList: {
    gap: SPACING.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  scriptCircle: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scriptText: {
    fontSize: 18,
    fontWeight: '700',
  },
  optionTextGroup: {
    flex: 1,
  },
  nativeTitle: {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 25,
  },
  englishSubtitle: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  noteText: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    marginTop: SPACING.lg,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.78,
  },
});
