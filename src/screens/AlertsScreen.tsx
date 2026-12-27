import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useWeatherData } from '../hooks/useWeatherData';
import {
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
    accent: COLORS.accentPurple,
  },
  {
    id: 'rain',
    titleKey: 'alertsScreen.categories.rainTitle',
    descKey: 'alertsScreen.categories.rainDesc',
    icon: 'umbrella-outline' as const,
    accent: COLORS.accentBlue,
  },
  {
    id: 'air',
    titleKey: 'alertsScreen.categories.airTitle',
    descKey: 'alertsScreen.categories.airDesc',
    icon: 'sunny-outline' as const,
    accent: COLORS.accentAmber,
  },
];

/**
 * Alerts screen managing Expo Notifications permission and distinguishing live forecast advisories
 * from official government weather warnings.
 */
export function AlertsScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { weather } = useWeatherData();

  const [permStatus, setPermStatus] = useState<NotificationPermissionState>('undetermined');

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

  const liveForecastAlert = weather ? buildLocalizedAlert(weather, t, language) : null;

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.root}>
      <View style={styles.ambientGlow} pointerEvents="none" />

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
              <View style={styles.permIconWrap}>
                <Ionicons
                  name={permStatus === 'granted' ? 'notifications' : 'notifications-off-outline'}
                  size={20}
                  color={permStatus === 'granted' ? COLORS.accentEmerald : COLORS.accentBlue}
                />
              </View>
              <View style={styles.permInfo}>
                <Text style={styles.permTitle}>
                  {permStatus === 'granted'
                    ? t('notifications.permissionGrantedTitle')
                    : t('notifications.permissionPromptTitle')}
                </Text>
                <Text style={styles.permBody}>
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
                  colors={GRADIENTS.accentPill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.enableButton}
                >
                  <Text style={styles.enableText}>{t('notifications.enableButton')}</Text>
                </LinearGradient>
              </Pressable>
            ) : null}
          </GlassCard>

          {/* Forecast-driven Advisory vs Official Warning Distinction */}
          {liveForecastAlert ? (
            <GlassCard accent="purple" style={styles.statusCard} padding={SPACING.lg}>
              <View style={styles.forecastTag}>
                <Ionicons name="analytics-outline" size={14} color={COLORS.accentPurple} />
                <Text style={styles.forecastTagText}>
                  {t('notifications.forecastBasedLabel')}
                </Text>
              </View>

              <Text style={styles.forecastTitle}>{liveForecastAlert.title}</Text>
              <Text style={styles.forecastSummary}>{liveForecastAlert.summary}</Text>

              <View style={styles.distinctionBox}>
                <Ionicons name="information-circle-outline" size={16} color={COLORS.textMuted} />
                <Text style={styles.distinctionText}>
                  {t('notifications.officialWarningDistinction')}
                </Text>
              </View>
            </GlassCard>
          ) : (
            <GlassCard accent="purple" style={styles.statusCard} padding={SPACING.lg}>
              <View style={styles.statusIconWrap}>
                <Ionicons name="shield-checkmark-outline" size={28} color={COLORS.accentBlue} />
              </View>
              <Text style={styles.statusTitle}>{t('alertsScreen.emptyTitle')}</Text>
              <Text style={styles.statusBody}>{t('alertsScreen.emptyBody')}</Text>
            </GlassCard>
          )}

          <Text style={styles.groupHeading}>{t('alertsScreen.categoriesTitle')}</Text>

          {ALERT_CATEGORIES.map((category) => (
            <GlassCard key={category.id} style={styles.categoryCard} padding={SPACING.md}>
              <View style={styles.categoryRow}>
                <View
                  style={[
                    styles.categoryIcon,
                    {
                      backgroundColor: `${category.accent}20`,
                      borderColor: `${category.accent}44`,
                    },
                  ]}
                >
                  <Ionicons name={category.icon} size={20} color={category.accent} />
                </View>

                <View style={styles.categoryContent}>
                  <Text style={styles.categoryTitle}>{t(category.titleKey)}</Text>
                  <Text style={styles.categoryDescription}>{t(category.descKey)}</Text>
                </View>
              </View>
            </GlassCard>
          ))}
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
    backgroundColor: COLORS.glowPurple,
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
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permInfo: {
    flex: 1,
  },
  permTitle: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.textPrimary,
    marginBottom: 2,
    lineHeight: 22,
  },
  permBody: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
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
    color: COLORS.textPrimary,
  },
  statusCard: {
    marginBottom: SPACING.xl,
  },
  forecastTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(147, 102, 255, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.borderPurple,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    gap: 5,
    marginBottom: SPACING.sm,
  },
  forecastTagText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.accentPurple,
  },
  forecastTitle: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    lineHeight: 24,
  },
  forecastSummary: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    marginBottom: SPACING.md,
    lineHeight: 21,
  },
  distinctionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    borderRadius: RADII.md,
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  distinctionText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    flex: 1,
    lineHeight: 17,
  },
  statusIconWrap: {
    width: 56,
    height: 56,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundPrimary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: SPACING.md,
  },
  statusTitle: {
    ...TYPOGRAPHY.sectionTitle,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    textAlign: 'center',
    lineHeight: 24,
  },
  statusBody: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  groupHeading: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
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
    color: COLORS.textPrimary,
    marginBottom: 2,
    lineHeight: 22,
  },
  categoryDescription: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.8,
  },
});
