# 🎤 RapRegulate — Regulate Through Rhythm

> A mental health tool for teenagers using rap, rhythm, and self-expression to regulate emotions.

---

## 🚀 Quick Start (Run Locally)

### Prerequisites
- Node.js 18+ ([download](https://nodejs.org))
- npm or yarn

### Steps

```bash
# 1. Navigate to the project folder
cd rapregulate

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev

# 4. Open your browser
# Visit: http://localhost:3000
```

For mobile testing on your phone:
```bash
# Find your local IP address
ipconfig getifaddr en0  # macOS
ipconfig | findstr IPv4  # Windows

# Visit http://YOUR-IP:3000 on your phone (must be same WiFi)
```

---

## 📁 Project Structure

```
rapregulate/
├── app/
│   ├── globals.css          # Global styles + Tailwind directives
│   ├── layout.js            # Root layout (fonts, meta, PWA)
│   └── page.js              # Main app shell + routing
│
├── components/
│   ├── CheckIn.jsx          # Step 1: Mood selection + intensity slider
│   ├── BeatPlayer.jsx       # Step 2: Beat selection + synthesizer UI
│   ├── LyricStudio.jsx      # Step 3: Rap writing + AI assist
│   ├── RecordingStudio.jsx  # Step 4: Audio/video recording
│   ├── Reflection.jsx       # Step 5: Post-session mood check-in
│   ├── Dashboard.jsx        # Session history + progress charts
│   ├── FlowLibrary.jsx      # Saved recordings manager
│   └── StepProgress.jsx     # Top step indicator with back-nav
│
├── context/
│   └── AppContext.jsx       # Global state (useReducer)
│
├── hooks/
│   ├── useBeatEngine.js     # Web Audio API synthesizer + scheduler
│   └── useRecorder.js       # MediaRecorder API hook (audio + video)
│
├── lib/
│   ├── beatPatterns.js      # 6 beat patterns (BPM + step sequencer data)
│   └── rapLines.js          # Mood-matched rap line starters (AI Assist)
│
└── public/
    └── manifest.json        # PWA manifest
```

---

## 🎛️ Feature Overview

### 1. Emotional Check-In
Select from 6 moods (Angry, Stressed, Sad, Neutral, Focused, Calm) and set an intensity slider from 1–10. A personalized message responds to your selection.

### 2. Beat Selection (Rhythmic Cueing Engine)
Six synthesized beats built entirely with the **Web Audio API** — no audio files needed:
| Beat | BPM | Use Case |
|------|-----|----------|
| Calm | 65 | Wind down, sadness |
| Focus | 87 | Concentration, productivity |
| Energy Drop | 112 | Release anger, stress |
| Emotional | 72 | Process feelings |
| Trap Mode | 140 | High energy release |
| Lo-Fi Chill | 75 | Reflection, study |

A real-time step sequencer visualizer shows which beats are firing.

### 3. Lyric Studio
- Full-screen text editor with word/line/char counts
- **AI Assist**: pulls from a curated library of 70+ mood-matched rap line starters
- One-tap insert + remix in your own words
- Lyrics are preserved across the session

### 4. Recording Studio
- **Audio-only** or **Video** mode toggle
- Record, pause, resume, stop workflow
- Live timer + progress bar (5-min max)
- Preview before saving
- Save to session library or discard
- **My Flow Library**: rename, download, or delete recordings

### 5. Reflection System
- Post-session mood check-in (same 6 moods)
- Before vs. after comparison with dynamic shift label (e.g., "Major shift ✨", "Still processing 💜")
- Optional reflection note

### 6. Progress Dashboard
- Sessions completed, average intensity shift, % improved
- **Line chart**: mood intensity before vs. after (Recharts)
- **Bar chart**: regulation shift per session (green = calmer)
- Full session history log
- One-tap new session

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS (dark mode, custom tokens) |
| State | React Context + useReducer |
| Audio engine | Web Audio API (synthesized drums) |
| Recording | MediaRecorder API |
| Charts | Recharts |
| Icons | Emoji + Lucide React |
| Fonts | Space Grotesk + Inter (Google Fonts) |

---

## 📱 Scaling to React Native

### Recommended Path

**Option A: Expo + React Native** (Fastest)
```bash
npx create-expo-app RapRegulateMobile
```
- Replace `Tailwind` with `NativeWind` (Tailwind for RN) or `StyleSheet`
- Replace `Web Audio API` with [`expo-av`](https://docs.expo.dev/versions/latest/sdk/av/) or [`react-native-sound`](https://github.com/zmxv/react-native-sound)
- Replace `MediaRecorder` with [`expo-av`](https://docs.expo.dev/versions/latest/sdk/av/) (Audio/Video recording)
- Replace `Recharts` with [`Victory Native`](https://formidable.com/open-source/victory/docs/native/) or [`react-native-gifted-charts`](https://gifted-charts.web.app/)
- Keep `AppContext` (works unchanged in RN)

**Option B: Capacitor** (Web → Native wrapper, fastest)
```bash
npm install @capacitor/core @capacitor/cli
npx cap init
npx cap add ios
npx cap add android
```
This wraps your existing Next.js app into a native shell — works well for the Web Audio API since it runs in a WebView.

### Key Mobile Considerations
- **Microphone permissions**: use `expo-permissions` or `react-native-permissions`
- **Background audio**: requires `expo-av` with background mode configuration in `app.json`
- **Storage**: replace session-memory storage with `AsyncStorage` for persistence
- **Push notifications**: `expo-notifications` for daily check-in reminders

### Monetization Ideas (Startup Path)
- Freemium: free beats + locked premium pack
- School/clinic licensing (B2B)
- Therapist dashboard add-on (view student progress)
- Beat marketplace (community-created patterns)
- AI-generated custom beats via API (scale beyond synthesizer)

---

## 🏥 Therapeutic Framework

RapRegulate is grounded in:
- **Rhythmic Entrainment**: Matching beat tempo to target calm state (60-70 BPM activates parasympathetic NS)
- **Expressive Arts Therapy**: Writing and performing as emotional processing
- **CBT-adjacent journaling**: Before/after emotional tracking builds metacognition
- **Trauma-informed design**: No forced sharing, private by default, user controls all data

---

## 🔧 Environment Variables (Future)

For production scaling, add a `.env.local`:
```
# AI rap generation (OpenAI / Anthropic)
NEXT_PUBLIC_AI_ENDPOINT=

# Analytics (e.g., Mixpanel, PostHog)
NEXT_PUBLIC_ANALYTICS_KEY=

# Auth (e.g., Clerk, Supabase)
NEXT_PUBLIC_AUTH_URL=

# Database (for persistent sessions)
DATABASE_URL=
```

---

## 📄 License

MIT — Build with purpose.

---

*Built with 💜 — for every teenager who ever needed to say something but didn't know how.*
