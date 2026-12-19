# MAUSAM — Personalized Weather Experience

MAUSAM is a cross-platform React Native & Expo weather application featuring real-time Open-Meteo forecasts, persona-tailored guidance, multilingual support across six Indian and international languages, smart notifications, saved locations, and optional Firebase cloud synchronization.

---

## 1. Project Overview

- **App Name:** MAUSAM
- **Description:** Personalized Weather Experience
- **Version:** `1.0.0` (Android `versionCode: 1`, Package: `com.mausam.weather`)
- **Theme:** Deep Navy (`#080D1B`), Secondary Navy (`#101A2D`), Electric Blue (`#4D9FFF`), Purple (`#9366FF`)

### Core Features
- **Live Weather & Forecasts (Open-Meteo):** Current conditions, 24-hour hourly forecast, 7-day daily forecast, UV index, Open-Meteo US AQI & PM2.5, sunrise/sunset, humidity, wind speed & compass direction, rain probability, and cloud cover — with explicit `Unavailable` states when any source omits data.
- **Persona Personalization:** Supports **Daily Commuter**, **Student**, **Farmer**, **Traveller**, and **Fitness Enthusiast**, clearly distinguishing live **Weather-Driven** guidance from **General Advice**.
- **Dashboard Customization:** Reorder or toggle visibility of homepage sections (`Greeting`, `Saved Locations`, `Smart Recommendations`, `24-Hour Forecast`, `7-Day Forecast`, `Weather Highlights`, `Weather Alerts`).
- **Multilingual Support (`i18next`):** Instant switching and `AsyncStorage` persistence across **English (`en`)**, **Tamil (`ta`)**, **Hindi (`hi`)**, **Telugu (`te`)**, **Malayalam (`ml`)**, and **Kannada (`kn`)** with locale-aware numbers, dates, and times while keeping units (`°C`, `km/h`, `mm`) consistent.
- **Multiple Saved Locations:** Add, search, view live weather snapshots, switch, and remove cities (persisted locally for guests and synced to Firestore for authenticated users).
- **Weather Assistant:** Multilingual chat screen grounded strictly in live Open-Meteo weather data (with optional external AI provider configuration).
- **Smart Notifications (`expo-notifications`):** Permission-gated, deduplicated rain and extreme-forecast reminders, clearly distinguishing Open-Meteo forecasts from official government warnings.
- **Firebase Auth & Firestore Sync:** Email/password registration, login, logout, password reset, guest mode, and strict owner-only Firestore security rules (`firestore.rules`).

---

## 2. Technology Stack

- **Framework:** React Native `0.88.2`, Expo SDK `58` (`~58.1.3`), TypeScript `~6.0.3`
- **Navigation:** `@react-navigation/native`, `@react-navigation/bottom-tabs`, `@react-navigation/native-stack`, `react-native-screens`, `react-native-safe-area-context`
- **UI & Graphics:** `@expo/vector-icons`, `expo-linear-gradient`, `expo-blur`, `expo-splash-screen`, `expo-status-bar`
- **APIs & Device:** Open-Meteo Forecast, Air Quality, & Geocoding APIs (keyless), `expo-location`, `expo-notifications`
- **Internationalization:** `i18next`, `react-i18next`
- **Backend & Persistence:** `firebase` (`Auth` + `Cloud Firestore`), `@react-native-async-storage/async-storage`

---

## 3. Installation Instructions

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional for guest mode, required for Firebase/external AI)
cp .env.example .env

# 3. Run typecheck, lint, and Expo diagnostics
npm run typecheck
npm run lint
npx expo-doctor

# 4. Start the Expo development server
npx expo start
```

---

## 4. Environment Configuration Guide

Copy `.env.example` to `.env` (never commit `.env` or service account private keys):

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

# Optional external AI provider for Weather Assistant
EXPO_PUBLIC_AI_ENDPOINT=
EXPO_PUBLIC_AI_API_KEY=
```

### Firebase Setup Steps
1. Create a Firebase project in the Firebase Console and register a Web App to retrieve the public `EXPO_PUBLIC_FIREBASE_*` keys above.
2. Enable **Authentication → Email/Password**.
3. Create **Cloud Firestore** in production mode and deploy `firestore.rules`:
   ```bash
   firebase deploy --only firestore:rules
   ```

---

## 5. Android Build Commands (EAS)

Build profiles are configured in `eas.json`:
- `development`: Development client APK (`developmentClient: true`)
- `preview`: Internal installable Android APK (`"buildType": "apk"`)
- `production`: Play Store Android App Bundle (`"buildType": "app-bundle"`)

```bash
# 1. Sign in to your Expo account (or set EXPO_TOKEN)
npx eas-cli@latest login

# 2. Link project to EAS (first time only)
npx eas-cli@latest init

# 3. Build an installable Android APK (testing / direct install)
npx eas-cli@latest build --platform android --profile preview

# 4. Build a production Android App Bundle (AAB) for Google Play
npx eas-cli@latest build --platform android --profile production
```

---

## 6. Testing Summary

- **TypeScript (`npx tsc --noEmit`):** 0 errors.
- **ESLint (`npx expo lint .`):** 0 errors, 0 warnings.
- **Expo Doctor (`npx expo-doctor`):** 20/20 checks passed.
- **Expo Config (`npx expo config --type public`):** Validated without errors.
- **Automated Service & Logic Tests:** 29/29 tests passing across Open-Meteo Forecast/AQI/Geocoding, coordinate & payload guards, network/timeout/retry recovery, location permission handling, 5 personas, dashboard customization, 6-language JSON key parity & Tamil Unicode checks, Auth validation/isolation/rules, Weather Assistant, and notification deduplication.

---

## 7. Known Limitations

- **EAS Build Authentication:** Generating cloud `.apk` or `.aab` binaries requires signing in to an Expo account (`eas login` or `EXPO_TOKEN`) and running `eas init`.
- **Firebase & External AI `.env`:** Live Firebase Auth/Firestore sync and optional external AI chat require populating `.env`; without them, guest weather mode and the grounded Open-Meteo Weather Assistant operate locally.
- **Live Device Verification:** Physical Android APK installation, splash screen visual check, OS notification banners, and on-device Indic font rendering require an Android device or emulator (`adb`).
