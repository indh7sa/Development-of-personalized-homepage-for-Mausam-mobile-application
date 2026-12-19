import { useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { COLORS, GRADIENTS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { useWeatherData } from '../hooks/useWeatherData';
import {
  generateGroundedWeatherReply,
  isAiProviderConfigured,
  type AssistantChatMessage,
} from '../services/weatherAssistantService';
import { formatLocalizedTime } from '../utils/localeFormatting';

const PROMPT_KEYS = [
  'assistant.prompts.summary',
  'assistant.prompts.umbrella',
  'assistant.prompts.wear',
  'assistant.prompts.outdoor',
  'assistant.prompts.aqiUv',
  'assistant.prompts.weekly',
] as const;

/**
 * Multilingual Weather Assistant chat interface grounded in live Open-Meteo weather data.
 */
export function WeatherAssistantScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { persona } = usePersonalization();
  const navigation = useNavigation();
  const { status, weather } = useWeatherData();

  const [inputText, setInputText] = useState('');
  const [userMessages, setUserMessages] = useState<AssistantChatMessage[]>([]);
  const listRef = useRef<FlatList<AssistantChatMessage> | null>(null);
  const messageIdCounterRef = useRef(0);

  const aiConfigured = useMemo(() => isAiProviderConfigured(), []);

  const welcomeMessage = useMemo<AssistantChatMessage>(
    () => ({
      id: 'welcome-msg',
      role: 'assistant',
      text: weather
        ? t('assistant.welcomeWithCity', { city: weather.location.name })
        : status === 'loading'
          ? t('assistant.welcomeLoading')
          : t('assistant.welcomeNoCity'),
      timestamp: formatLocalizedTime(new Date().toISOString(), language, true),
      grounded: Boolean(weather),
    }),
    [language, status, t, weather],
  );

  const messages = useMemo(
    () => [welcomeMessage, ...userMessages],
    [userMessages, welcomeMessage],
  );

  const sendQuestion = (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;

    const nowTime = formatLocalizedTime(new Date().toISOString(), language, true);
    messageIdCounterRef.current += 1;
    const userMsgId = `u-${messageIdCounterRef.current}`;
    messageIdCounterRef.current += 1;
    const assistantMsgId = `a-${messageIdCounterRef.current}`;

    const userMsg: AssistantChatMessage = {
      id: userMsgId,
      role: 'user',
      text: trimmed,
      timestamp: nowTime,
      grounded: true,
    };

    const replyText = generateGroundedWeatherReply({
      question: trimmed,
      weather,
      persona,
      language,
      t,
    });

    const assistantMsg: AssistantChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: replyText,
      timestamp: nowTime,
      grounded: Boolean(weather),
    };

    setUserMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInputText('');

    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 80);
  };

  return (
    <ScreenContainer edges={['top', 'right', 'bottom', 'left']} style={styles.root}>
      <View style={styles.ambientTopGlow} pointerEvents="none" />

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
          <Text style={styles.headerTitle}>{t('assistant.title')}</Text>
          <Text style={styles.headerSubtitle}>
            {weather ? weather.location.name : t('assistant.groundedTag')}
          </Text>
        </View>

        <View style={styles.groundedPill}>
          <Ionicons name="sparkles" size={13} color={COLORS.accentBlue} />
          <Text style={styles.groundedText}>{t('assistant.groundedTag')}</Text>
        </View>
      </View>

      {!aiConfigured ? (
        <View style={styles.noticeWrap}>
          <GlassCard accent="purple" padding={SPACING.sm + 2}>
            <View style={styles.noticeRow}>
              <Ionicons name="information-circle-outline" size={18} color={COLORS.accentPurple} />
              <Text style={styles.noticeText}>{t('assistant.aiNotConfiguredBanner')}</Text>
            </View>
          </GlassCard>
        </View>
      ) : null}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chatList}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const isUser = item.role === 'user';
            return (
              <View style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowBot]}>
                {isUser ? (
                  <LinearGradient
                    colors={GRADIENTS.accentPill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.userBubble}
                  >
                    <Text style={styles.userText}>{item.text}</Text>
                  </LinearGradient>
                ) : (
                  <GlassCard accent="blue" style={styles.botBubble} padding={SPACING.md}>
                    <Text style={styles.botText}>{item.text}</Text>
                  </GlassCard>
                )}
              </View>
            );
          }}
        />

        <View style={styles.promptsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.promptsScroll}
          >
            {PROMPT_KEYS.map((key) => {
              const promptLabel = t(key);
              return (
                <Pressable
                  key={key}
                  onPress={() => sendQuestion(promptLabel)}
                  style={({ pressed }) => [styles.promptChip, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={promptLabel}
                >
                  <Text style={styles.promptChipText}>{promptLabel}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder={t('assistant.inputPlaceholder')}
            placeholderTextColor={COLORS.textMuted}
            style={styles.input}
            returnKeyType="send"
            onSubmitEditing={() => sendQuestion(inputText)}
          />
          <Pressable
            onPress={() => sendQuestion(inputText)}
            disabled={!inputText.trim()}
            style={({ pressed }) => [
              styles.sendButtonWrap,
              !inputText.trim() && styles.sendDisabled,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('assistant.sendA11y')}
          >
            <LinearGradient
              colors={GRADIENTS.accentPill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.sendButton}
            >
              <Ionicons name="send" size={17} color={COLORS.textPrimary} />
            </LinearGradient>
          </Pressable>
        </View>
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
    backgroundColor: COLORS.glowBlue,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.sm,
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
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 26,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
  groundedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    gap: 4,
  },
  groundedText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.accentBlue,
  },
  noticeWrap: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.xs,
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.xs,
  },
  noticeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  chatList: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  bubbleRow: {
    flexDirection: 'row',
    width: '100%',
  },
  bubbleRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleRowBot: {
    justifyContent: 'flex-start',
  },
  userBubble: {
    maxWidth: '82%',
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
  },
  userText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    lineHeight: 21,
  },
  botBubble: {
    maxWidth: '88%',
  },
  botText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  promptsWrap: {
    paddingVertical: SPACING.xs,
  },
  promptsScroll: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
  },
  promptChip: {
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
  },
  promptChipText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textPrimary,
    lineHeight: 17,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    backgroundColor: COLORS.backgroundPrimary,
    gap: SPACING.xs,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    height: 46,
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
  },
  sendButtonWrap: {
    borderRadius: RADII.full,
    overflow: 'hidden',
  },
  sendButton: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.78,
  },
});
