# Suno · Uniting India by Removing Language Barriers

**Live Website:** https://suno-voice.vercel.app/  
**Sarvam AI Suite:** https://suno-voice.vercel.app/suite  
**Repository:** https://github.com/CloudLoftCreatives/suno  
**Demo Video (Unlisted YouTube):** _Add your unlisted YouTube link here before submitting_

Suno is an accessible, zero-login multilingual voice, document, and AI assistant web platform built with **Sarvam AI** to unite India across **23 languages (22 Indian languages + English)**. Designed for parents, elders, families, schools, clinics, and everyday communities across states, anyone can speak, upload a notice, search saved messages by meaning, or talk to a regional-language voice assistant in one tap.

---

## Screenshots

| Home & Two-Way Studio | Prism Urgency Tagging & Embeddings Search |
| :---: | :---: |
| ![Home hero](docs/screenshots/home.png) | ![Prism and Token Factory Embeddings Search](docs/screenshots/studio-search.png) |

| Sarvam AI Suite (Document AI / PDF / Dubbing) | Multilingual Voice Call & Chat Assistant |
| :---: | :---: |
| ![Sarvam AI Suite Document AI](docs/screenshots/suite-docs.png) | ![Voice Agent spoken reply](docs/screenshots/suite-agent.png) |

---

## Complete Sarvam AI Product Integration

All live AI requests run strictly server-side inside [`server/app.js`](server/app.js) with constant-time demo access gating, same-origin enforcement, per-client rate limiting, and `X-Suno-Pipeline` diagnostics:

| Sarvam Product | Endpoint Used | How Suno Uses It | Where to Test |
| :--- | :--- | :--- | :--- |
| **Speech Recognition (`saaras:v4`)** | `POST /speech-to-text` | Multilingual voice message transcription & English speech translation | `/` & `/playground` (**Speak**) |
| **Sarvam Dictate (`dictate-v1`)** | `POST /v2/dictate` | Automatically cleans pauses, hesitations & fillers into clear text during speech | `/` & `/playground` (**Speak**) |
| **Translate & Transliterate** | `POST /translate`, `/transliterate` | Native-script inter-Indic translation (23 languages) & Romanised Telugu | `/` & `/playground` |
| **Sarvam 105B** | `POST /v2/chat/completions` | Code-mixed Hinglish / Tenglish translation & conversational agent reasoning | `/` & `/suite?tool=agent` |
| **Bulbul v3 TTS** | `POST /text-to-speech` | Natural spoken MP3 output across 11 languages & 6 selectable AI voices | `/` & `/suite` |
| **Instant Voice Cloning** | `POST /voices/clone` | Clone a consented 12s personal voice across 12 languages (saved in IndexedDB) | `/my-voice` |
| **Sarvam Prism** | `POST /v2/systemone` | Classifies messages & notices (`Urgent`, `Family`, `School`, `Care`) | `/` & `/suite` |
| **Token Factory Embeddings** | `POST /v2/embeddings` (`embeddinggemma-2`) | Semantic search across saved messages (e.g. searching `"doctor pills"` matches medicine notices) | `/playground` (**Saved & recent messages**) |
| **Document AI** | `POST /doc-ai/v1/job/upload`, `/parse`, `/status`, `/results` | Photo/PDF notice extraction -> Prism urgency check -> spoken MP3 audio | `/suite` (**Document AI**) |
| **Document Translation** | `POST /translate/document/jobs`, `/start`, `/live-status`, `/export` | Translates school circulars & PDF/DOCX notices while preserving layout | `/suite?tool=translate` |
| **Content Studio Dubbing** | `POST /jobs`, `/start`, `/live-status`, `/export-status` | Dubs short videos & exports target-language video, audio & `.srt` subtitles | `/suite?tool=dub` |
| **Voice Agents (Samvaad / Realtime)** | `POST /api/agent` (`dictate-v1 -> sarvam-105b -> bulbul:v3`) | Interactive call/chat assistant for schools, clinics & families; ready for Samvaad & WS streaming | `/suite?tool=agent` |

---

## Core Experience & Accessibility

1. **Simple Elder-First Studio (`/` & `/playground`):**
   - Clean **Speak** / **Text** input modes and **Audio** / **Text** output toggle with zero layout shift when switching controls.
   - **23-Language UI Localization (`public/i18n.js`):** Switches buttons and prompts across all 22 Indian languages + English (with RTL layout for Urdu, Kashmiri, and Sindhi), plus spoken **Hear guide** audio in 11 languages.
   - **Larger Text (`Aa`)**, speed selector (`0.5×` to `1.5×`), one-tap **Share audio**, **Download MP3**, and an Apple-style frosted **Demo Access** popup (`<dialog id="access">`) that resumes pending translations/recordings right after unlocking.
2. **Personal Voice Library (`/my-voice`):**
   - Guided 12-second regional-language scripts with real-time 20-bar waveform monitoring and progressive word highlighting. Multiple named voice profiles live locally in browser `IndexedDB` with zero server storage.
3. **1-Line Website Embed (`public/widget.js`):**
   - Embed `<script src="https://suno-voice.vercel.app/widget.js" data-target="#notice"></script>` on any public notice page (live demo at `/demo` and builder at `/developers`).
4. **Upcoming WhatsApp Roadmap (`/docs#whatsapp`):**
   - Native WhatsApp Business Cloud API webhook blueprint (`Speak -> Text` auto-transcription and interactive `Listen` message buttons).

---

## Quick Verification for Hackathon Judges

1. **No-Code Instant Preview:** Visit https://suno-voice.vercel.app/, tap **Text**, choose any sample (**Family chat**, **Travel update**, **Care reminder**, **School notice**), select Telugu/Hindi/English, and tap **Create audio ▶**.
2. **Live AI (Speak, Dictate, Prism, Embeddings, Cloning):** Enter the organizer demo access code when prompted (`Enter access code`), record live speech in **Speak** (automatically cleaned via Dictate), search **Previous messages** by meaning (`"doctor pills"`), or clone a 12s voice at `/my-voice`.
3. **Sarvam AI Suite (`/suite`):** Test **Document AI** (click **Load sample notice image** -> **Extract & Create audio ▶**), **Document Translation**, **Video Dubbing**, and **Voice Agent** (`/suite?tool=agent`).

---

## Run Locally

Requires **Node.js 22.13+** (tested on Node 24) with **zero third-party npm dependencies**:

```sh
npm test
npm start
```

- Opens Suno at `http://localhost:4173` and the separate school widget demo at `http://localhost:4174`.
- First run creates `.env` from `.env.example`. Add your `SARVAM_API_KEY` from https://dashboard.sarvam.ai/ and restart. Leave `SUNO_ACCESS_CODE` blank locally to test unlocked, or set a 16+ character code to test the unlock modal. Never commit `.env`.

### Recording Your 2-Minute Unlisted YouTube Demo Video
1. Open https://suno-voice.vercel.app/ (desktop or mobile screen recording with mic on).
2. Show switching **App language** (e.g. Telugu/Hindi) + playing a sample without login (15s).
3. Record live voice in **Speak** (`Clean elder speech`), show **Prism** urgency badge + **Saved messages** semantic search (`"doctor pills"`) (35s).
4. Open **`/suite`**: extract & speak a school notice with **Document AI**, show **Document Translation** / **Video Dubbing**, and ask **Voice Agent** a question in a regional language (50s).
5. Upload to YouTube as **Unlisted** and replace the placeholder link at the top of `README.md`.

---

## Deploy on Vercel or Node.js

Run `npm run build` to build the standalone bundle `dist/server/index.js`.

- **Vercel (`vercel.json` + `api/index.js`):** Import repo, set `SARVAM_API_KEY` and a 16+ character `SUNO_ACCESS_CODE` in Environment Variables, and deploy with `npm run vercel-build`.
- **Node.js Host:** Set `NODE_ENV=production`, `PORT=4173`, `SARVAM_API_KEY`, and optionally `SUNO_ACCESS_CODE` and `PUBLIC_ORIGIN`, then run `npm start` (stores feedback & rate limits in `.suno/private.sqlite` via `node:sqlite`).

---

## Security & Architecture Highlights

- Strict CSP (`script-src 'self'`, `object-src 'none'`, `frame-ancestors 'self'`), `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Permissions-Policy: microphone=(self)`.
- Same-origin + `Sec-Fetch-Site` validation on all `/api/*` `POST` and job polling `GET` routes, plus constant-time `timingEqual()` verification of `x-suno-code`.
- Streaming byte limits (`bounded`), RIFF/WAVE mono 16-bit PCM header validation, strict file extension/size checks (<= 3.5 MB), `<message>` prompt-injection delimiting, and per-client IP + global daily quotas backed by `node:sqlite`.
