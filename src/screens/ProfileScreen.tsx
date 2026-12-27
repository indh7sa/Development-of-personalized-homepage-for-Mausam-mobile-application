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
import { RADII, SPACING, TYPOGRAPHY, type ThemeMode } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { useTheme } from '../context/ThemeContext';
import { getLanguageMeta } from '../i18n/languages';
import type { RootStackParamList } from '../navigation/types';
import { requestNotificationPermission } from '../services/notificationService';
import { formatLocalizedNumber } from '../utils/localeFormatting';
import { getPersonaConfig, USER_INTERESTS, USER_PERSONAS } from '../utils/personalization';

const THEME_OPTIONS: { id: ThemeMode; labelKey: string; icon: 'moon-outline' | 'sunny-outline' | 'contrast-outline' }[] = [
  { id: 'dark', labelKey: 'profile.themeDark', icon: 'moon-outline' },
  { id: 'light', labelKey: 'profile.themeLight', icon: 'sunny-outline' },
  { id: 'system', labelKey: 'profile.themeSystem', icon: 'contrast-outline' },
];

/**
 * Profile tab screen integrating Firebase Auth account, cloud preferences, favourites, persona, and language.
 */
export function ProfileScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors, gradients, themeMode, setThemeMode } = useTheme();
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
    interests,
    toggleInterest,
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
      <View style={[styles.ambientGlow, { backgroundColor: colors.glowBlue }]} pointerEvents="none" />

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
                colors={gradients.accentPill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.avatar}
              >
                <Ionicons
                  name={user ? 'person' : activePersona.icon}
                  size={26}
                  color={colors.textOnAccent}
                />
              </LinearGradient>

              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: colors.textPrimary }]}>
                  {user
                    ? (profile?.displayName || user.displayName || activePersona.label)
                    : t('account.guestTitle')}
                </Text>
                <Text style={[styles.profileNote, { color: colors.textSecondary }]}>
                  {user ? user.email : t('account.guestSubtitle')}
                </Text>
                {user ? (
                  <View style={styles.syncBadge}>
                    <Ionicons
                      name={syncErrorKey ? 'cloud-offline-outline' : 'cloud-done-outline'}
                      size={13}
                      color={syncErrorKey ? colors.accentPurple : colors.accentEmerald}
                    />
                    <Text
                      style={[
                        styles.syncBadgeText,
                        { color: syncErrorKey ? colors.accentPurple : colors.accentEmerald },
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
                style={({ pressed }) => [
                  styles.logoutButton,
                  {
                    backgroundColor: colors.backgroundPrimary,
                    borderColor: colors.borderGlass,
                  },
                  pressed && styles.pressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={t('account.signOut')}
              >
                {isLoggingOut ? (
                  <ActivityIndicator size="small" color={colors.textPrimary} />
                ) : (
                  <>
                    <Ionicons name="log-out-outline" size={17} color={colors.textPrimary} />
                    <Text style={[styles.logoutText, { color: colors.textPrimary }]}>
                      {t('account.signOut')}
                    </Text>
                  </>
                )}
              </Pressable>
            ) : (
              <View style={styles.authActionsBlock}>
                {!isConfigured ? (
                  <Text style={[styles.configNote, { color: colors.accentPurple }]}>
                    {t('auth.configMissingBanner')}
                  </Text>
                ) : null}
                <View style={styles.authButtonsRow}>
                  <Pressable
                    onPress={() => navigation.navigate('Login')}
                    style={({ pressed }) => [styles.authPrimaryWrap, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={t('auth.signInAction')}
                  >
                    <LinearGradient
                      colors={gradients.accentPill}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.authPrimaryButton}
                    >
                      <Text style={[styles.authPrimaryText, { color: colors.textOnAccent }]}>
                        {t('auth.signInAction')}
                      </Text>
                    </LinearGradient>
                  </Pressable>

                  <Pressable
                    onPress={() => navigation.navigate('Register')}
                    style={({ pressed }) => [
                      styles.authSecondaryButton,
                      {
                        backgroundColor: colors.backgroundPrimary,
                        borderColor: colors.borderAccent,
                      },
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={t('auth.createAccountAction')}
                  >
                    <Text style={[styles.authSecondaryText, { color: colors.accentBlue }]}>
                      {t('auth.createAccountAction')}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </GlassCard>

          {/* Saved Favourite Locations (Guest & Signed In) */}
          <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
            {t('favorites.savedCities')}
          </Text>
          <GlassCard style={styles.sectionCard} padding={SPACING.md}>
            {favoriteLocations.length === 0 ? (
              <Text style={[styles.emptyNote, { color: colors.textMuted }]}>
                {t('favorites.emptyNote')}
              </Text>
            ) : (
              favoriteLocations.map((loc, index) => {
                const isLast = index === favoriteLocations.length - 1;
                return (
                  <View
                    key={loc.id}
                    style={[
                      styles.prefRow,
                      !isLast && [styles.rowDivider, { borderBottomColor: colors.borderSubtle }],
                    ]}
                  >
                    <View style={styles.prefLeft}>
                      <View
                        style={[
                          styles.prefIcon,
                          {
                            backgroundColor: colors.backgroundPrimary,
                            borderColor: colors.borderSubtle,
                          },
                        ]}
                      >
                        <Ionicons name="heart" size={16} color={colors.accentPurple} />
                      </View>
                      <View style={styles.personaTextGroup}>
                        <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                          {loc.name}
                        </Text>
                        <Text style={[styles.personaSubtext, { color: colors.textMuted }]}>
                          {loc.region}
                        </Text>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => void removeFavoriteLocation(loc.id)}
                      style={({ pressed }) => [pressed && styles.pressed]}
                      accessibilityRole="button"
                      accessibilityLabel={t('favorites.removeA11y')}
                    >
                      <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>
                );
              })
            )}
          </GlassCard>

          <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
            {t('notificationsPrefs.title')}
          </Text>
          <GlassCard style={styles.sectionCard} padding={SPACING.md}>
            <View style={[styles.prefRow, styles.rowDivider, { borderBottomColor: colors.borderSubtle }]}>
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="thunderstorm-outline" size={17} color={colors.accentBlue} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('notificationsPrefs.severeAlerts')}
                </Text>
              </View>
              <Switch
                value={notificationPreferences.severeAlerts}
                onValueChange={(value) => void handleToggleNotification('severeAlerts', value)}
                trackColor={{ false: colors.surfaceSwitchOff, true: colors.accentBlue }}
                thumbColor={colors.textOnAccent}
              />
            </View>

            <View style={[styles.prefRow, styles.rowDivider, { borderBottomColor: colors.borderSubtle }]}>
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="umbrella-outline" size={17} color={colors.accentBlue} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('notificationsPrefs.rainReminders')}
                </Text>
              </View>
              <Switch
                value={notificationPreferences.rainReminders}
                onValueChange={(value) => void handleToggleNotification('rainReminders', value)}
                trackColor={{ false: colors.surfaceSwitchOff, true: colors.accentBlue }}
                thumbColor={colors.textOnAccent}
              />
            </View>

            <View style={styles.prefRow}>
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="sunny-outline" size={17} color={colors.accentBlue} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('notificationsPrefs.dailySummary')}
                </Text>
              </View>
              <Switch
                value={notificationPreferences.dailySummary}
                onValueChange={(value) => void handleToggleNotification('dailySummary', value)}
                trackColor={{ false: colors.surfaceSwitchOff, true: colors.accentBlue }}
                thumbColor={colors.textOnAccent}
              />
            </View>
          </GlassCard>

          <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
            {t('personas.activePersona')}
          </Text>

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
                    !isLast && [styles.rowDivider, { borderBottomColor: colors.borderSubtle }],
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={localized.label}
                >
                  <View style={styles.prefLeft}>
                    <View
                      style={[
                        styles.prefIcon,
                        {
                          backgroundColor: isSelected
                            ? colors.tintPrimary
                            : colors.backgroundPrimary,
                          borderColor: isSelected ? colors.borderAccent : colors.borderSubtle,
                        },
                      ]}
                    >
                      <Ionicons
                        name={item.icon}
                        size={17}
                        color={isSelected ? colors.accentBlue : colors.textSecondary}
                      />
                    </View>
                    <View style={styles.personaTextGroup}>
                      <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                        {localized.label}
                      </Text>
                      <Text style={[styles.personaSubtext, { color: colors.textMuted }]}>
                        {localized.tagline}
                      </Text>
                    </View>
                  </View>

                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={isSelected ? colors.accentBlue : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </GlassCard>

          <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
            {t('interests.title')}
          </Text>
          <GlassCard style={styles.sectionCard} padding={SPACING.md}>
            <Text style={[styles.interestHint, { color: colors.textSecondary }]}>
              {t('interests.subtitle')}
            </Text>
            <View style={styles.interestGrid}>
              {USER_INTERESTS.map((item) => {
                const selected = interests.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => toggleInterest(item.id)}
                    style={({ pressed }) => [
                      styles.interestChip,
                      {
                        backgroundColor: selected
                          ? colors.tintSecondary
                          : colors.backgroundPrimary,
                        borderColor: selected ? colors.borderPurple : colors.borderSubtle,
                      },
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={t(`interests.items.${item.id}`)}
                  >
                    <Ionicons
                      name={item.icon}
                      size={15}
                      color={selected ? colors.accentPurple : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.interestChipText,
                        { color: selected ? colors.textPrimary : colors.textSecondary },
                      ]}
                    >
                      {t(`interests.items.${item.id}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </GlassCard>

          <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
            {t('profile.settingsHeading')}
          </Text>

          <GlassCard padding={SPACING.md}>
            <View style={[styles.themeBlock, styles.rowDivider, { borderBottomColor: colors.borderSubtle }]}>
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="color-palette-outline" size={17} color={colors.accentBlue} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('profile.appearance')}
                </Text>
              </View>
              <View style={styles.themePillsRow}>
                {THEME_OPTIONS.map((opt) => {
                  const active = opt.id === themeMode;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => void setThemeMode(opt.id)}
                      style={[
                        styles.themePill,
                        {
                          backgroundColor: active ? colors.accentBlue : colors.backgroundPrimary,
                          borderColor: active ? colors.accentBlue : colors.borderGlass,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={13}
                        color={active ? colors.textOnAccent : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.themePillText,
                          { color: active ? colors.textOnAccent : colors.textSecondary },
                        ]}
                      >
                        {t(opt.labelKey)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              onPress={() => navigation.navigate('TravelPlanner')}
              style={({ pressed }) => [
                styles.prefRow,
                styles.rowDivider,
                { borderBottomColor: colors.borderSubtle },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('travelPlanner.title')}
            >
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="airplane-outline" size={17} color={colors.accentPurple} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('travelPlanner.title')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('WeatherCalendar')}
              style={({ pressed }) => [
                styles.prefRow,
                styles.rowDivider,
                { borderBottomColor: colors.borderSubtle },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('homeTools.calendar')}
            >
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="calendar-outline" size={17} color={colors.accentGold} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('homeTools.calendar')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('GoldenHour')}
              style={({ pressed }) => [
                styles.prefRow,
                styles.rowDivider,
                { borderBottomColor: colors.borderSubtle },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('homeTools.goldenHour')}
            >
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="sunny-outline" size={17} color={colors.accentGold} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('homeTools.goldenHour')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('WeatherJournal')}
              style={({ pressed }) => [
                styles.prefRow,
                styles.rowDivider,
                { borderBottomColor: colors.borderSubtle },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('homeTools.journal')}
            >
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="book-outline" size={17} color={colors.accentGold} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('homeTools.journal')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('FamilyDashboard')}
              style={({ pressed }) => [
                styles.prefRow,
                styles.rowDivider,
                { borderBottomColor: colors.borderSubtle },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('homeTools.family')}
            >
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="people-outline" size={17} color={colors.accentGold} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('homeTools.family')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('Language')}
              style={({ pressed }) => [
                styles.prefRow,
                styles.rowDivider,
                { borderBottomColor: colors.borderSubtle },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('profile.changeLanguage')}
            >
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="language-outline" size={17} color={colors.accentBlue} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('profile.changeLanguage')}
                </Text>
              </View>
              <View style={styles.chevronRow}>
                <Text style={[styles.prefValueAccent, { color: colors.accentBlue }]}>
                  {activeLanguageMeta.nativeName}
                </Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </View>
            </Pressable>

            <Pressable
              onPress={() => setCustomizeVisible(true)}
              style={({ pressed }) => [
                styles.prefRow,
                styles.rowDivider,
                { borderBottomColor: colors.borderSubtle },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('profile.customizeCards')}
            >
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="options-outline" size={17} color={colors.accentBlue} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('profile.customizeCards')}
                </Text>
              </View>
              <View style={styles.chevronRow}>
                <Text style={[styles.prefValue, { color: colors.textMuted }]}>
                  {t('profile.visibleCount', {
                    visible: formatLocalizedNumber(visibleCardCount, language),
                    total: formatLocalizedNumber(cards.length, language),
                  })}
                </Text>
                <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
              </View>
            </Pressable>

            <View style={styles.prefRow}>
              <View style={styles.prefLeft}>
                <View
                  style={[
                    styles.prefIcon,
                    { backgroundColor: colors.backgroundPrimary, borderColor: colors.borderSubtle },
                  ]}
                >
                  <Ionicons name="thermometer-outline" size={17} color={colors.accentBlue} />
                </View>
                <Text style={[styles.prefLabel, { color: colors.textPrimary }]}>
                  {t('profile.tempScale')}
                </Text>
              </View>
              <Text style={[styles.prefValue, { color: colors.textMuted }]}>
                {t('profile.tempScaleValue')}
              </Text>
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
    marginBottom: 4,
    lineHeight: 24,
  },
  profileNote: {
    ...TYPOGRAPHY.caption,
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
  logoutButton: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingVertical: SPACING.sm,
    gap: 6,
  },
  logoutText: {
    ...TYPOGRAPHY.label,
  },
  authActionsBlock: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  configNote: {
    ...TYPOGRAPHY.caption,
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
  },
  authSecondaryButton: {
    flex: 1,
    height: 44,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authSecondaryText: {
    ...TYPOGRAPHY.label,
  },
  groupHeading: {
    ...TYPOGRAPHY.label,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
    lineHeight: 19,
  },
  sectionCard: {
    marginBottom: SPACING.xl,
  },
  emptyNote: {
    ...TYPOGRAPHY.caption,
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
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  prefLabel: {
    ...TYPOGRAPHY.cardTitle,
    lineHeight: 22,
    flexShrink: 1,
  },
  prefValue: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
    flexShrink: 1,
    textAlign: 'right',
  },
  prefValueAccent: {
    ...TYPOGRAPHY.caption,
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
  interestHint: {
    ...TYPOGRAPHY.caption,
    marginBottom: SPACING.sm,
    lineHeight: 18,
  },
  interestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  interestChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    gap: 6,
  },
  interestChipText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
    lineHeight: 17,
  },
  themeBlock: {
    paddingVertical: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  themePillsRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  themePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingVertical: SPACING.xs,
    gap: 4,
  },
  themePillText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});
