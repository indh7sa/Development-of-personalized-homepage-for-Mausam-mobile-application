<<<<<<< HEAD
<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1B2F66,50:4D9FFF,100:9366FF&height=220&section=header&text=MAUSAM&fontSize=68&fontColor=ffffff&animation=fadeIn&desc=Your%20Weather.%20Your%20Lifestyle.%20Your%20Experience.&descSize=18&fontAlignY=36&descAlignY=58" alt="MAUSAM banner" width="100%" />

<img src="./assets/icon.png" alt="MAUSAM app icon" width="130" />

[![Typing SVG](https://readme-typing-svg.demolab.com?font=JetBrains+Mono&size=19&duration=3000&pause=1000&color=4D9FFF&center=true&vCenter=true&width=650&lines=A+weather+homepage+that+knows+your+day;5+lifestyles.+6+languages.+Live+forecasts.;Making+Weather+Personal)](https://git.io/typing-svg)

**Development of Personalized Homepage for Mausam Mobile Application**

*Live Weather · Lifestyle Guidance · Six Languages*

![React Native](https://img.shields.io/badge/React_Native_0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo_SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-DD2C00?style=for-the-badge&logo=firebase&logoColor=white)

![Version](https://img.shields.io/badge/Version-1.0.0-4D9FFF)
![Personas](https://img.shields.io/badge/Personas-5-9366FF)
![Languages](https://img.shields.io/badge/Languages-6-4D9FFF)
![Weather](https://img.shields.io/badge/Weather-Open--Meteo-f59e0b)
![Weather API key](https://img.shields.io/badge/Weather_API_key-Not_needed-10b981)

[Status](#-project-status) · [Overview](#-overview) · [Features](#-features) · [Personas](#-personas) · [Architecture](#-system-architecture) · [Quick start](#-quick-start) · [Roadmap](#-roadmap)

</div>
                                   Link:https://mausam-weather-kr5ewwtr4-indhusanjay09-4767.vercel.app/

---

## 📊 Project Status

**Last updated:** 23 Dec 2026 · **Version:** 1.0.0 · **Android package:** `com.mausam.weather`

| Module | Status | What exists now |
|---|---|---|
| Personalized homepage | ✅ Done | Greeting, saved cities, recommendations, forecasts, highlights and alerts |
| Live weather | ✅ Done | Current conditions, 24-hour and 7-day forecast, UV, AQI and PM2.5 |
| Personas | ✅ Done | Five lifestyles, each with its own advice |
| Homepage customization | ✅ Done | Reorder, hide or reset seven homepage sections |
| Languages | ✅ Done | Six languages, switched instantly and remembered |
| Weather Assistant | ✅ Done (rule-based) | Matches keywords in a question and answers from the live forecast |
| Accounts and cloud sync | 🟡 In progress | Login, registration, reset and Firestore sync are written; needs a Firebase project and [a config fix](#-current-limitations) |
| Notifications | 🟡 In progress | Rain and extreme-weather reminders work; the daily summary is only a setting |
| Weather map | 🟡 In progress | Screen design only, no live map layers |
| External AI provider | ⚪ Planned | — |

✅ Done · 🟡 In progress · ⚪ Planned

---

## 🎯 Overview

Most weather apps show everyone the same screen. **MAUSAM** builds the homepage around the person using it: a farmer sees wind and fieldwork advice, a student sees whether to pack an umbrella, and a runner sees the most comfortable hour to go out.

| Objective | How the app does it |
|---|---|
| **01 · Personal** | Advice and greeting change with the selected persona |
| **02 · Useful** | Turns forecast numbers into decisions: what to wear, when to go out, whether to travel |
| **03 · Accessible** | Works in six languages, and as a guest without an account |
| **04 · Honest** | Shows `Unavailable` when a UV or AQI reading is missing, and labels general tips separately from weather-driven advice |

---

## ✨ Features

| | Feature | How it works |
|---|---|---|
| 🌤️ | **Live conditions** | Temperature, feels-like, humidity, wind, cloud cover, rain chance, sunrise and sunset |
| 📅 | **Forecasts** | Hour by hour for 24 hours, and day by day for 7 days |
| 👕 | **Smart recommendations** | Clothing, umbrella, outdoor suitability, best time outside, travel and a routine tip |
| 🧩 | **Customizable homepage** | Move sections up or down, or hide the ones you do not need |
| 📍 | **Saved locations** | Search cities worldwide and see live weather for each saved one |
| 💬 | **Weather Assistant** | Ask about rain, clothes, air quality, wind or the week ahead |
| 🔔 | **Smart notifications** | At most one rain and one extreme-weather reminder per place per day |
| 🔐 | **Guest or account** | Guest settings stay on the device; accounts are designed to sync through Firestore |

### Homepage sections

`Greeting` → `Saved Locations` → `Smart Recommendations` → `24-Hour Forecast` → `7-Day Forecast` → `Weather Highlights` → `Weather Alerts`

This is the default order. Every section can be moved or hidden.

---

## 👥 Personas

| | Persona | Advice focuses on |
|---|---|---|
| 💼 | **Daily Commuter** | Transit comfort, rain preparation and road visibility |
| 🎓 | **Student** | Campus walks, bag protection and outdoor breaks |
| 🌾 | **Farmer** | Fieldwork windows, wind speed and rainfall outlook |
| ✈️ | **Traveller** | Sightseeing windows, packing and route readiness |
| 🏃 | **Fitness Enthusiast** | Best workout hours, humidity and air comfort |

**How "best time outside" is chosen:** each of the next 18 hours gets a score. Rain, storms, fog and distance from the persona's ideal temperature lower it. The ideal is 19 °C for fitness, 22 °C for farmers and 24 °C for everyone else.

---

## 🌐 Languages

| English | தமிழ் | हिन्दी | తెలుగు | മലയാളം | ಕನ್ನಡ |
|:---:|:---:|:---:|:---:|:---:|:---:|
| `en` | `ta` | `hi` | `te` | `ml` | `kn` |

Numbers, dates and times follow the selected language. Units stay the same everywhere: °C, km/h and mm.

---

## 🧩 System Architecture

```mermaid
flowchart LR
    U[User] --> S[Screens<br/>Home, Map, Alerts,<br/>Profile, Assistant]
    S --> C[React contexts<br/>Weather, Persona,<br/>Language, Auth]
    C --> SV[Services]
    GPS[Device location] --> SV
    SV --> OM[Open-Meteo<br/>Forecast, Air quality,<br/>City search]
    C --> P[Personalization<br/>engine]
    P --> S
    C --> AS[(AsyncStorage<br/>On-device settings)]
    SV --> FB[(Firebase<br/>Auth and Firestore)]
    SV --> N[Local<br/>notifications]
    classDef ui fill:#4D9FFF,stroke:#9cc9ff,color:#fff;
    classDef logic fill:#6d3fe0,stroke:#c4b0ff,color:#fff;
    classDef store fill:#101A2D,stroke:#4D9FFF,color:#fff;
    class U,S,GPS,N ui;
    class C,SV,P logic;
    class OM,AS,FB store;
```

### From forecast to advice

```mermaid
sequenceDiagram
    actor User
    participant App as MAUSAM
    participant API as Open-Meteo
    User->>App: Open the app
    App->>User: Ask for location permission
    alt Location allowed
        App->>API: Request forecast and air quality
        API-->>App: Live weather data
        App->>App: Apply persona, language and layout
        App-->>User: Personalized homepage
    else Location denied
        App-->>User: Search for a city instead
    end
```

---

## 🛠 Technology Stack

| Area | Tools |
|---|---|
| **App** | React Native 0.88, React 19, Expo SDK 58, TypeScript 6 |
| **Navigation** | React Navigation: native stack and bottom tabs |
| **Interface** | Expo Linear Gradient, Expo Blur, Ionicons |
| **Weather data** | Open-Meteo forecast, air quality and geocoding APIs |
| **Device** | Expo Location, Expo Notifications |
| **Languages** | i18next, react-i18next |
| **Accounts and storage** | Firebase Authentication, Cloud Firestore, AsyncStorage |

**Theme:** ![Deep navy](https://img.shields.io/badge/Deep_navy-080D1B-080D1B) ![Secondary navy](https://img.shields.io/badge/Secondary_navy-101A2D-101A2D) ![Electric blue](https://img.shields.io/badge/Electric_blue-4D9FFF-4D9FFF) ![Purple](https://img.shields.io/badge/Purple-9366FF-9366FF)

---

## 🚀 Quick Start

You need Git, Node.js 24 LTS, and an Android phone or emulator. Live weather works without any API key.

**1. Clone the repository**

```bash
git clone https://github.com/indh7sa/Development-of-personalized-homepage-for-Mausam-mobile-application.git
cd Development-of-personalized-homepage-for-Mausam-mobile-application
```

**2. Install the packages**

```bash
npm install
```

**3. Start the app**

```bash
npx expo start
```

Scan the QR code with a version of Expo Go that supports SDK 58, or press `a` to open an Android emulator.

**4. Try it:** allow location or search for a city, choose a persona, then open the customize panel and rearrange your homepage.

### Check the code

```bash
npm run typecheck
npm run lint
```

<details>
<summary><b>🔑 Set up Firebase accounts (optional)</b></summary>

<br/>

1. Create a Firebase project and register a **Web App**.
2. Turn on **Authentication → Email/Password**.
3. Create a **Cloud Firestore** database.
4. Create a file named `.env` in the project folder:
=======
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
>>>>>>> aa2a14d (Complete MAUSAM Phases 1-10 and UI polish)

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
<<<<<<< HEAD
```

5. Publish the contents of `firestore.rules` in the Firebase Console under **Firestore → Rules**. They let each user read and change only their own profile.

> The repository has no `.gitignore` yet. Add one that lists `.env` and `node_modules/` before you commit.

</details>

<details>
<summary><b>📦 Build an Android APK</b></summary>

<br/>

You need a free Expo account.

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

| Profile | Output |
|---|---|
| `development` | Development client APK |
| `preview` | APK to install directly on a phone |
| `production` | App bundle (AAB) for Google Play |

</details>

---

## 📁 Repository Structure

```text
├── App.tsx                 # Connects language, persona, auth and weather providers
├── index.ts                # App entry point
├── app.json                # App name, icons, permissions and Expo plugins
├── eas.json                # Android build profiles
├── firestore.rules         # Owner-only database rules
├── assets/                 # App icon, splash and favicon
└── src/
    ├── screens/            # Home, Map, Alerts, Profile, Assistant, Language, login screens
    ├── components/         # Weather cards, forecasts, search and customize panels
    ├── navigation/         # Stack navigator and custom bottom tab bar
    ├── context/            # Shared weather, persona, language and auth state
    ├── services/           # Open-Meteo, location, Firebase, notifications, assistant
    ├── hooks/              # Weather and saved-location hooks
    ├── i18n/locales/       # en, ta, hi, te, ml, kn translations
    ├── utils/              # Personalization engine, weather codes, formatting
    ├── constants/          # Theme colors, spacing and typography
    └── types/              # Shared TypeScript types
=======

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
>>>>>>> aa2a14d (Complete MAUSAM Phases 1-10 and UI polish)
```

---

<<<<<<< HEAD
## 🗺 Roadmap

- [x] Live weather, air quality and city search
- [x] Five personas with weather-driven recommendations
- [x] Customizable homepage and saved locations
- [x] Six languages with local number and date formats
- [x] Rule-based Weather Assistant
- [ ] Load the Firebase settings correctly in release builds
- [ ] Add `.gitignore` and `.env.example`
- [ ] Send the daily weather summary notification
- [ ] Add live radar, temperature, wind and cloud layers to the map
- [ ] Connect an external AI provider to the assistant
- [ ] Add automated tests to the repository
- [ ] Add a travel planner and a family weather tracker

---

## 🚧 Current Limitations

- **Firebase in release builds:** `firebaseConfig.ts` reads its settings through a variable, so Expo leaves the `.env` values out of the exported app. Each one must be written directly as `process.env.EXPO_PUBLIC_…` for login to work there.
- **Assistant:** it recognizes set keywords and is not an AI model. The `EXPO_PUBLIC_AI_*` settings are detected but not used yet.
- **Notifications:** forecasts are checked while the app loads weather, not in the background.
- **Alerts:** these come from forecast data and are not official government warnings.
- **Internet:** a connection is needed, because forecasts are not saved for offline use.

---

## 🙏 Credits

Weather, air quality and city search data by [Open-Meteo](https://open-meteo.com/).

## 👩‍💻 Developer

**Indhuvarsha B**

[![GitHub](https://img.shields.io/badge/GitHub-indh7sa-181717?style=for-the-badge&logo=github)](https://github.com/indh7sa)

<div align="center">

**MAUSAM · MAKING WEATHER PERSONAL**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:9366FF,50:4D9FFF,100:1B2F66&height=100&section=footer" width="100%" alt="MAUSAM footer" />

</div>
=======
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
>>>>>>> aa2a14d (Complete MAUSAM Phases 1-10 and UI polish)
