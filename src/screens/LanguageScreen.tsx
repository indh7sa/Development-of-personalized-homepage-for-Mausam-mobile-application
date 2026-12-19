import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../i18n/languages';

/**
 * Dedicated language selection screen supporting all six MAUSAM languages with instant switching.
 */
export function LanguageScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const activeMeta = getLanguageMeta(language);

  return (
    <ScreenContainer edges={['top', 'right', 'bottom', 'left']} style={styles.root}>
      <View style={styles.ambientTopGlow} pointerEvents="none" />
      <View style={styles.ambientBottomGlow} pointerEvents="none" />

      <View style={styles.topBar}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={t('languageScreen.backA11y')}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </Pressable>

        <View style={styles.headerTextGroup}>
          <Text style={styles.headerTitle}>{t('languageScreen.title')}</Text>
          <Text style={styles.headerSubtitle}>{t('languageScreen.subtitle')}</Text>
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
                colors={GRADIENTS.accentPill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.activeBadge}
              >
                <Text style={styles.activeBadgeScript}>{activeMeta.scriptBadge}</Text>
              </LinearGradient>

              <View style={styles.summaryTextGroup}>
                <Text style={styles.summaryLabel}>{t('languageScreen.currentLabel')}</Text>
                <Text style={styles.summaryValue}>
                  {activeMeta.nativeName} · {activeMeta.englishName}
                </Text>
              </View>
            </View>
          </GlassCard>

          <Text style={styles.groupHeading}>{t('languageScreen.selectTitle')}</Text>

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
                          isSelected && styles.scriptCircleSelected,
                        ]}
                      >
                        <Text
                          style={[
                            styles.scriptText,
                            isSelected && styles.scriptTextSelected,
                          ]}
                        >
                          {option.scriptBadge}
                        </Text>
                      </View>

                      <View style={styles.optionTextGroup}>
                        <Text style={styles.nativeTitle}>{option.nativeName}</Text>
                        <Text style={styles.englishSubtitle}>
                          {option.englishName} ({option.code.toUpperCase()})
                        </Text>
                      </View>

                      <Ionicons
                        name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={isSelected ? COLORS.accentBlue : COLORS.textMuted}
                      />
                    </View>
                  </GlassCard>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.noteText}>{t('languageScreen.note')}</Text>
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
    backgroundColor: COLORS.glowBlue,
  },
  ambientBottomGlow: {
    position: 'absolute',
    bottom: -100,
    left: -100,
    width: 240,
    height: 240,
    borderRadius: RADII.full,
    backgroundColor: COLORS.glowPurple,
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
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextGroup: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 30,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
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
    color: COLORS.textPrimary,
  },
  summaryTextGroup: {
    flex: 1,
  },
  summaryLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  summaryValue: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    lineHeight: 24,
  },
  groupHeading: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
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
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scriptCircleSelected: {
    borderColor: COLORS.borderAccent,
    backgroundColor: 'rgba(77, 159, 255, 0.14)',
  },
  scriptText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  scriptTextSelected: {
    color: COLORS.accentBlue,
  },
  optionTextGroup: {
    flex: 1,
  },
  nativeTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 25,
  },
  englishSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  noteText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.lg,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.78,
  },
});
