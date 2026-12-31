<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:14161C,50:785E2F,100:D4AF70&height=220&section=header&text=MAUSAM&fontSize=68&fontColor=ffffff&animation=fadeIn&desc=Your%20Weather.%20Your%20Lifestyle.%20Your%20Experience.&descSize=18&fontAlignY=36&descAlignY=58" alt="MAUSAM banner" width="100%" />

<img src="./assets/icon.png" alt="MAUSAM app icon" width="130" />

[![Typing SVG](https://readme-typing-svg.demolab.com?font=JetBrains+Mono&size=19&duration=3000&pause=1000&color=D4AF70&center=true&vCenter=true&width=650&lines=A+weather+homepage+that+knows+your+day;Live+radar.+Travel+plans.+Golden+hour.;5+lifestyles.+6+languages.+One+homepage.;Making+Weather+Personal)](https://git.io/typing-svg)

**Development of Personalized Homepage for Mausam Mobile Application**

*Live Weather · Lifestyle Guidance · Six Languages*

[![Live demo](https://img.shields.io/badge/Live_Demo-Open_MAUSAM-D4AF70?style=for-the-badge&logo=vercel&logoColor=white)](https://mausam-weather-kr5ewwtr4-indhusanjay09-4767.vercel.app/)

![React Native](https://img.shields.io/badge/React_Native_0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo_SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-DD2C00?style=for-the-badge&logo=firebase&logoColor=white)

![Version](https://img.shields.io/badge/Version-1.0.0-D4AF70)
![Platforms](https://img.shields.io/badge/Platforms-Android_%7C_Web-A88B52)
![Personas](https://img.shields.io/badge/Personas-5-D4AF70)
![Languages](https://img.shields.io/badge/Languages-6-A88B52)
![Weather API key](https://img.shields.io/badge/Weather_API_key-Not_needed-4A6B56)

[Status](#-project-status) · [Overview](#-overview) · [Features](#-features) · [Explore](#-explore-tools) · [Personas](#-personas) · [Architecture](#-system-architecture) · [Quick start](#-quick-start) · [Milestones](#-milestones)

</div>

---

## 📊 Project Status

**Last updated:** 31 Dec 2026 · **Version:** 1.0.0 · **Android package:** `com.mausam.weather`

| Module | Status | What exists now |
|---|---|---|
| Personalized homepage | ✅&nbsp;Completed | Nine sections that can be reordered, hidden or reset |
| Live weather | ✅&nbsp;Completed | Current conditions, 24-hour and 7-day forecast, UV, AQI and PM2.5 |
| Personas and interests | ✅&nbsp;Completed | Five lifestyles and six interests that shape the advice |
| Languages and themes | ✅&nbsp;Completed | Six languages; dark, light and system appearance |
| Travel Planner | ✅&nbsp;Completed | Trip readiness, best time outside and a packing list |
| Weather Calendar | ✅&nbsp;Completed | 14-day forecast on a month view |
| Golden Hour | ✅&nbsp;Completed | Estimated golden and blue hour times for photography |
| Weather Journal | ✅&nbsp;Completed | Personal weather notes, saved on the device |
| Family Dashboard | ✅&nbsp;Completed | Weather for up to 15 family places, added with consent |
| Notifications | ✅&nbsp;Completed | Rain, extreme-weather and daily summary, for the current place and saved cities |
| Weather Assistant | ✅&nbsp;Completed | Answers typed questions with built-in keyword rules and reads them aloud |
| Weather map | ✅&nbsp;Completed | Live rain radar in the Android app |
| Accounts and cloud sync | ✅&nbsp;Completed | Registration, login and Firestore sync code; needs [Firebase settings](#-good-to-know) to run |

Possible next steps are listed under [Future Enhancements](#-future-enhancements).

---

## 🎯 Overview

Most weather apps show everyone the same screen. **MAUSAM** builds the homepage around the person using it: a farmer sees wind and fieldwork advice, a student sees whether to pack an umbrella, and a runner sees the most comfortable hour to go out.

| Objective | How the app does it |
|---|---|
| **01 · Personal** | Advice and greeting change with the selected persona |
| **02 · Useful** | Turns forecast numbers into decisions: what to wear, what to pack, when to go out |
| **03 · Accessible** | Works in six languages, and as a guest without an account |
| **04 · Honest** | Shows `Unavailable` when a UV or AQI reading is missing, and labels general tips separately from weather-driven advice |

---

## ✨ Features

| | Feature | How it works |
|---|---|---|
| 🌤️ | **Live conditions** | Temperature, feels-like, humidity, wind, cloud cover, rain chance, sunrise and sunset |
| 📅 | **Forecasts** | Hour by hour for 24 hours, and day by day for 7 days |
| 🌧️ | **Rain timeline** | Hourly rain chance and expected rainfall in mm |
| 👕 | **Smart recommendations** | Clothing, umbrella, sunglasses, hydration, best time outside, travel and a routine tip |
| 🫁 | **Health insights** | Air quality, UV and comfort advice, plus a tip for your first chosen interest |
| 📍 | **Saved locations** | Search cities worldwide and see live weather for each saved one |
| 💬 | **Weather Assistant** | Ask about rain, clothes, air or another city, and listen to the answer |
| 🔔 | **Smart notifications** | One reminder of each type per place per day; saved cities are checked too, up to five |
| 🎨 | **Royal Black theme** | Obsidian and champagne gold, with a light mode and animated weather backgrounds |

### Homepage sections

`Greeting` → `Saved Locations` → `Smart Recommendations` → `Health Insights` → `24-Hour Forecast` → `Rain Timeline` → `7-Day Forecast` → `Weather Highlights` → `Weather Alerts`

This is the default order. Every section can be moved or hidden.

---

## 🧭 Explore Tools

Open these from the homepage or the Profile tab. The map has its own tab.

| | Tool | What it answers |
|---|---|---|
| 🧳 | **Travel Planner** | Is it a good time to go, and what should I pack? Choose today, 3 days or 7 days. |
| 🗓️ | **Weather Calendar** | What will the weather be on a date in the next 14 days? |
| 📸 | **Golden Hour** | When is the best light for photos, and will clouds help? |
| 📓 | **Weather Journal** | What was the weather like, and how did my day go? |
| 👨‍👩‍👧 | **Family Dashboard** | How is the weather where my family lives, and is rain expected there? |
| 🛰️ | **Weather Map** | Where is it raining now? Step through recent radar frames. |

---

## 👥 Personas

| | Persona | Advice focuses on |
|---|---|---|
| 💼 | **Daily Commuter** | Transit comfort, rain preparation and road visibility |
| 🎓 | **Student** | Campus walks, bag protection and outdoor breaks |
| 🌾 | **Farmer** | Fieldwork windows, wind speed and rainfall outlook |
| ✈️ | **Traveller** | Sightseeing windows, packing and route readiness |
| 🏃 | **Fitness Enthusiast** | Best workout hours, humidity and air comfort |

**Interests:** outdoor sports, photography, gardening, air health, road trips and UV care.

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
    U[User] --> S[Screens<br/>Home, Map, Alerts,<br/>Profile, Explore tools]
    S --> C[React contexts<br/>Weather, Persona, Theme,<br/>Language, Auth]
    C --> P[Personalization<br/>engine]
    P --> S
    C --> AS[(AsyncStorage<br/>On-device data)]
    C --> SV[Services]
    GPS[Device location] --> SV
    SV --> OM[Open-Meteo<br/>Forecast, Air quality,<br/>City search]
    SV --> RV[RainViewer<br/>Rain radar]
    SV --> FB[(Firebase<br/>Auth and Firestore)]
    SV --> N[Local<br/>notifications]
    classDef ui fill:#785E2F,stroke:#D4AF70,color:#fff;
    classDef logic fill:#20232B,stroke:#D4AF70,color:#fff;
    classDef store fill:#3d434e,stroke:#C5CBD4,color:#fff;
    class U,S,GPS,N ui;
    class C,SV,P logic;
    class OM,RV,AS,FB store;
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
| **Web** | React Native Web, hosted on Vercel |
| **Navigation** | React Navigation: native stack and bottom tabs |
| **Interface** | Expo Linear Gradient, Expo Blur, Ionicons |
| **Weather data** | Open-Meteo forecast, air quality and geocoding APIs |
| **Map** | Leaflet in a WebView, CARTO base map, RainViewer radar |
| **Device** | Expo Location, Expo Notifications, Expo Speech |
| **Languages** | i18next, react-i18next |
| **Accounts and storage** | Firebase Authentication, Cloud Firestore, AsyncStorage |

**Theme:** ![Obsidian](https://img.shields.io/badge/Obsidian-08090D-08090D) ![Champagne gold](https://img.shields.io/badge/Champagne_gold-D4AF70-D4AF70) ![Antique gold](https://img.shields.io/badge/Antique_gold-A88B52-A88B52) ![Platinum silver](https://img.shields.io/badge/Platinum_silver-C5CBD4-C5CBD4)

---

## 🚀 Quick Start

**Just want to look?** Open the [live demo](https://mausam-weather-kr5ewwtr4-indhusanjay09-4767.vercel.app/) in a browser.

To run it yourself, you need Git and Node.js 24 LTS. Live weather works without any API key.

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

Scan the QR code with a version of Expo Go that supports SDK 58, press `a` for an Android emulator, or press `w` to open it in a browser.

**4. Try it:** allow location or search for a city, choose a persona, then rearrange your homepage and open an Explore tool.

### Check the code

```bash
npm run typecheck
npm run lint
```

<details>
<summary><b>🔑 Set up Firebase accounts and AI replies (optional)</b></summary>

<br/>

1. Create a Firebase project and register a **Web App**.
2. Turn on **Authentication → Email/Password**.
3. Create a **Cloud Firestore** database.
4. Copy the example settings file with `cp .env.example .env`, then fill in:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

# Optional: an OpenAI-compatible provider for the assistant
EXPO_PUBLIC_AI_ENDPOINT=
EXPO_PUBLIC_AI_API_KEY=
EXPO_PUBLIC_AI_MODEL=
```

5. Publish the contents of `firestore.rules` in the Firebase Console under **Firestore → Rules**. They let each user read and change only their own profile, journal and family places.

> `EXPO_PUBLIC_` values become part of the app, so anyone can read them. Do not put a private AI key there in an app you share.

</details>

<details>
<summary><b>🌍 Build the website</b></summary>

<br/>

```bash
npx expo export --platform web
```

This creates a `dist` folder that you can publish on Vercel or any static host.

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
├── App.tsx                 # Connects theme, language, persona, auth and weather providers
├── index.ts                # App entry point
├── app.json                # App name, icons, permissions and Expo plugins
├── eas.json                # Android build profiles
├── .env.example            # Settings to copy for Firebase and AI
├── firestore.rules         # Owner-only database rules
├── assets/                 # App icon, splash and favicon
└── src/
    ├── screens/            # Tabs, Explore tools, assistant, language and login screens
    ├── components/         # Weather cards, forecasts, search and customize panels
    ├── navigation/         # Stack navigator and custom bottom tab bar
    ├── context/            # Shared weather, persona, theme, language and auth state
    ├── services/           # Weather, radar, travel, family, journal, Firebase, assistant
    ├── hooks/              # Weather and saved-location hooks
    ├── i18n/locales/       # en, ta, hi, te, ml, kn translations
    ├── utils/              # Personalization engine, golden hour, formatting
    ├── constants/          # Theme colors, spacing and typography
    └── types/              # Shared TypeScript types
```

---

## 🏁 Milestones

- [x] Live weather, air quality and city search
- [x] Five personas, six interests and a customizable homepage
- [x] Six languages, with dark and light themes
- [x] Travel Planner, Weather Calendar, Golden Hour, Journal and Family Dashboard
- [x] Live rain radar in the Android app
- [x] Weather Assistant with spoken answers
- [x] Rain, extreme-weather and daily summary notifications
- [x] Account and cloud sync code
- [x] Website version

---

## 🔮 Future Enhancements

- Load the Firebase and AI settings in exported apps and websites
- Show the radar map on the website
- Add microphone input to the assistant
- Check for alerts while the app is closed
- Add automated tests to the repository

---

## 📌 Good to Know

- **Firebase and AI settings:** the code reads them through a variable, so Expo leaves the `.env` values out of exported apps and websites. Each one must be written directly as `process.env.EXPO_PUBLIC_…` before login, cloud sync and AI replies can work there. Without them, guest mode and the keyword-based assistant still run.
- **Map on the website:** it uses a WebView, which browsers do not support, so the map area shows a message instead.
- **Voice:** the assistant can read answers aloud. To speak a question, use your phone keyboard's microphone.
- **Notifications:** forecasts are checked while the app is open, not in the background.
- **Alerts:** these come from forecast data and are not official government warnings.
- **Golden hour:** times are estimated from sunrise, sunset and latitude.
- **Internet:** a connection is needed, because forecasts are not saved for offline use.

---

## 🙏 Credits

Weather, air quality and city search by [Open-Meteo](https://open-meteo.com/). Rain radar by [RainViewer](https://www.rainviewer.com/). Maps by [Leaflet](https://leafletjs.com/), [CARTO](https://carto.com/) and [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

## 👩‍💻 Contributors

| Name | GitHub |
|---|---|
| **Indhuvarsha B** | [![GitHub](https://img.shields.io/badge/GitHub-indh7sa-181717?style=for-the-badge&logo=github)](https://github.com/indh7sa) |
| **Gowshini T** | — |

<div align="center">

**MAUSAM · MAKING WEATHER PERSONAL**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:D4AF70,50:785E2F,100:14161C&height=100&section=footer" width="100%" alt="MAUSAM footer" />

</div>
