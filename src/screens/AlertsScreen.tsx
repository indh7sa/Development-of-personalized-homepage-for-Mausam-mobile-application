import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useWeatherData } from '../hooks/useWeatherData';
import {
  evaluateMultiLocationAlerts,
  getNotificationPermissionStatus,
  requestNotificationPermission,
  type NotificationPermissionState,
} from '../services/notificationService';
import { buildLocalizedAlert } from '../utils/personalization';

const ALERT_CATEGORIES = [
  {
    id: 'severe',
    titleKey: 'alertsScreen.categories.severeTitle',
    descKey: 'alertsScreen.categories.severeDesc',
    icon: 'thunderstorm-outline' as const,
    tone: 'purple' as const,
  },
  {
    id: 'rain',
    titleKey: 'alertsScreen.categories.rainTitle',
    descKey: 'alertsScreen.categories.rainDesc',
    icon: 'umbrella-outline' as const,
    tone: 'blue' as const,
  },
  {
    id: 'air',
    titleKey: 'alertsScreen.categories.airTitle',
    descKey: 'alertsScreen.categories.airDesc',
    icon: 'sunny-outline' as const,
    tone: 'amber' as const,
  },
];

/**
 * Alerts screen managing Expo Notifications permission and distinguishing live forecast advisories
 * from official government weather warnings.
 */
export function AlertsScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors, gradients } = useTheme();
  const { notificationPreferences, favoriteLocations } = useAuth();
  const { weather } = useWeatherData();

  const [permStatus, setPermStatus] = useState<NotificationPermissionState>('undetermined');
  const [checkFeedback, setCheckFeedback] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadPermission = async () => {
      const current = await getNotificationPermissionStatus();
      if (active) setPermStatus(current);
    };
    void loadPermission();
    return () => {
      active = false;
    };
  }, []);

  const handleEnableNotifications = async () => {
    const nextStatus = await requestNotificationPermission();
    setPermStatus(nextStatus);
  };

  const handleCheckAlertsNow = async () => {
    if (permStatus !== 'granted') {
      setCheckFeedback(t('alertsScreen.needPermissionHint'));
      return;
    }
    const { checkedLocations, totalDispatched } = await evaluateMultiLocationAlerts({
      primaryWeather: weather,
      favoriteLocations,
      preferences: notificationPreferences,
      language,
      t,
    });
    setCheckFeedback(
      totalDispatched > 0
        ? t('alertsScreen.checkedMultiTriggered', {
            count: totalDispatched,
            locations: checkedLocations,
          })
        : t('alertsScreen.checkedMultiClear', { locations: checkedLocations }),
    );
  };

  const liveForecastAlert = weather ? buildLocalizedAlert(weather, t, language) : null;

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.root}>
      <View
        style={[styles.ambientGlow, { backgroundColor: colors.glowPurple }]}
        pointerEvents="none"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentInner}>
          <ScreenHeader
            title={t('alertsScreen.title')}
            subtitle={t('alertsScreen.subtitle')}
            icon="notifications-outline"
          />

          {/* Smart Notification Permission Card */}
          <GlassCard accent="blue" style={styles.permissionCard} padding={SPACING.md}>
            <View style={styles.permRow}>
              <View
                style={[
                  styles.permIconWrap,
                  {
                    backgroundColor: colors.backgroundPrimary,
                    borderColor: colors.borderAccent,
                  },
                ]}
              >
                <Ionicons
                  name={permStatus === 'granted' ? 'notifications' : 'notifications-off-outline'}
                  size={20}
                  color={permStatus === 'granted' ? colors.accentEmerald : colors.accentBlue}
                />
              </View>
              <View style={styles.permInfo}>
                <Text style={[styles.permTitle, { color: colors.textPrimary }]}>
                  {permStatus === 'granted'
                    ? t('notifications.permissionGrantedTitle')
                    : t('notifications.permissionPromptTitle')}
                </Text>
                <Text style={[styles.permBody, { color: colors.textSecondary }]}>
                  {permStatus === 'granted'
                    ? t('notifications.permissionGrantedBody')
                    : t('notifications.permissionPromptBody')}
                </Text>
              </View>
            </View>

            {permStatus !== 'granted' ? (
              <Pressable
                onPress={() => void handleEnableNotifications()}
                style={({ pressed }) => [styles.enableWrap, pressed && styles.pressed]}
                accessibilityRole="button"
                accessibilityLabel={t('notifications.enableButton')}
              >
                <LinearGradient
                  colors={gradients.accentPill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.enableButton}
                >
                  <Text style={[styles.enableText, { color: colors.textOnAccent }]}>
                    {t('notifications.enableButton')}
                  </Text>
                </LinearGradient>
              </Pressable>
            ) : (
              <View style={styles.checkActions}>
                <Pressable
                  onPress={() => void handleCheckAlertsNow()}
                  style={({ pressed }) => [
                    styles.checkButton,
                    {
                      backgroundColor: colors.backgroundPrimary,
                      borderColor: colors.borderAccent,
                    },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('alertsScreen.checkNowButton')}
                >
                  <Ionicons name="pulse-outline" size={16} color={colors.accentBlue} />
                  <Text style={[styles.checkButtonText, { color: colors.accentBlue }]}>
                    {t('alertsScreen.checkNowButton')}
                  </Text>
                </Pressable>
                {checkFeedback ? (
                  <Text style={[styles.checkFeedback, { color: colors.textSecondary }]}>
                    {checkFeedback}
                  </Text>
                ) : null}
              </View>
            )}
          </GlassCard>

          {/* Forecast-driven Advisory vs Official Warning Distinction */}
          {liveForecastAlert ? (
            <GlassCard accent="purple" style={styles.statusCard} padding={SPACING.lg}>
              <View
                style={[
                  styles.forecastTag,
                  {
                    backgroundColor: colors.tintSecondary,
                    borderColor: colors.borderPurple,
                  },
                ]}
              >
                <Ionicons name="analytics-outline" size={14} color={colors.accentPurple} />
                <Text style={[styles.forecastTagText, { color: colors.accentPurple }]}>
                  {t('notifications.forecastBasedLabel')}
                </Text>
              </View>

              <Text style={[styles.forecastTitle, { color: colors.textPrimary }]}>
                {liveForecastAlert.title}
              </Text>
              <Text style={[styles.forecastSummary, { color: colors.textSecondary }]}>
                {liveForecastAlert.summary}
              </Text>

              <View
                style={[
                  styles.distinctionBox,
                  {
                    backgroundColor: colors.backgroundPrimary,
                    borderColor: colors.borderSubtle,
                  },
                ]}
              >
                <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
                <Text style={[styles.distinctionText, { color: colors.textMuted }]}>
                  {t('notifications.officialWarningDistinction')}
                </Text>
              </View>
            </GlassCard>
          ) : (
            <GlassCard accent="purple" style={styles.statusCard} padding={SPACING.lg}>
              <View
                style={[
                  styles.statusIconWrap,
                  {
                    backgroundColor: colors.backgroundPrimary,
                    borderColor: colors.borderAccent,
                  },
                ]}
              >
                <Ionicons name="shield-checkmark-outline" size={28} color={colors.accentBlue} />
              </View>
              <Text style={[styles.statusTitle, { color: colors.textPrimary }]}>
                {t('alertsScreen.emptyTitle')}
              </Text>
              <Text style={[styles.statusBody, { color: colors.textSecondary }]}>
                {t('alertsScreen.emptyBody')}
              </Text>
            </GlassCard>
          )}

          <Text style={[styles.groupHeading, { color: colors.textSecondary }]}>
            {t('alertsScreen.categoriesTitle')}
          </Text>

          {ALERT_CATEGORIES.map((category) => {
            const accent =
              category.tone === 'purple'
                ? colors.accentPurple
                : category.tone === 'amber'
                  ? colors.accentAmber
                  : colors.accentBlue;
            return (
              <GlassCard key={category.id} style={styles.categoryCard} padding={SPACING.md}>
                <View style={styles.categoryRow}>
                  <View
                    style={[
                      styles.categoryIcon,
                      {
                        backgroundColor: `${accent}20`,
                        borderColor: `${accent}44`,
                      },
                    ]}
                  >
                    <Ionicons name={category.icon} size={20} color={accent} />
                  </View>

                  <View style={styles.categoryContent}>
                    <Text style={[styles.categoryTitle, { color: colors.textPrimary }]}>
                      {t(category.titleKey)}
                    </Text>
                    <Text style={[styles.categoryDescription, { color: colors.textSecondary }]}>
                      {t(category.descKey)}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            );
          })}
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
  ambientGlow: {
    position: 'absolute',
    top: -110,
    left: -90,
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
  permissionCard: {
    marginBottom: SPACING.md,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  permIconWrap: {
    width: 40,
    height: 40,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permInfo: {
    flex: 1,
  },
  permTitle: {
    ...TYPOGRAPHY.cardTitle,
    marginBottom: 2,
    lineHeight: 22,
  },
  permBody: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  enableWrap: {
    marginTop: SPACING.md,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  enableButton: {
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enableText: {
    ...TYPOGRAPHY.label,
  },
  checkActions: {
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  checkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    height: 40,
    gap: 6,
  },
  checkButtonText: {
    ...TYPOGRAPHY.label,
  },
  checkFeedback: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    lineHeight: 18,
  },
  statusCard: {
    marginBottom: SPACING.xl,
  },
  forecastTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    gap: 5,
    marginBottom: SPACING.sm,
  },
  forecastTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  forecastTitle: {
    ...TYPOGRAPHY.sectionTitle,
    marginBottom: SPACING.xs,
    lineHeight: 24,
  },
  forecastSummary: {
    ...TYPOGRAPHY.body,
    marginBottom: SPACING.md,
    lineHeight: 21,
  },
  distinctionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.md,
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  distinctionText: {
    ...TYPOGRAPHY.caption,
    flex: 1,
    lineHeight: 17,
  },
  statusIconWrap: {
    width: 56,
    height: 56,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  statusTitle: {
    ...TYPOGRAPHY.sectionTitle,
    marginBottom: SPACING.xs,
    textAlign: 'center',
    lineHeight: 24,
  },
  statusBody: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  groupHeading: {
    ...TYPOGRAPHY.label,
    marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.xxs,
    lineHeight: 19,
  },
  categoryCard: {
    marginBottom: SPACING.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIcon: {
    width: 42,
    height: 42,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  categoryContent: {
    flex: 1,
  },
  categoryTitle: {
    ...TYPOGRAPHY.cardTitle,
    marginBottom: 2,
    lineHeight: 22,
  },
  categoryDescription: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.8,
  },
});
