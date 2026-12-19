import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { buildFavoriteLocationId, useAuth } from '../context/AuthContext';
import { searchCitiesByName } from '../services/geocodingApi';
import { WeatherServiceError } from '../services/httpClient';
import type { CitySearchResult } from '../types/weather';
import { GlassCard } from './GlassCard';

interface CitySearchModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectCity: (city: CitySearchResult) => void;
  onUseCurrentLocation: () => void;
}

/**
 * Localized modal search experience powered by Open-Meteo Geocoding API & saved favourites.
 */
export function CitySearchModal({
  visible,
  onClose,
  onSelectCity,
  onUseCurrentLocation,
}: CitySearchModalProps) {
  const { t } = useTranslation();
  const { favoriteLocations, toggleFavoriteLocation } = useAuth();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CitySearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const executeSearch = useCallback(
    async (searchText: string) => {
      const trimmed = searchText.trim();
      if (trimmed.length < 2) {
        abortRef.current?.abort();
        setResults([]);
        setSearchError(null);
        setIsSearching(false);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsSearching(true);
      setSearchError(null);

      try {
        const cities = await searchCitiesByName(trimmed, { signal: controller.signal });
        setResults(cities);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }
        if (error instanceof WeatherServiceError) {
          setSearchError(
            t(error.translationKey, {
              ...error.translationParams,
              defaultValue: error.message,
            }),
          );
        } else {
          setSearchError(t('errors.citySearchError'));
        }
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    },
    [t],
  );

  useEffect(() => {
    if (!visible) {
      abortRef.current?.abort();
      return;
    }

    const timer = setTimeout(() => {
      void executeSearch(query);
    }, 350);

    return () => {
      clearTimeout(timer);
    };
  }, [executeSearch, query, visible]);

  const handleClose = () => {
    abortRef.current?.abort();
    onClose();
  };

  const handleChooseCity = (city: CitySearchResult) => {
    setQuery('');
    setResults([]);
    onSelectCity(city);
    onClose();
  };

  const handleUseGps = () => {
    setQuery('');
    setResults([]);
    onUseCurrentLocation();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.safeArea} edges={['top', 'right', 'bottom', 'left']}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{t('searchModal.title')}</Text>
            <Pressable
              onPress={handleClose}
              style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={t('searchModal.closeSearchA11y')}
            >
              <Ionicons name="close" size={22} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.searchBar}>
            <Ionicons name="search-outline" size={18} color={COLORS.accentBlue} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('searchModal.placeholder')}
              placeholderTextColor={COLORS.textMuted}
              style={styles.input}
              autoFocus
              returnKeyType="search"
              autoCorrect={false}
              onSubmitEditing={() => void executeSearch(query)}
            />
            {query.length > 0 ? (
              <Pressable
                onPress={() => setQuery('')}
                accessibilityRole="button"
                accessibilityLabel={t('searchModal.clearSearchA11y')}
              >
                <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
              </Pressable>
            ) : null}
          </View>

          <Pressable
            onPress={handleUseGps}
            style={({ pressed }) => [styles.gpsButtonWrap, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={t('searchModal.useCurrentGps')}
          >
            <GlassCard accent="blue" padding={SPACING.sm + 2}>
              <View style={styles.gpsRow}>
                <Ionicons name="navigate" size={18} color={COLORS.accentBlue} />
                <Text style={styles.gpsText}>{t('searchModal.useCurrentGps')}</Text>
              </View>
            </GlassCard>
          </Pressable>

          {isSearching ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="small" color={COLORS.accentBlue} />
              <Text style={styles.stateText}>{t('searchModal.searching')}</Text>
            </View>
          ) : searchError ? (
            <View style={styles.centerState}>
              <Ionicons name="cloud-offline-outline" size={26} color={COLORS.accentPurple} />
              <Text style={styles.stateText}>{searchError}</Text>
              <Pressable
                onPress={() => void executeSearch(query)}
                style={styles.retryChip}
                accessibilityRole="button"
                accessibilityLabel={t('searchModal.retrySearch')}
              >
                <Text style={styles.retryChipText}>{t('searchModal.retrySearch')}</Text>
              </Pressable>
            </View>
          ) : query.trim().length < 2 ? (
            <View style={styles.idleContainer}>
              {favoriteLocations.length > 0 ? (
                <View style={styles.favSection}>
                  <Text style={styles.favHeading}>{t('favorites.savedCities')}</Text>
                  <FlatList
                    data={favoriteLocations}
                    keyExtractor={(item) => item.id}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.listContent}
                    renderItem={({ item }) => (
                      <Pressable
                        onPress={() =>
                          handleChooseCity({
                            id: Number.parseInt(item.id.replace(/\D/g, ''), 10) || Date.now(),
                            name: item.name,
                            region: item.region,
                            latitude: item.latitude,
                            longitude: item.longitude,
                          })
                        }
                        style={({ pressed }) => [styles.resultItemWrap, pressed && styles.pressed]}
                        accessibilityRole="button"
                        accessibilityLabel={`${item.name}, ${item.region}`}
                      >
                        <GlassCard accent="purple" padding={SPACING.md}>
                          <View style={styles.resultRow}>
                            <View style={styles.resultTextGroup}>
                              <Text style={styles.resultCity}>{item.name}</Text>
                              <Text style={styles.resultRegion}>{item.region}</Text>
                            </View>
                            <Ionicons name="heart" size={18} color={COLORS.accentPurple} />
                          </View>
                        </GlassCard>
                      </Pressable>
                    )}
                  />
                </View>
              ) : (
                <View style={styles.centerState}>
                  <Ionicons name="globe-outline" size={26} color={COLORS.textMuted} />
                  <Text style={styles.stateText}>{t('searchModal.typeHint')}</Text>
                </View>
              )}
            </View>
          ) : results.length === 0 ? (
            <View style={styles.centerState}>
              <Ionicons name="search-outline" size={26} color={COLORS.textMuted} />
              <Text style={styles.stateText}>
                {t('searchModal.noResults', { query: query.trim() })}
              </Text>
            </View>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => String(item.id)}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => {
                const favId = buildFavoriteLocationId(item.latitude, item.longitude);
                const isSaved = favoriteLocations.some((fav) => fav.id === favId);

                return (
                  <Pressable
                    onPress={() => handleChooseCity(item)}
                    style={({ pressed }) => [styles.resultItemWrap, pressed && styles.pressed]}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.name}, ${item.region}`}
                  >
                    <GlassCard padding={SPACING.md}>
                      <View style={styles.resultRow}>
                        <View style={styles.resultTextGroup}>
                          <Text style={styles.resultCity}>{item.name}</Text>
                          <Text style={styles.resultRegion}>{item.region}</Text>
                        </View>
                        <View style={styles.resultActions}>
                          <Pressable
                            onPress={() =>
                              void toggleFavoriteLocation({
                                latitude: item.latitude,
                                longitude: item.longitude,
                                name: item.name,
                                region: item.region,
                                source: 'search',
                              })
                            }
                            hitSlop={8}
                            accessibilityRole="button"
                            accessibilityLabel={
                              isSaved ? t('favorites.removeA11y') : t('favorites.addA11y')
                            }
                          >
                            <Ionicons
                              name={isSaved ? 'heart' : 'heart-outline'}
                              size={19}
                              color={isSaved ? COLORS.accentPurple : COLORS.textSecondary}
                            />
                          </Pressable>
                          <Ionicons name="chevron-forward" size={18} color={COLORS.accentBlue} />
                        </View>
                      </View>
                    </GlassCard>
                  </Pressable>
                );
              }}
            />
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.backgroundPrimary,
    paddingHorizontal: SPACING.md,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 28,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: RADII.full,
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderGlass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    borderRadius: RADII.lg,
    paddingHorizontal: SPACING.md,
    height: 50,
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  input: {
    flex: 1,
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
  },
  gpsButtonWrap: {
    marginBottom: SPACING.md,
  },
  gpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  gpsText: {
    ...TYPOGRAPHY.label,
    color: COLORS.textPrimary,
    lineHeight: 19,
  },
  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  idleContainer: {
    flex: 1,
  },
  favSection: {
    flex: 1,
  },
  favHeading: {
    ...TYPOGRAPHY.label,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    lineHeight: 19,
  },
  stateText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryChip: {
    backgroundColor: COLORS.backgroundSecondary,
    borderWidth: 1,
    borderColor: COLORS.borderAccent,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    marginTop: SPACING.xs,
  },
  retryChipText: {
    ...TYPOGRAPHY.label,
    color: COLORS.accentBlue,
    lineHeight: 19,
  },
  listContent: {
    paddingBottom: SPACING.xxl,
    gap: SPACING.xs + 2,
  },
  resultItemWrap: {
    width: '100%',
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  resultTextGroup: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  resultCity: {
    ...TYPOGRAPHY.cardTitle,
    color: COLORS.textPrimary,
    marginBottom: 2,
    lineHeight: 22,
  },
  resultRegion: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.78,
  },
});
