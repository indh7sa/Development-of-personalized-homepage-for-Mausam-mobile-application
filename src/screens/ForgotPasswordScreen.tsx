import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { AuthTextField } from '../components/AuthTextField';
import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { RootStackParamList } from '../navigation/types';
import { AuthServiceError, validateEmail } from '../services/authService';

/**
 * Password reset screen dispatching Firebase reset email with clear validation and confirmation states.
 */
export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const { colors, gradients } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { resetPassword, isConfigured } = useAuth();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReset = async () => {
    const eErrKey = validateEmail(email);
    setEmailError(eErrKey ? t(eErrKey) : null);
    setSubmitError(null);
    setSentSuccess(false);

    if (eErrKey) {
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPassword(email);
      setSentSuccess(true);
    } catch (error) {
      if (error instanceof AuthServiceError) {
        setSubmitError(t(error.translationKey, { defaultValue: error.message }));
      } else {
        setSubmitError(t('authErrors.genericAuthFailed'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer edges={['top', 'right', 'bottom', 'left']} style={styles.root}>
      <View style={[styles.ambientTopGlow, { backgroundColor: colors.glowBlue }]} pointerEvents="none" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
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
          <Text style={[styles.brandText, { color: colors.textPrimary }]}>
            {t('common.appName')}
          </Text>
          <View style={styles.topSpacer} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.contentInner}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {t('auth.resetTitle')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.resetSubtitle')}
            </Text>

            {!isConfigured ? (
              <GlassCard accent="purple" style={styles.configBanner} padding={SPACING.md}>
                <View style={styles.bannerRow}>
                  <Ionicons name="information-circle-outline" size={20} color={colors.accentPurple} />
                  <Text style={[styles.bannerText, { color: colors.textSecondary }]}>
                    {t('auth.configMissingBanner')}
                  </Text>
                </View>
              </GlassCard>
            ) : null}

            <GlassCard accent="blue" padding={SPACING.lg}>
              <AuthTextField
                label={t('auth.emailLabel')}
                value={email}
                onChangeText={setEmail}
                placeholder={t('auth.emailPlaceholder')}
                icon="mail-outline"
                keyboardType="email-address"
                error={emailError}
              />

              {submitError ? (
                <View
                  style={[
                    styles.errorBanner,
                    {
                      backgroundColor: colors.tintSecondary,
                      borderColor: colors.borderPurple,
                    },
                  ]}
                >
                  <Ionicons name="alert-circle-outline" size={17} color={colors.accentPurple} />
                  <Text style={[styles.errorBannerText, { color: colors.textPrimary }]}>
                    {submitError}
                  </Text>
                </View>
              ) : null}

              {sentSuccess ? (
                <View
                  style={[
                    styles.successBanner,
                    {
                      backgroundColor: colors.tintPrimary,
                      borderColor: colors.accentEmerald,
                    },
                  ]}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color={colors.accentEmerald} />
                  <Text style={[styles.successText, { color: colors.textPrimary }]}>
                    {t('auth.resetSentMessage', { email: email.trim() })}
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={() => void handleReset()}
                disabled={isSubmitting}
                style={({ pressed }) => [styles.primaryWrap, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={t('auth.sendResetButton')}
              >
                <LinearGradient
                  colors={gradients.accentPill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButton}
                >
                  {isSubmitting ? (
                    <ActivityIndicator size="small" color={colors.textOnAccent} />
                  ) : (
                    <Text style={[styles.primaryText, { color: colors.textOnAccent }]}>
                      {t('auth.sendResetButton')}
                    </Text>
                  )}
                </LinearGradient>
              </Pressable>
            </GlassCard>

            <Pressable
              onPress={() => navigation.navigate('Login')}
              style={({ pressed }) => [styles.backToLogin, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={t('auth.backToLogin')}
            >
              <Text style={[styles.linkText, { color: colors.accentBlue }]}>
                {t('auth.backToLogin')}
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  ambientTopGlow: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: RADII.full,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    ...TYPOGRAPHY.brandHeader,
  },
  topSpacer: {
    width: 40,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    alignItems: 'center',
  },
  contentInner: {
    width: '100%',
    maxWidth: 460,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: SPACING.xs,
    lineHeight: 34,
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    marginBottom: SPACING.lg,
    lineHeight: 22,
  },
  configBanner: {
    marginBottom: SPACING.md,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
  },
  bannerText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    lineHeight: 18,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  errorBannerText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    lineHeight: 18,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
    gap: SPACING.xs,
  },
  successText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    lineHeight: 18,
  },
  primaryWrap: {
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  primaryButton: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    ...TYPOGRAPHY.label,
    fontSize: 15,
    lineHeight: 20,
  },
  backToLogin: {
    alignSelf: 'center',
    marginTop: SPACING.lg,
    paddingVertical: SPACING.xs,
  },
  linkText: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.78,
  },
});
