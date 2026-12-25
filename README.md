# Suno · Uniting India by Removing Language Barriers

**Live Website:** https://suno-voice.vercel.app/  
**Repository:** https://github.com/CloudLoftCreatives/suno

Suno is a two-way voice and text translation web application built with **Sarvam AI** to unite India across **23 languages (22 Indian languages + English)**. Designed for parents, elders, families, schools, clinics, and everyday users across states, Suno lets anyone speak or write naturally in their own language and share spoken audio or readable text anywhere, with zero mandatory login.

---

## Core Features (Live Today)

1. **Speak-to-Speak & Speak-to-Text (`/` & `/playground`):**
   - Defaults to **Speak** for effortless hands-free use by elders and new users.
   - Real-time 20-bar audio waveform visualization (`AudioContext` + `AnalyserNode`), smooth continuous recording progress, and live interim captions where supported by the browser.
   - Transcribes and translates spoken messages (1–25s mono WAV) via Sarvam `saaras:v4`, then generates ready-to-share audio in the target language.
2. **Type-to-Speak & Multi-Language Concurrent Generation:**
   - Switch between **Speak** and **Type** anytime, with starter examples that work immediately with zero access code.
   - Queue multiple target languages back-to-back without cancelling earlier requests, with individual **Cancel** controls per in-flight job and full **Audio history** playback.
3. **23-Language UI Localization + Spoken AI Voice Guides (`public/i18n.js`):**
   - Every core button, tile, and prompt switches across all 22 scheduled Indian languages + English (with automatic RTL layout for Urdu, Kashmiri, and Sindhi).
   - **Hear guide** plays pre-generated natural Sarvam AI (`bulbul:v3`) voice instructions in 11 spoken languages with a single-tap Stop toggle.
4. **Multiple Sarvam Voices & Personal Voice Cloning (`/my-voice`):**
   - Choose from **6 curated Sarvam AI (`bulbul:v3`) voices** (`Shubh`, `Priya`, `Ritu`, `Ishita`, `Kabir`, `Anand`) alongside **Text only** across all 23 languages.
   - Record a consented 12-second sample (24 kHz mono WAV) with live waveform feedback and progressive word-by-word script highlighting in 12+ languages.
   - Save, replay, rename inline, and organize multiple named voices locally in browser `IndexedDB` (highlighted cleanly in **Voice** for quick switching).
5. **Share Anywhere + Accessibility:**
   - Adjustable playback speed (`0.5×` to `1.5×`), **Larger text** (`Aa`) accessibility toggle, one-tap mobile **Share audio** (Web Share API to WhatsApp, Messages, Telegram, email, or any app), **Download MP3**, and text sharing.
6. **1-Line Website Embed (`public/widget.js`):**
   - Add `<script src="https://suno-voice.vercel.app/widget.js" data-target="#notice"></script>` to any public webpage to insert a **Listen with Suno** button (live demo on `/demo`).
7. **Upcoming Roadmap (Native WhatsApp Business Cloud API):**
   - Clearly marked as **Upcoming** on the homepage and documented in `/docs#whatsapp`: direct two-way WhatsApp webhook transcription and interactive `Listen` buttons inside WhatsApp threads for schools, clinics, and organisations.

---

## Sarvam AI Stack & Cost-Efficient Pipeline

All live AI calls run strictly server-side through `server/app.js` (zero API keys in browser code) with an `X-Suno-Pipeline` diagnostic header:

- `POST /speech-to-text` (`saaras:v4`): Voice-message transcription (`mode: "transcribe"`) and direct English speech translation (`mode: "translate"`).
- `POST /transliterate`: Romanised Telugu and common family phrases (`en-IN` to `te-IN`).
- `POST /translate` (`sarvam-translate:v1`): Fast English and native-script inter-Indic text translation across 23 languages.
- `POST /v2/chat/completions` (`sarvam-105b`): Code-mixed Hinglish / Tenglish translation with `<message>` prompt-injection delimiting.
- `POST /text-to-speech` (`bulbul:v3`): Spoken MP3 synthesis across 11 languages using 6 selectable Sarvam voices.
- `POST /voices/clone` (`ref_audio`): Instant voice cloning across 12 languages (including Assamese) from consented 10–14s 24 kHz WAV samples.

**Latency & Cost Optimizations:**
- Passes `source: "ready"` directly from `/api/transcribe` into `/api/speak` to avoid re-running translation or `sarvam-105b` after speech recognition.
- Detects pure native Unicode Indian scripts (`te`, `ta`, `kn`, `ml`, `bn`, `gu`, `pa`, `od`) to skip `sarvam-105b` completely (zero translation call if target matches input script, or direct `sarvam-translate:v1` otherwise).

---

## Quick Verification for Hackathon Judges

1. **Instant No-Code Flow (Zero Setup):**
   - Open https://suno-voice.vercel.app/, tap **Type**, select any starter example (**Family chat**, **Travel update**, **Care reminder**, **School notice**), switch **App language** (e.g., Telugu or Hindi), and click **Create audio ▶** to play and download pre-generated Sarvam MP3s without needing an access code.
2. **Live AI Speech, Voice Recording & Voice Cloning:**
   - Tap **Speak** (or type any custom message / switch Sarvam voices `Priya`, `Ishita`, `Kabir`, etc.), enter the organizer demo access code when prompted (`x-suno-code`), record live audio, or clone a 12-second personal sample on https://suno-voice.vercel.app/my-voice.
3. **1-Line Website Widget:**
   - Visit https://suno-voice.vercel.app/demo or build a custom snippet on https://suno-voice.vercel.app/developers.

---

## Run Locally

Requires **Node.js 22.13+** (tested on Node 24) with **zero third-party npm dependencies**:

```sh
npm test
npm start
```

- Opens Suno at `http://localhost:4173` and the separate school widget demo at `http://localhost:4174`.
- The first start generates a local `.env` from `.env.example`. Add your `SARVAM_API_KEY` from https://dashboard.sarvam.ai/ and restart. Leave `SUNO_ACCESS_CODE` unset on localhost if testing without a demo lock. Never commit `.env`.
- Optional commands: `npm run test:live` (runs 3 real Sarvam speech checks), `npm run inbox` (inspects local `/feedback` entries).

## Deploy on Vercel or Node.js

Run `npm run build` to produce the standalone ES module bundle `dist/server/index.js`.

### Vercel (`vercel.json` + `api/index.js`)
1. Import the repository into Vercel (Node 22+ / 24).
2. Set Environment Variables in Vercel Project Settings:
   - `SARVAM_API_KEY`: Your Sarvam AI subscription key.
   - `SUNO_ACCESS_CODE`: A 16+ character demo access code (distinct from `SARVAM_API_KEY`).
3. Deploy cleanly with `npm run vercel-build`.

### Standard Node.js Host
Set `NODE_ENV=production`, `PORT=4173`, `SARVAM_API_KEY`, and optionally `SUNO_ACCESS_CODE` and `PUBLIC_ORIGIN`, then start with `npm start` (auto-initializes `.suno/private.sqlite` via `node:sqlite`).

---

## Architecture, Privacy & Security

- **Frontend (`public/` & `views/`):** `site.js`, `i18n.js`, `app.js`, `voice.js`, `widget.js`, `snippet.js`, `languages.js`, `feedback.js`, and responsive CSS (`style.css`).
- **Build & Test Suite (`scripts/`):** `build.mjs`, `pages.mjs`, `bundle.mjs`, `validate-artifact.mjs`, `check.mjs`, `flows.mjs`, `routes.mjs` (verifying 13 sitemap pages and 500+ links/assets), `local-check.mjs`, and `security.mjs`.
- **Security Controls (`server/app.js`):**
  - Strict Content-Security-Policy, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cross-Origin-Resource-Policy: same-origin`.
  - Same-origin & `sec-fetch-site` validation on all `POST /api/*` routes.
  - Constant-time `SUNO_ACCESS_CODE` verification (`x-suno-code`).
  - Strict RIFF/WAVE mono 16-bit PCM binary header validation and bounded request body streaming.
  - Per-minute (12) and daily (150 UTC) rate quotas backed by built-in `node:sqlite`, with 90-day feedback auto-purge and zero server storage of user voice recordings (personal voice samples live strictly in the user's browser `IndexedDB`).
