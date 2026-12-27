import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import type { HomeCardId, HomeCardPreference } from '../types/weather';
import { GlassCard } from './GlassCard';

interface CustomizeHomepageModalProps {
  visible: boolean;
  cards: HomeCardPreference[];
  onClose: () => void;
  onMoveCard: (cardId: HomeCardId, direction: 'up' | 'down') => void;
  onToggleCard: (cardId: HomeCardId) => void;
  onResetLayout: () => void;
}

/**
 * Allows users to reorder localized homepage weather cards and toggle their visibility.
 */
export function CustomizeHomepageModal({
  visible,
  cards,
  onClose,
  onMoveCard,
  onToggleCard,
  onResetLayout,
}: CustomizeHomepageModalProps) {
  const { t } = useTranslation();
  const { colors, gradients } = useTheme();
  const visibleCount = cards.filter((card) => card.visible).length;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.backgroundPrimary }]}
        edges={['top', 'right', 'bottom', 'left']}
      >
        <View style={styles.header}>
          <View style={styles.headerTextGroup}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {t('customizeModal.title')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('customizeModal.subtitle')}
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.closeButton,
              {
                backgroundColor: colors.backgroundSecondary,
                borderColor: colors.borderGlass,
              },
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('customizeModal.closeA11y')}
          >
            <Ionicons name="close" size={22} color={colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        >
          {cards.map((card, index) => {
            const isFirst = index === 0;
            const isLast = index === cards.length - 1;
            const disableToggleOff = card.visible && visibleCount <= 1;
            const cardLabel = t(`customizeModal.cards.${card.id}.label`, {
              defaultValue: card.label,
            });
            const cardDesc = t(`customizeModal.cards.${card.id}.description`, {
              defaultValue: card.description,
            });

            return (
              <GlassCard
                key={card.id}
                accent={card.visible ? 'blue' : 'none'}
                style={[styles.cardItem, !card.visible && styles.cardHidden]}
                padding={SPACING.md}
              >
                <View style={styles.row}>
                  <View style={styles.reorderGroup}>
                    <Pressable
                      disabled={isFirst}
                      onPress={() => onMoveCard(card.id, 'up')}
                      style={({ pressed }) => [
                        styles.arrowButton,
                        {
                          backgroundColor: colors.backgroundPrimary,
                          borderColor: colors.borderGlass,
                        },
                        isFirst && styles.arrowDisabled,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={t('customizeModal.moveUpA11y', { label: cardLabel })}
                    >
                      <Ionicons
                        name="arrow-up"
                        size={16}
                        color={isFirst ? colors.textMuted : colors.textPrimary}
                      />
                    </Pressable>
                    <Pressable
                      disabled={isLast}
                      onPress={() => onMoveCard(card.id, 'down')}
                      style={({ pressed }) => [
                        styles.arrowButton,
                        {
                          backgroundColor: colors.backgroundPrimary,
                          borderColor: colors.borderGlass,
                        },
                        isLast && styles.arrowDisabled,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={t('customizeModal.moveDownA11y', { label: cardLabel })}
                    >
                      <Ionicons
                        name="arrow-down"
                        size={16}
                        color={isLast ? colors.textMuted : colors.textPrimary}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.infoGroup}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      {cardLabel}
                    </Text>
                    <Text style={[styles.cardDescription, { color: colors.textSecondary }]}>
                      {cardDesc}
                    </Text>
                  </View>

                  <Switch
                    value={card.visible}
                    disabled={disableToggleOff}
                    onValueChange={() => onToggleCard(card.id)}
                    trackColor={{
                      false: colors.surfaceSwitchOff,
                      true: colors.accentBlue,
                    }}
                    thumbColor={colors.textOnAccent}
                    accessibilityLabel={t('customizeModal.toggleA11y', { label: cardLabel })}
                  />
                </View>
              </GlassCard>
            );
          })}
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
          <Pressable
            onPress={onResetLayout}
            style={({ pressed }) => [
              styles.resetButton,
              {
                backgroundColor: colors.backgroundSecondary,
                borderColor: colors.borderGlass,
              },
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('common.resetDefault')}
          >
            <Ionicons name="refresh-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.resetText, { color: colors.textSecondary }]}>
              {t('common.resetDefault')}
            </Text>
          </Pressable>

          <Pressable
            onPress={onClose}
            style={({ pressed }) => [styles.doneWrap, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={t('common.done')}
          >
            <LinearGradient
              colors={gradients.accentPill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.doneButton}
            >
              <Text style={[styles.doneText, { color: colors.textOnAccent }]}>
                {t('common.done')}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  headerTextGroup: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 28,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 2,
    lineHeight: 18,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  cardItem: {
    width: '100%',
  },
  cardHidden: {
    opacity: 0.6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  reorderGroup: {
    gap: 4,
  },
  arrowButton: {
    width: 30,
    height: 28,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowDisabled: {
    opacity: 0.35,
  },
  infoGroup: {
    flex: 1,
  },
  cardTitle: {
    ...TYPOGRAPHY.cardTitle,
    marginBottom: 2,
    lineHeight: 22,
  },
  cardDescription: {
    ...TYPOGRAPHY.caption,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    borderTopWidth: 1,
    gap: SPACING.sm,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    gap: 6,
  },
  resetText: {
    ...TYPOGRAPHY.label,
    lineHeight: 19,
  },
  doneWrap: {
    flex: 1,
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  doneButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm + 3,
  },
  doneText: {
    ...TYPOGRAPHY.label,
    fontSize: 15,
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.78,
  },
});
