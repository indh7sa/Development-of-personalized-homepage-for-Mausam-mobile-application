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
import {
  AuthServiceError,
  validateDisplayName,
  validateEmail,
  validatePassword,
} from '../services/authService';

/**
 * MAUSAM Firebase Account Registration Screen creating user profile & preferences in Firestore.
 */
export function RegisterScreen() {
  const { t } = useTranslation();
  const { colors, gradients } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { register, isConfigured } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async () => {
    const nErrKey = validateDisplayName(displayName);
    const eErrKey = validateEmail(email);
    const pErrKey = validatePassword(password);
    const cErrKey =
      confirmPassword !== password ? 'authErrors.passwordMismatch' : null;

    setNameError(nErrKey ? t(nErrKey) : null);
    setEmailError(eErrKey ? t(eErrKey) : null);
    setPasswordError(pErrKey ? t(pErrKey) : null);
    setConfirmError(cErrKey ? t(cErrKey) : null);
    setSubmitError(null);

    if (nErrKey || eErrKey || pErrKey || cErrKey) {
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ displayName, email, password });
      navigation.navigate('MainTabs');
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
      <View style={[styles.ambientBottomGlow, { backgroundColor: colors.glowPurple }]} pointerEvents="none" />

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
              {t('auth.registerTitle')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.registerSubtitle')}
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
                label={t('auth.nameLabel')}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder={t('auth.namePlaceholder')}
                icon="person-outline"
                autoCapitalize="words"
                error={nameError}
              />

              <AuthTextField
                label={t('auth.emailLabel')}
                value={email}
                onChangeText={setEmail}
                placeholder={t('auth.emailPlaceholder')}
                icon="mail-outline"
                keyboardType="email-address"
                error={emailError}
              />

              <AuthTextField
                label={t('auth.passwordLabel')}
                value={password}
                onChangeText={setPassword}
                placeholder={t('auth.passwordPlaceholder')}
                icon="lock-closed-outline"
                secureTextEntry
                error={passwordError}
                showToggleLabel={t('auth.showPasswordA11y')}
                hideToggleLabel={t('auth.hidePasswordA11y')}
              />

              <AuthTextField
                label={t('auth.confirmPasswordLabel')}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder={t('auth.confirmPasswordPlaceholder')}
                icon="shield-checkmark-outline"
                secureTextEntry
                error={confirmError}
                showToggleLabel={t('auth.showPasswordA11y')}
                hideToggleLabel={t('auth.hidePasswordA11y')}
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

              <Pressable
                onPress={() => void handleRegister()}
                disabled={isSubmitting}
                style={({ pressed }) => [styles.primaryWrap, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={t('auth.createAccountButton')}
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
                      {t('auth.createAccountButton')}
                    </Text>
                  )}
                </LinearGradient>
              </Pressable>
            </GlassCard>

            <View style={styles.footerLinks}>
              <Pressable
                onPress={() => navigation.navigate('Login')}
                style={({ pressed }) => [pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={t('auth.signInAction')}
              >
                <Text style={[styles.footerPrompt, { color: colors.textSecondary }]}>
                  {t('auth.haveAccountPrompt')}{' '}
                  <Text style={[styles.linkText, { color: colors.accentBlue }]}>
                    {t('auth.signInAction')}
                  </Text>
                </Text>
              </Pressable>

              <Pressable
                onPress={() => navigation.navigate('MainTabs')}
                style={({ pressed }) => [styles.guestButton, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={t('auth.continueAsGuest')}
              >
                <Text style={[styles.guestText, { color: colors.textMuted }]}>
                  {t('auth.continueAsGuest')}
                </Text>
              </Pressable>
            </View>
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
  footerLinks: {
    alignItems: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.md,
  },
  footerPrompt: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
  linkText: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  guestButton: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
  },
  guestText: {
    ...TYPOGRAPHY.label,
  },
  pressed: {
    opacity: 0.78,
  },
});
