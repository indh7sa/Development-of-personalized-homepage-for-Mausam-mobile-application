import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type Ref } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { WebView, type WebViewProps } from 'react-native-webview';

import { CitySearchModal } from '../components/CitySearchModal';
import { GlassCard } from '../components/GlassCard';
import { ScreenContainer } from '../components/ScreenContainer';
import { ScreenHeader } from '../components/ScreenHeader';
import { RADII, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useWeatherData } from '../hooks/useWeatherData';
import { fetchLiveRadarFrames, type RadarFeedResult } from '../services/radarService';
import { formatLocalizedNumber, formatLocalizedTime } from '../utils/localeFormatting';

type WebViewInstance = { injectJavaScript: (script: string) => void };
const RadarWebView = WebView as unknown as ComponentType<
  WebViewProps & { ref?: Ref<WebViewInstance> }
>;

const DEFAULT_COORDS = {
  latitude: 13.0827,
  longitude: 80.2707,
  name: 'Chennai',
};

function buildLeafletRadarHtml(
  lat: number,
  lon: number,
  zoom: number,
  isDark: boolean,
  radarTemplate: string | null,
  showRadar: boolean,
  cityLabel: string,
): string {
  const safeLat = Number.isFinite(lat) ? lat : DEFAULT_COORDS.latitude;
  const safeLon = Number.isFinite(lon) ? lon : DEFAULT_COORDS.longitude;
  const safeZoom = Math.min(12, Math.max(3, zoom));
  const baseTile = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
  const safeLabel = cityLabel.replace(/['"<>\\]/g, '');
  const radarUrl = showRadar && radarTemplate ? radarTemplate : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: ${isDark ? '#08090D' : '#F4F1EA'}; }
    .leaflet-control-attribution { font-size: 9px !important; opacity: 0.65; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    (function() {
      var map = L.map('map', { zoomControl: false, attributionControl: true }).setView([${safeLat}, ${safeLon}], ${safeZoom});
      L.tileLayer('${baseTile}', { subdomains: 'abcd', maxZoom: 18 }).addTo(map);
      var markerIcon = L.divIcon({
        className: 'mausam-pin',
        html: '<div style="width:14px;height:14px;border-radius:50%;background:#D4AF70;border:3px solid #08090D;box-shadow:0 0 10px rgba(212,175,112,0.85);"></div>',
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });
      var marker = L.marker([${safeLat}, ${safeLon}], { icon: markerIcon }).addTo(map);
      if ('${safeLabel}') { marker.bindPopup('${safeLabel}'); }
      var radarLayer = null;
      window.setMausamRadar = function(url) {
        if (radarLayer) { map.removeLayer(radarLayer); radarLayer = null; }
        if (url) {
          radarLayer = L.tileLayer(url, { opacity: 0.65, zIndex: 20, maxNativeZoom: 7, maxZoom: 12 }).addTo(map);
        }
      };
      window.setMausamCenter = function(newLat, newLon, newZoom, label) {
        map.setView([newLat, newLon], newZoom || map.getZoom(), { animate: true });
        marker.setLatLng([newLat, newLon]);
        if (label) { marker.bindPopup(label); }
      };
      window.mausamZoom = function(delta) {
        map.setZoom(Math.min(12, Math.max(3, map.getZoom() + delta)));
      };
      window.setMausamRadar('${radarUrl}');
    })();
  </script>
</body>
</html>`;
}

/**
 * Interactive Live Weather Radar map powered by Leaflet & RainViewer public precipitation radar.
 */
export function WeatherMapScreen() {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const { colors, isDark } = useTheme();
  const { weather, selectCity, loadCurrentLocationWeather } = useWeatherData();

  const webViewRef = useRef<WebViewInstance | null>(null);
  const [searchModalVisible, setSearchModalVisible] = useState(false);
  const [radarFeed, setRadarFeed] = useState<RadarFeedResult | null>(null);
  const [isLoadingRadar, setIsLoadingRadar] = useState(true);
  const [selectedFrameIndex, setSelectedFrameIndex] = useState<number>(0);
  const [showRadarLayer, setShowRadarLayer] = useState(true);
  const [mapLoadError, setMapLoadError] = useState(false);

  const activeLat = weather?.location.latitude ?? DEFAULT_COORDS.latitude;
  const activeLon = weather?.location.longitude ?? DEFAULT_COORDS.longitude;
  const activeName = weather?.location.name ?? DEFAULT_COORDS.name;

  // Snapshot initial coordinates once so subsequent city pans happen via injectJavaScript without page reload
  const [initialCenter] = useState(() => ({
    lat: activeLat,
    lon: activeLon,
    name: activeName,
  }));

  const loadRadar = useCallback(async (signal?: AbortSignal) => {
    setIsLoadingRadar(true);
    const result = await fetchLiveRadarFrames({ signal });
    if (signal?.aborted) return;
    setRadarFeed(result);
    if (result.available) {
      setSelectedFrameIndex(result.frames.length - 1);
    }
    setIsLoadingRadar(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadRadar(controller.signal);
    }, 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadRadar]);

  const activeRadarTemplate = useMemo(() => {
    if (!radarFeed?.available) return null;
    const clampedIdx = Math.min(Math.max(selectedFrameIndex, 0), radarFeed.frames.length - 1);
    return radarFeed.frames[clampedIdx]?.tileUrlTemplate ?? radarFeed.latestFrame.tileUrlTemplate;
  }, [radarFeed, selectedFrameIndex]);

  const activeFrameTime = useMemo(() => {
    if (!radarFeed?.available) return null;
    const clampedIdx = Math.min(Math.max(selectedFrameIndex, 0), radarFeed.frames.length - 1);
    const frame = radarFeed.frames[clampedIdx];
    if (!frame) return null;
    return formatLocalizedTime(new Date(frame.time * 1000).toISOString(), language, true);
  }, [language, radarFeed, selectedFrameIndex]);

  // Keep map camera synchronized when user selects another city or uses current location
  useEffect(() => {
    const safeLabel = activeName.replace(/['"\\<>]/g, '');
    webViewRef.current?.injectJavaScript(
      `if (window.setMausamCenter) { window.setMausamCenter(${activeLat}, ${activeLon}, 7, '${safeLabel}'); } true;`,
    );
  }, [activeLat, activeLon, activeName]);

  // Sync RainViewer tile layer URL when frame or toggle changes
  useEffect(() => {
    const targetUrl = showRadarLayer && activeRadarTemplate ? activeRadarTemplate : '';
    webViewRef.current?.injectJavaScript(
      `if (window.setMausamRadar) { window.setMausamRadar('${targetUrl}'); } true;`,
    );
  }, [activeRadarTemplate, showRadarLayer]);

  const initialHtml = useMemo(
    () =>
      buildLeafletRadarHtml(
        initialCenter.lat,
        initialCenter.lon,
        7,
        isDark,
        null,
        false,
        initialCenter.name,
      ),
    [initialCenter.lat, initialCenter.lon, initialCenter.name, isDark],
  );

  const handleZoom = (delta: number) => {
    webViewRef.current?.injectJavaScript(
      `if (window.mausamZoom) { window.mausamZoom(${delta}); } true;`,
    );
  };

  const handleRecenter = () => {
    const safeLabel = activeName.replace(/['"\\<>]/g, '');
    webViewRef.current?.injectJavaScript(
      `if (window.setMausamCenter) { window.setMausamCenter(${activeLat}, ${activeLon}, 7, '${safeLabel}'); } true;`,
    );
  };

  return (
    <ScreenContainer edges={['top', 'left', 'right']} style={styles.root}>
      <View
        style={[styles.ambientGlow, { backgroundColor: colors.glowBlue }]}
        pointerEvents="none"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.contentInner}>
          <ScreenHeader
            title={t('weatherMap.title')}
            subtitle={t('weatherMap.subtitle')}
            icon="map-outline"
          />

          {/* Top search & location controls */}
          <View style={styles.controlsBar}>
            <Pressable
              onPress={() => setSearchModalVisible(true)}
              style={({ pressed }) => [
                styles.controlBtn,
                {
                  backgroundColor: colors.backgroundSecondary,
                  borderColor: colors.borderAccent,
                },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('weatherMap.searchCity')}
            >
              <Ionicons name="search" size={16} color={colors.accentGold} />
              <Text style={[styles.controlBtnText, { color: colors.textPrimary }]} numberOfLines={1}>
                {activeName}
              </Text>
              <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
            </Pressable>

            <Pressable
              onPress={() => void loadCurrentLocationWeather()}
              style={({ pressed }) => [
                styles.iconActionBtn,
                {
                  backgroundColor: colors.backgroundSecondary,
                  borderColor: colors.borderSubtle,
                },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('weatherMap.currentLocationBtn')}
            >
              <Ionicons name="locate" size={17} color={colors.accentGold} />
            </Pressable>

            <Pressable
              onPress={() => setShowRadarLayer((prev) => !prev)}
              style={({ pressed }) => [
                styles.toggleRadarBtn,
                {
                  backgroundColor: showRadarLayer ? colors.tintPrimary : colors.backgroundSecondary,
                  borderColor: showRadarLayer ? colors.borderAccent : colors.borderSubtle,
                },
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={t('weatherMap.toggleRadar')}
            >
              <Ionicons
                name="rainy-outline"
                size={15}
                color={showRadarLayer ? colors.accentGold : colors.textSecondary}
              />
              <Text
                style={[
                  styles.toggleRadarText,
                  { color: showRadarLayer ? colors.accentGold : colors.textSecondary },
                ]}
              >
                {t('weatherMap.toggleRadar')}
              </Text>
            </Pressable>
          </View>

          {/* Interactive Map Canvas */}
          <GlassCard accent="blue" padding={0} style={styles.mapCard}>
            <View style={styles.mapViewport}>
              {mapLoadError ? (
                <View style={styles.mapFallback}>
                  <Ionicons name="cloud-offline-outline" size={32} color={colors.accentGold} />
                  <Text style={[styles.fallbackTitle, { color: colors.textPrimary }]}>
                    {t('weatherMap.mapOfflineTitle')}
                  </Text>
                  <Text style={[styles.fallbackBody, { color: colors.textSecondary }]}>
                    {t('weatherMap.mapOfflineBody')}
                  </Text>
                  <Pressable
                    onPress={() => {
                      setMapLoadError(false);
                      void loadRadar();
                    }}
                    style={[
                      styles.retryPill,
                      { backgroundColor: colors.tintPrimary, borderColor: colors.borderAccent },
                    ]}
                  >
                    <Text style={[styles.retryText, { color: colors.accentGold }]}>
                      {t('weatherMap.retryRadar')}
                    </Text>
                  </Pressable>
                </View>
              ) : (
                <RadarWebView
                  ref={webViewRef}
                  source={{ html: initialHtml }}
                  style={styles.webview}
                  originWhitelist={['*']}
                  javaScriptEnabled
                  domStorageEnabled
                  scrollEnabled={false}
                  nestedScrollEnabled
                  onLoadEnd={() => {
                    const safeLabel = activeName.replace(/['"\\<>]/g, '');
                    webViewRef.current?.injectJavaScript(
                      `if (window.setMausamCenter) { window.setMausamCenter(${activeLat}, ${activeLon}, 7, '${safeLabel}'); } true;`,
                    );
                    if (showRadarLayer && activeRadarTemplate) {
                      webViewRef.current?.injectJavaScript(
                        `if (window.setMausamRadar) { window.setMausamRadar('${activeRadarTemplate}'); } true;`,
                      );
                    }
                  }}
                  onError={() => setMapLoadError(true)}
                  onHttpError={() => setMapLoadError(true)}
                />
              )}

              {/* Floating zoom & recenter controls */}
              <View style={styles.mapControlsOverlay}>
                <Pressable
                  onPress={() => handleZoom(1)}
                  style={[
                    styles.mapFloatBtn,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderGlass,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('weatherMap.zoomInA11y')}
                >
                  <Ionicons name="add" size={18} color={colors.textPrimary} />
                </Pressable>
                <Pressable
                  onPress={() => handleZoom(-1)}
                  style={[
                    styles.mapFloatBtn,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderGlass,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('weatherMap.zoomOutA11y')}
                >
                  <Ionicons name="remove" size={18} color={colors.textPrimary} />
                </Pressable>
                <Pressable
                  onPress={handleRecenter}
                  style={[
                    styles.mapFloatBtn,
                    {
                      backgroundColor: colors.backgroundSecondary,
                      borderColor: colors.borderAccent,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={t('weatherMap.recenterA11y')}
                >
                  <Ionicons name="compass-outline" size={18} color={colors.accentGold} />
                </Pressable>
              </View>
            </View>

            {/* Bottom info strip inside map card */}
            <View
              style={[
                styles.mapStatusStrip,
                { borderTopColor: colors.borderSubtle, backgroundColor: colors.backgroundSecondary },
              ]}
            >
              <View style={styles.mapStatusLeft}>
                <Text style={[styles.cityMetricTitle, { color: colors.textPrimary }]}>
                  {activeName}
                  {weather
                    ? ` · ${formatLocalizedNumber(weather.currentTemperature, language)}°C`
                    : ''}
                </Text>
                <Text style={[styles.coordSubtitle, { color: colors.textMuted }]}>
                  {t('weatherMap.coordinatesLabel', {
                    lat: activeLat.toFixed(2),
                    lon: activeLon.toFixed(2),
                  })}
                </Text>
              </View>
              {weather ? (
                <View style={styles.liveMetricsRight}>
                  <Text style={[styles.metricBadgeText, { color: colors.accentSilver }]}>
                    {formatLocalizedNumber(weather.windSpeed, language)} km/h
                  </Text>
                  <Text style={[styles.metricBadgeText, { color: colors.accentGold }]}>
                    {weather.precipitationMm > 0
                      ? `${formatLocalizedNumber(weather.precipitationMm, language)} mm`
                      : `${formatLocalizedNumber(weather.humidity, language)}%`}
                  </Text>
                </View>
              ) : null}
            </View>
          </GlassCard>

          {/* Radar Status / Timeline Scrubber */}
          {isLoadingRadar ? (
            <GlassCard style={styles.radarMetaCard}>
              <View style={styles.inlineStatusRow}>
                <ActivityIndicator size="small" color={colors.accentGold} />
                <Text style={[styles.statusText, { color: colors.textSecondary }]}>
                  {t('weatherMap.radarLoading')}
                </Text>
              </View>
            </GlassCard>
          ) : radarFeed && !radarFeed.available ? (
            <GlassCard accent="purple" style={styles.radarMetaCard}>
              <View style={styles.unavailableHeader}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.accentGold} />
                <Text style={[styles.unavailableTitle, { color: colors.textPrimary }]}>
                  {t('weatherMap.radarUnavailableTitle')}
                </Text>
              </View>
              <Text style={[styles.unavailableBody, { color: colors.textSecondary }]}>
                {t('weatherMap.radarUnavailableBody')}
              </Text>
              <Pressable
                onPress={() => void loadRadar()}
                style={({ pressed }) => [
                  styles.retryPill,
                  { backgroundColor: colors.tintPrimary, borderColor: colors.borderAccent },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.retryText, { color: colors.accentGold }]}>
                  {t('weatherMap.retryRadar')}
                </Text>
              </Pressable>
            </GlassCard>
          ) : radarFeed?.available ? (
            <GlassCard style={styles.radarMetaCard}>
              <View style={styles.timelineHeader}>
                <Text style={[styles.sectionLabel, { color: colors.textPrimary }]}>
                  {t('weatherMap.radarActiveLabel')}
                </Text>
                {activeFrameTime ? (
                  <Text style={[styles.frameTimeText, { color: colors.accentGold }]}>
                    {t('weatherMap.frameTime', { time: activeFrameTime })}
                  </Text>
                ) : null}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.framesRow}
              >
                {radarFeed.frames.map((frame, index) => {
                  const selected = index === selectedFrameIndex;
                  const timeStr = formatLocalizedTime(
                    new Date(frame.time * 1000).toISOString(),
                    language,
                    true,
                  );
                  return (
                    <Pressable
                      key={frame.time}
                      onPress={() => setSelectedFrameIndex(index)}
                      style={({ pressed }) => [
                        styles.frameChip,
                        {
                          backgroundColor: selected
                            ? colors.tintPrimary
                            : colors.backgroundPrimary,
                          borderColor: selected ? colors.borderAccent : colors.borderSubtle,
                        },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[
                          styles.frameChipText,
                          { color: selected ? colors.accentGold : colors.textSecondary },
                        ]}
                      >
                        {timeStr}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </GlassCard>
          ) : null}

          {/* Legend Card */}
          <GlassCard style={styles.radarMetaCard}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              {t('weatherMap.legendTitle')}
            </Text>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#66B2FF' }]} />
                <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                  {t('weatherMap.legendLight')}
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#3B72D6' }]} />
                <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                  {t('weatherMap.legendModerate')}
                </Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#D4AF70' }]} />
                <Text style={[styles.legendText, { color: colors.textSecondary }]}>
                  {t('weatherMap.legendHeavy')}
                </Text>
              </View>
            </View>
          </GlassCard>
        </View>
      </ScrollView>

      <CitySearchModal
        visible={searchModalVisible}
        onClose={() => setSearchModalVisible(false)}
        onSelectCity={(city) => void selectCity(city)}
        onUseCurrentLocation={() => void loadCurrentLocationWeather()}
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
    right: -80,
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
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  controlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: RADII.full,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm + 2,
    gap: SPACING.xs,
  },
  controlBtnText: {
    flex: 1,
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  iconActionBtn: {
    width: 42,
    height: 42,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleRadarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: RADII.full,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm + 2,
    gap: 5,
  },
  toggleRadarText: {
    fontSize: 12,
    fontWeight: '600',
  },
  mapCard: {
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  mapViewport: {
    height: 330,
    width: '100%',
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  mapFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: SPACING.xs,
  },
  fallbackTitle: {
    ...TYPOGRAPHY.label,
    textAlign: 'center',
  },
  fallbackBody: {
    ...TYPOGRAPHY.caption,
    textAlign: 'center',
    lineHeight: 19,
  },
  mapControlsOverlay: {
    position: 'absolute',
    right: SPACING.sm,
    bottom: SPACING.sm,
    gap: SPACING.xs,
  },
  mapFloatBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapStatusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
  },
  mapStatusLeft: {
    flex: 1,
  },
  cityMetricTitle: {
    ...TYPOGRAPHY.label,
  },
  coordSubtitle: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
  },
  liveMetricsRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  metricBadgeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  radarMetaCard: {
    marginBottom: SPACING.md,
  },
  inlineStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusText: {
    ...TYPOGRAPHY.caption,
  },
  unavailableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  unavailableTitle: {
    ...TYPOGRAPHY.label,
  },
  unavailableBody: {
    ...TYPOGRAPHY.caption,
    lineHeight: 19,
    marginBottom: SPACING.sm,
  },
  retryPill: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  retryText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  sectionLabel: {
    ...TYPOGRAPHY.label,
  },
  frameTimeText: {
    ...TYPOGRAPHY.caption,
    fontWeight: '600',
  },
  framesRow: {
    gap: SPACING.xs,
  },
  frameChip: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 6,
  },
  frameChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: RADII.full,
  },
  legendText: {
    ...TYPOGRAPHY.caption,
  },
  pressed: {
    opacity: 0.78,
  },
});
