import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { CustomizeHomepageModal } from '../components/CustomizeHomepageModal';
import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { getLanguageMeta } from '../i18n/languages';
import type { RootStackParamList } from '../navigation/types';
import { requestNotificationPermission } from '../services/notificationService';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { getPersonaConfig, USER_PERSONAS } from '../utils/personalization';

/**
 * Profile tab screen integrating Firebase Auth account, cloud preferences, favourites, persona, and language.
 */
export function ProfileScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [customizeVisible, setCustomizeVisible] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    user,
    profile,
    isConfigured,
    syncErrorKey,
    favoriteLocations,
    notificationPreferences,
    logout,
    removeFavoriteLocation,
    updateNotificationPrefs,
  } = useAuth();

  const {
    persona,
    setPersona,
    cards,
    moveCard,
    toggleCardVisibility,
    resetCardLayout,
  } = usePersonalization();

  const activePersona = getPersonaConfig(persona, t);
  const activeLanguageMeta = getLanguageMeta(language);
  const visibleCardCount = cards.filter((card) => card.visible).length;

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleToggleNotification = async (
    key: 'severeAlerts' | 'rainReminders' | 'dailySummary',
    value: boolean,
  ) => {
    if (value) {
      await requestNotificationPermission();
    }
    await updateNotificationPrefs({ [key]: value });
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.root}>
      <View style={styles.ambientGlow} pointerEvents="none" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentInner}>
          <ScreenHeader
            title={t('profile.title')}
            subtitle={t('profile.subtitle')}
            icon="person-outline"
          />

          {/* Account & Cloud Sync Card */}
          <GlassCard accent="blue" style={styles.profileCard} padding={SPACING.lg}>
            <View style={styles.profileRow}>
              <LinearGradient
                colors={GRADIENTS.accentPill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}
              >
                <Ionicons
                  name={user ? 'person' : activePersona.icon}
                  size={26}
                  color={COLORS.textPrimary}
                />
              </LinearGradient>

              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {user
                    ? (profile?.displayName || user.displayName || activePersona.label)
                    : t('account.guestTitle')}
                </Text>
                <Text style={styles.profileNote}>
                  {user ? user.email : t('account.guestSubtitle')}
                </Text>
                {user ? (
                  <View style={styles.syncBadge}>
                    <Ionicons
                      name={syncErrorKey ? 'cloud-offline-outline' : 'cloud-done-outline'}
                      size={13}
                      color={syncErrorKey ? COLORS.accentPurple : COLORS.accentEmerald}
                    />
                    <Text
                      style={[
                        styles.syncBadgeText,
                        syncErrorKey ? styles.syncWarningText : styles.syncOkText,
                      ]}
                    >
                      {syncErrorKey ? t(syncErrorKey) : t('account.cloudSynced')}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {user ? (
              <Pressable
                onPress={() => void handleLogout()}
                disabled={isLoggingOut}
                style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={t('account.signOut')}
              >
                {isLoggingOut ? (
                  <ActivityIndicator size="small" color={COLORS.textPrimary} />
                ) : (
                  <>
                    <Ionicons name="log-out-outline" size={17} color={COLORS.textPrimary} />
                    <Text style={styles.logoutText}>{t('account.signOut')}</Text>
                  </>
                )}
              </Pressable>
            ) : (
              <View style={styles.authActionsBlock}>
                {!isConfigured ? (
                  <Text style={styles.configNote}>{t('auth.configMissingBanner')}</Text>
                ) : null}
                <View style={styles.authButtonsRow}>
                  <Pressable
                    onPress={() => navigation.navigate('Login')}
                    style={({ pressed }) => [styles.authPrimaryWrap, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={t('auth.signInAction')}
                  >
                    <LinearGradient
                      colors={GRADIENTS.accentPill}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.authPrimaryButton}
                    >
                      <Text style={styles.authPrimaryText}>{t('auth.signInAction')}</Text>
                    </LinearGradient>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate('Register')}
                    style={({ pressed }) => [styles.authSecondaryButton, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={t('auth.createAccountAction')}
                  >
                    <Text style={styles.authSecondaryText}>{t('auth.createAccountAction')}</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </GlassCard>

          {/* Saved Favourite Locations (Guest & Signed In) */}
          <Text style={styles.groupHeading}>{t('favorites.savedCities')}</Text>
          <GlassCard style={styles.sectionCard} padding={SPACING.md}>
            {favoriteLocations.length === 0 ? (
              <Text style={styles.emptyNote}>{t('favorites.emptyNote')}</Text>
            ) : (
              favoriteLocations.map((loc, index) => {
                const isLast = index === favoriteLocations.length - 1;
                return (
                  <View
                    key={loc.id}
                    style={[styles.prefRow, !isLast && styles.rowDivider]}
                  >
                    <View style={styles.prefLeft}>
                      <View style={styles.prefIcon}>
                        <Ionicons name="heart" size={16} color={COLORS.accentPurple} />
                      </View>
                      <View style={styles.personaTextGroup}>
                        <Text style={styles.prefLabel}>{loc.name}</Text>
                        <Text style={styles.personaSubtext}>{loc.region}</Text>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => void removeFavoriteLocation(loc.id)}
                      style={({ pressed }) => [pressed && styles.pressed]}
                      accessibilityRole="button"
                      accessibilityLabel={t('favorites.removeA11y')}
                    >
                      <Ionicons name="trash-outline" size={18} color={COLORS.textMuted} />
                    </Pressable>
                  </View>
                );
              })
            )}
          </GlassCard>

          <Text style={styles.groupHeading}>{t('notificationsPrefs.title')}</Text>
          <GlassCard style={styles.sectionCard} padding={SPACING.md}>
            <View style={[styles.prefRow, styles.rowDivider]}>
              <View style={styles.prefLeft}>
                <View style={styles.prefIcon}>
                  <Ionicons name="thunderstorm-outline" size={17} color={COLORS.accentBlue} />
                </View>
                <Text style={styles.prefLabel}>{t('notificationsPrefs.severeAlerts')}</Text>
              </View>
              <Switch
                value={notificationPreferences.severeAlerts}
                onValueChange={(value) => void handleToggleNotification('severeAlerts', value)}
                trackColor={{ false: 'rgba(255,255,255,0.14)', true: COLORS.accentBlue }}
                thumbColor={COLORS.textPrimary}
              />
            </View>

            <View style={[styles.prefRow, styles.rowDivider]}>
              <View style={styles.prefLeft}>
                <View style={styles.prefIcon}>
                  <Ionicons name="umbrella-outline" size={17} color={COLORS.accentBlue} />
                </View>
                <Text style={styles.prefLabel}>{t('notificationsPrefs.rainReminders')}</Text>
              </View>
              <Switch
                value={notificationPreferences.rainReminders}
                onValueChange={(value) => void handleToggleNotification('rainReminders', value)}
                trackColor={{ false: 'rgba(255,255,255,0.14)', true: COLORS.accentBlue }}
                thumbColor={COLORS.textPrimary}
              />
            </View>

            <View style={styles.prefRow}>
              <View style={styles.prefLeft}>
                <View style={styles.prefIcon}>
                  <Ionicons name="sunny-outline" size={17} color={COLORS.accentBlue} />
                </View>
                <Text style={styles.prefLabel}>{t('notificationsPrefs.dailySummary')}</Text>
              </View>
              <Switch
                value={notificationPreferences.dailySummary}
                onValueChange={(value) => void handleToggleNotification('dailySummary', value)}
                trackColor={{ false: 'rgba(255,255,255,0.14)', true: COLORS.accentBlue }}
                thumbColor={COLORS.textPrimary}
              />
            </View>
          </GlassCard>

          <Text style={styles.groupHeading}>{t('personas.activePersona')}</Text>

          <GlassCard style={styles.sectionCard} padding={SPACING.sm}>
            {USER_PERSONAS.map((item, index) => {
              const isSelected = item.id === persona;
              const isLast = index === USER_PERSONAS.length - 1;
              const localized = getPersonaConfig(item.id, t);

              return (
                <Pressable
                  key={item.id}
                  onPress={() => setPersona(item.id)}
                  style={({ pressed }) => [
                    styles.personaRow,
                    !isLast && styles.rowDivider,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={localized.label}
                >
                  <View style={styles.prefLeft}>
                    <View style={[styles.prefIcon, isSelected && styles.prefIconActive]}>
                      <Ionicons
                        name={item.icon}
                        size={17}
                        color={isSelected ? COLORS.accentBlue : COLORS.textSecondary}
                      />
                    </View>
                    <View style={styles.personaTextGroup}>
                      <Text style={styles.prefLabel}>{localized.label}</Text>
                      <Text style={styles.personaSubtext}>{localized.tagline}</Text>
                    </View>
                  </View>

                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={isSelected ? COLORS.accentBlue : COLORS.textMuted}
                  />
                </Pressable>
              );
            })}
          </GlassCard>

          <Text style={styles.groupHeading}>{t('profile.settingsHeading')}</Text>

          <GlassCard padding={SPACING.md}>
            <Pressable
              onPress={() => navigation.navigate('Language')}
              style={({ pressed }) => [styles.prefRow, styles.rowDivider, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={t('profile.changeLanguage')}
            >
              <View style={styles.prefLeft}>
                <View style={styles.prefIcon}>
                  <Ionicons name="language-outline" size={17} color={COLORS.accentBlue} />
                </View>
                <Text style={styles.prefLabel}>{t('profile.changeLanguage')}</Text>
              </View>
              <View style={styles.chevronRow}>
                <Text style={styles.prefValueAccent}>{activeLanguageMeta.nativeName}</Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
              </View>
            </Pressable>

            <Pressable
              onPress={() => setCustomizeVisible(true)}
              style={({ pressed }) => [styles.prefRow, styles.rowDivider, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={t('profile.customizeCards')}
            >
              <View style={styles.prefLeft}>
                <View style={styles.prefIcon}>
                  <Ionicons name="options-outline" size={17} color={COLORS.accentBlue} />
                </View>
                <Text style={styles.prefLabel}>{t('profile.customizeCards')}</Text>
              </View>
              <View style={styles.chevronRow}>
                <Text style={styles.prefValue}>
                  {t('profile.visibleCount', {
                    visible: formatLocalizedNumber(visibleCardCount, language),
                    total: formatLocalizedNumber(cards.length, language),
                  })}
                </Text>
                <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
              </View>
            </Pressable>

            <View style={[styles.prefRow, styles.rowDivider]}>
              <View style={styles.prefLeft}>
                <View style={styles.prefIcon}>
                  <Ionicons name="thermometer-outline" size={17} color={COLORS.accentBlue} />
                </View>
                <Text style={styles.prefLabel}>{t('profile.tempScale')}</Text>
              </View>
              <Text style={styles.prefValue}>{t('profile.tempScaleValue')}</Text>
            </View>

            <View style={styles.prefRow}>
              <View style={styles.prefLeft}>
                <View style={styles.prefIcon}>
                  <Ionicons name="color-palette-outline" size={17} color={COLORS.accentBlue} />
                </View>
                <Text style={styles.prefLabel}>{t('profile.appearance')}</Text>
              </View>
              <Text style={styles.prefValue}>{t('profile.appearanceValue')}</Text>
            </View>
          </GlassCard>
        </View>
      </ScrollView>

      <CustomizeHomepageModal
        visible={customizeVisible}
        cards={cards}
        onClose={() => setCustomizeVisible(false)}
        onMoveCard={moveCard}
        onToggleCard={toggleCardVisibility}
        onResetLayout={resetCardLayout}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: 'hidden',
  },
  ambientGlow: {
    position: 'absolute',
    top: -100,
    right: -90,
    width: 260,
    height: 260,
    borderRadius: RADII.full,
    backgroundColor: COLORS.glowBlue,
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
  profileCard: {
    marginBottom: SPACING.xl,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    marginBottom: 4,
    lineHeight: 24,
  },
  profileNote: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  syncBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  syncOkText: {
    color: COLORS.accentEmerald,
  },
  syncWarningText: {
    color: COLORS.accentPurple,
  },
  logoutButton: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    borderRadius: RADII.full,
    paddingVertical: SPACING.sm,
    gap: 6,
  },
  logoutText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
  },
  authActionsBlock: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  configNote: {
    ...TYPOGRAPHY.caption,
    color: COLORS.accentPurple,
    lineHeight: 18,
  },
  authButtonsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  authPrimaryWrap: {
    flex: 1,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  authPrimaryButton: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authPrimaryText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
  },
  authSecondaryButton: {
    flex: 1,
    height: 44,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authSecondaryText: {
    ...TYPOGRAPHY.label,
    color: COLORS.accentBlue,
  },
  groupHeading: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
    lineHeight: 19,
  },
  sectionCard: {
    marginBottom: SPACING.xl,
  },
  emptyNote: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  personaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    gap: SPACING.sm,
  },
  personaTextGroup: {
    flex: 1,
  },
  personaSubtext: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    fontSize: 11,
    lineHeight: 16,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SPACING.xs,
  },
  prefIcon: {
    width: 32,
    height: 32,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  prefIconActive: {
    borderColor: COLORS.borderAccent,
    backgroundColor: 'rgba(77, 159, 255, 0.14)',
  },
  prefLabel: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.textPrimary,
    lineHeight: 22,
    flexShrink: 1,
  },
  prefValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    lineHeight: 18,
    flexShrink: 1,
    textAlign: 'right',
  },
  prefValueAccent: {
    ...TYPOGRAPHY.caption,
    color: COLORS.accentBlue,
    fontWeight: '600',
    lineHeight: 18,
    flexShrink: 1,
    textAlign: 'right',
  },
  chevronRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pressed: {
    opacity: 0.78,
  },
});
