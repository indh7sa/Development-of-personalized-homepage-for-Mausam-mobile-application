import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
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
import * as Speech from 'expo-speech';
import { useTranslation } from 'react-i18next';

import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { usePersonalization } from '../context/PersonalizationContext';
import { useTheme } from '../context/ThemeContext';
import { useWeatherData } from '../hooks/useWeatherData';
import {
  isAiProviderConfigured,
  requestWeatherAssistantReply,
  type AssistantChatMessage,
} from '../services/weatherAssistantService';
import { formatLocalizedNumber, formatLocalizedTime } from '../utils/localeFormatting';

const PROMPT_KEYS = [
  'assistant.prompts.inniku',
  'assistant.prompts.mazhai',
  'assistant.prompts.chennai',
  'assistant.prompts.wear',
  'assistant.prompts.travelTomorrow',
  'assistant.prompts.summary',
  'assistant.prompts.umbrella',
  'assistant.prompts.outdoor',
] as const;

interface UiChatMessage extends AssistantChatMessage {
  cityLiveTag?: string;
}

const SPEECH_LOCALE_BY_LANG: Record<string, string> = {
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  kn: 'kn-IN',
  en: 'en-IN',
};

/**
 * Multilingual Tamil & English Voice-enabled Weather Assistant grounded in live Open-Meteo data.
 */
export function WeatherAssistantScreen() {
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const { persona, interests } = usePersonalization();
  const { colors, gradients } = useTheme();
  const navigation = useNavigation();
  const { status, weather } = useWeatherData();

  const [inputText, setInputText] = useState('');
  const [userMessages, setUserMessages] = useState<UiChatMessage[]>([]);
  const [isReplying, setIsReplying] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [voiceBannerVisible, setVoiceBannerVisible] = useState(false);
  const listRef = useRef<FlatList<UiChatMessage> | null>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const messageIdCounterRef = useRef(0);

  useEffect(() => {
    return () => {
      void Speech.stop();
    };
  }, []);

  const speakText = (msgId: string, textToSpeak: string) => {
    if (speakingId === msgId) {
      void Speech.stop();
      setSpeakingId(null);
      return;
    }
    void Speech.stop();
    setSpeakingId(msgId);
    Speech.speak(textToSpeak, {
      language: SPEECH_LOCALE_BY_LANG[language] ?? 'en-IN',
      rate: 0.96,
      onDone: () => setSpeakingId((curr) => (curr === msgId ? null : curr)),
      onStopped: () => setSpeakingId((curr) => (curr === msgId ? null : curr)),
      onError: () => setSpeakingId((curr) => (curr === msgId ? null : curr)),
    });
  };

  const aiConfigured = useMemo(() => isAiProviderConfigured(), []);

  const welcomeMessage = useMemo<UiChatMessage>(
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

  const messages = useMemo<UiChatMessage[]>(
    () => [welcomeMessage, ...userMessages],
    [userMessages, welcomeMessage],
  );

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isReplying) return;

    const nowTime = formatLocalizedTime(new Date().toISOString(), language, true);
    messageIdCounterRef.current += 1;
    const userMsgId = `u-${messageIdCounterRef.current}`;
    messageIdCounterRef.current += 1;
    const assistantMsgId = `a-${messageIdCounterRef.current}`;

    const userMsg: UiChatMessage = {
      id: userMsgId,
      role: 'user',
      text: trimmed,
      timestamp: nowTime,
      grounded: true,
    };

    setUserMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsReplying(true);

    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 60);

    try {
      const reply = await requestWeatherAssistantReply({
        question: trimmed,
        weather,
        persona,
        interests,
        language,
        t,
      });

      const cityLiveTag = reply.resolvedWeather
        ? t('assistant.cityLiveTag', {
            city: reply.resolvedWeather.location.name,
            temp: formatLocalizedNumber(reply.resolvedWeather.currentTemperature, language),
          })
        : undefined;

      const assistantMsg: UiChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        text: reply.text,
        timestamp: formatLocalizedTime(new Date().toISOString(), language, true),
        grounded: Boolean(weather || reply.resolvedWeather),
        cityLiveTag,
      };
      setUserMessages((prev) => [...prev, assistantMsg]);
      if (autoSpeak) {
        speakText(assistantMsgId, reply.text);
      }
    } finally {
      setIsReplying(false);
      setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 80);
    }
  };

  return (
    <ScreenContainer edges={['top', 'right', 'bottom', 'left']} style={styles.root}>
      <View
        style={[styles.ambientTopGlow, { backgroundColor: colors.glowBlue }]}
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
            {t('assistant.title')}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {weather ? weather.location.name : t('assistant.groundedTag')}
          </Text>
        </View>

        <Pressable
          onPress={() => void setLanguage(language === 'ta' ? 'en' : 'ta')}
          style={({ pressed }) => [
            styles.groundedPill,
            {
              backgroundColor: colors.backgroundSecondary,
              borderColor: colors.borderSubtle,
            },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={language === 'ta' ? 'Switch to English' : 'Switch to Tamil'}
        >
          <Ionicons name="language-outline" size={13} color={colors.accentGold} />
          <Text style={[styles.groundedText, { color: colors.textPrimary }]}>
            {language === 'ta' ? t('assistant.switchToEnglish') : t('assistant.switchToTamil')}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            if (autoSpeak) {
              void Speech.stop();
              setSpeakingId(null);
            }
            setAutoSpeak((prev) => !prev);
          }}
          style={({ pressed }) => [
            styles.groundedPill,
            {
              backgroundColor: autoSpeak ? colors.tintPrimary : colors.backgroundSecondary,
              borderColor: autoSpeak ? colors.borderAccent : colors.borderSubtle,
            },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={autoSpeak ? t('assistant.autoSpeakOn') : t('assistant.autoSpeakOff')}
        >
          <Ionicons
            name={autoSpeak ? 'volume-high' : 'volume-mute-outline'}
            size={13}
            color={autoSpeak ? colors.accentGold : colors.textSecondary}
          />
          <Text
            style={[
              styles.groundedText,
              { color: autoSpeak ? colors.accentGold : colors.textSecondary },
            ]}
          >
            {autoSpeak ? t('assistant.autoSpeakOn') : t('assistant.autoSpeakOff')}
          </Text>
        </Pressable>
      </View>

      {voiceBannerVisible ? (
        <View style={styles.noticeWrap}>
          <GlassCard accent="blue" padding={SPACING.sm + 2}>
            <View style={styles.noticeRow}>
              <Ionicons name="mic-outline" size={18} color={colors.accentGold} />
              <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
                {t('assistant.voiceUnavailableBanner')}
              </Text>
            </View>
          </GlassCard>
        </View>
      ) : null}

      {!aiConfigured ? (
        <View style={styles.noticeWrap}>
          <GlassCard accent="purple" padding={SPACING.sm + 2}>
            <View style={styles.noticeRow}>
              <Ionicons name="information-circle-outline" size={18} color={colors.accentPurple} />
              <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
                {t('assistant.aiNotConfiguredBanner')}
              </Text>
            </View>
          </GlassCard>
        </View>
      ) : null}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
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
                    colors={gradients.accentPill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.userBubble}
                  >
                    <Text style={[styles.userText, { color: colors.textOnAccent }]}>
                      {item.text}
                    </Text>
                  </LinearGradient>
                ) : (
                  <GlassCard accent="blue" style={styles.botBubble} padding={SPACING.md}>
                    {item.cityLiveTag ? (
                      <View
                        style={[
                          styles.cityTagPill,
                          {
                            backgroundColor: colors.tintPrimary,
                            borderColor: colors.borderAccent,
                          },
                        ]}
                      >
                        <Ionicons name="location-outline" size={12} color={colors.accentGold} />
                        <Text style={[styles.cityTagText, { color: colors.accentGold }]}>
                          {item.cityLiveTag}
                        </Text>
                      </View>
                    ) : null}
                    <Text style={[styles.botText, { color: colors.textSecondary }]}>
                      {item.text}
                    </Text>
                    <View style={styles.bubbleFooterRow}>
                      <Text style={[styles.bubbleTimeText, { color: colors.textMuted }]}>
                        {item.timestamp}
                      </Text>
                      <Pressable
                        onPress={() => speakText(item.id, item.text)}
                        style={({ pressed }) => [
                          styles.speakBtn,
                          {
                            backgroundColor:
                              speakingId === item.id
                                ? colors.tintPrimary
                                : colors.surfaceOverlay,
                            borderColor:
                              speakingId === item.id
                                ? colors.borderAccent
                                : colors.borderSubtle,
                          },
                          pressed && styles.pressed,
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={
                          speakingId === item.id
                            ? t('assistant.voiceStop')
                            : t('assistant.voiceReadAloud')
                        }
                      >
                        <Ionicons
                          name={speakingId === item.id ? 'stop-circle-outline' : 'volume-high-outline'}
                          size={13}
                          color={speakingId === item.id ? colors.accentGold : colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.speakBtnText,
                            {
                              color:
                                speakingId === item.id
                                  ? colors.accentGold
                                  : colors.textSecondary,
                            },
                          ]}
                        >
                          {speakingId === item.id
                            ? t('assistant.voiceStop')
                            : t('assistant.voiceReadAloud')}
                        </Text>
                      </Pressable>
                    </View>
                  </GlassCard>
                )}
              </View>
            );
          }}
          ListFooterComponent={
            isReplying ? (
              <View style={[styles.bubbleRow, styles.bubbleRowBot]}>
                <GlassCard accent="blue" padding={SPACING.sm + 2}>
                  <ActivityIndicator size="small" color={colors.accentBlue} />
                </GlassCard>
              </View>
            ) : undefined
          }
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
                  onPress={() => void sendQuestion(promptLabel)}
                  style={({ pressed }) => [
                    styles.promptChip,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderAccent,
                    },
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={promptLabel}
                >
                  <Text style={[styles.promptChipText, { color: colors.textPrimary }]}>
                    {promptLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <View
          style={[
            styles.inputRow,
            {
              borderTopColor: colors.borderSubtle,
              backgroundColor: colors.backgroundPrimary,
            },
          ]}
        >
          <Pressable
            onPress={() => {
              setVoiceBannerVisible((prev) => !prev);
              inputRef.current?.focus();
            }}
            style={({ pressed }) => [
              styles.micButton,
              {
                backgroundColor: voiceBannerVisible
                  ? colors.tintPrimary
                  : colors.backgroundSecondary,
                borderColor: voiceBannerVisible ? colors.borderAccent : colors.borderGlass,
              },
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('assistant.voiceMicA11y')}
          >
            <Ionicons
              name={voiceBannerVisible ? 'mic' : 'mic-outline'}
              size={18}
              color={voiceBannerVisible ? colors.accentGold : colors.textSecondary}
            />
          </Pressable>
          <TextInput
            ref={inputRef}
            value={inputText}
            onChangeText={setInputText}
            placeholder={t('assistant.inputPlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.backgroundSecondary,
                borderColor: colors.borderGlass,
                color: colors.textPrimary,
              },
            ]}
            returnKeyType="send"
            onSubmitEditing={() => void sendQuestion(inputText)}
          />
          <Pressable
            onPress={() => void sendQuestion(inputText)}
            disabled={!inputText.trim() || isReplying}
            style={({ pressed }) => [
              styles.sendButtonWrap,
              (!inputText.trim() || isReplying) && styles.sendDisabled,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('assistant.sendA11y')}
          >
            <LinearGradient
              colors={gradients.accentPill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.sendButton}
            >
              <Ionicons name="send" size={17} color={colors.textOnAccent} />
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
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextGroup: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    lineHeight: 26,
  },
  headerSubtitle: {
    ...TYPOGRAPHY.caption,
    lineHeight: 17,
  },
  groundedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    gap: 4,
  },
  groundedText: {
    fontSize: 11,
    fontWeight: '600',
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
    lineHeight: 21,
  },
  botBubble: {
    maxWidth: '88%',
  },
  botText: {
    ...TYPOGRAPHY.body,
    lineHeight: 22,
  },
  cityTagPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 3,
    gap: 4,
    marginBottom: SPACING.xs,
  },
  cityTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  bubbleFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  bubbleTimeText: {
    fontSize: 11,
  },
  speakBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 3,
    gap: 4,
  },
  speakBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
  micButton: {
    width: 42,
    height: 42,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  promptsWrap: {
    paddingVertical: SPACING.xs,
  },
  promptsScroll: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.xs,
  },
  promptChip: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
  },
  promptChipText: {
    ...TYPOGRAPHY.caption,
    lineHeight: 17,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    gap: SPACING.xs,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    height: 46,
    ...TYPOGRAPHY.body,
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
