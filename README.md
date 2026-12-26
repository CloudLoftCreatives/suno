# Suno · Uniting India by Removing Language Barriers

**Live Website (Primary):** https://suno.digitpatrox.com/  
**Vercel Mirror:** https://suno-voice.vercel.app/  
**Send a Message Studio:** https://suno.digitpatrox.com/playground  
**Sarvam AI Suite:** https://suno.digitpatrox.com/suite ([Document AI](https://suno.digitpatrox.com/document-ai) · [Document Translation](https://suno.digitpatrox.com/document-translation) · [Video Dubbing](https://suno.digitpatrox.com/video-dubbing) · [Voice Agent](https://suno.digitpatrox.com/voice-agent))  
**Personal Voice Library:** https://suno.digitpatrox.com/my-voice  
**Sitemap (40 SEO Pages):** https://suno.digitpatrox.com/sitemap.xml  
**Hackathon Track:** Resolution 06 · **Call Family More** (Sarvam AI Year-End Hackathon)  
**Demo Walkthrough Video:** [Watch Walkthrough Video (Suno-Walkthrough.mp4)](Suno-Walkthrough.mp4)  
**Repository:** https://github.com/CloudLoftCreatives/suno

**Suno** is an accessible, zero-login multilingual voice, document, and AI assistant web platform powered by **Sarvam AI** across **23 languages (22 Indian languages + English)**. Built for elders, parents, families, schools, clinics, and local communities across states, Suno lets users **simply text/type a message or speak once**—and converts that message into a natural **audio note in any chosen target language, spoken in the user's own cloned voice** (or any of 6 built-in Sarvam AI voices, with 14 speaker IDs supported server-side), ready to share to WhatsApp, Instagram, Messages, or any chat app.

---

## Screenshots

| Home & Two-Way Voice Studio | Message History & Semantic Search |
| :---: | :---: |
| ![Home hero](docs/screenshots/home.png) | ![Message history and semantic search](docs/screenshots/studio-search.png) |

| Sarvam AI Suite (Document AI / PDF / Dubbing) | Multilingual Voice Agent (Samvaad / Realtime WS) |
| :---: | :---: |
| ![Sarvam AI Suite Document AI](docs/screenshots/suite-docs.png) | ![Voice Agent spoken reply](docs/screenshots/suite-agent.png) |

---

## Complete Sarvam AI Product Integration

All live AI requests run strictly server-side inside [`server/app.js`](server/app.js) with automatic transient-error retries (up to 3 attempts with `FormData` cloning), `sarvam-translate:v1` fallback, strict WAV/file validation, constant-time access-code verification, per-IP and daily quotas, and `X-Suno-Pipeline` trace headers:

| Sarvam Product | Endpoints & Models Used | How Suno Uses It | Where to Test |
| :--- | :--- | :--- | :--- |
| **Saaras (`saaras:v4`)** | `POST /speech-to-text` | Multilingual voice-message transcription, language detection, and English speech translation | `/` & `/playground` (**Speak**) |
| **Dictate (`dictate-v1`)** | `POST /v2/dictate` | Cleans pauses, hesitations, and code-mixed speech into crisp readable text | `/` & `/playground` (**Speak**) & `/voice-agent` |
| **Mayura / Sarvam Translate & Transliterate** | `POST /translate` (`mayura:v1` modern-colloquial & `sarvam-translate:v1`), `POST /transliterate` | Everyday spoken conversational phrasing (avoiding stiff textbook translations) across 23 languages plus Romanised Telugu transliteration | `/` & `/playground` |
| **Sarvam 105B** | `POST /v2/chat/completions` (`sarvam-105b`) | Code-mixed Hinglish/Tenglish translation (with automatic translate fallback) and Voice Agent reasoning | `/` & `/voice-agent` |
| **Bulbul (`bulbul:v3`)** | `POST /text-to-speech`, `wss://api.sarvam.ai/text-to-speech/ws` | Natural MP3 speech generation across 11 languages (6 studio UI voices / 14 backend speaker IDs, REST & WebSocket streaming) | `/` & `/suite` |
| **Content Studio (Voice Cloning & Dubbing)** | `POST /voices/clone`, `POST /dubbing/jobs`, `/start`, `/live-status`, `/export-status` | Clones a consented 12s personal voice across 12 languages (including Assamese) and dubs short videos with `.mp4`, audio & `.srt` exports | `/my-voice` & `/video-dubbing` |
| **Sarvam Prism (`sarvam-prism`)** | `POST /v2/systemone` | Scores urgency and classifies notices/messages (`Urgent`, `Family`, `School`, `Care`) | `/` & `/suite` |
| **Token Factory (`embeddinggemma-2`)** | `POST /v2/embeddings` | Semantic search across saved **Message history** (e.g. searching `"medicine"` or `"doctor pills"` matches prescriptions) | `/playground` (**Message history**) |
| **Document AI & Document Translation** | `POST /doc-ai/v1/job/*`, `POST /translate/document/jobs/*` | Extracts PDF/photo notices -> checks urgency -> creates spoken MP3; translates documents preserving layout | `/document-ai` & `/document-translation` |
| **Voice Agents (Samvaad & Realtime WS)** | `POST /api/agent`, `POST /api/agent/session`, `wss://api.sarvam.ai/text-to-speech/ws` | Multi-turn spoken call/chat assistant with `bulbul:v3` WebSocket TTS streaming (automatic REST fallback) and realtime session metadata | `/voice-agent` |
| **Sarvam Cowork (MCP + Skill + Webhook)** | `POST /api/mcp`, `POST /api/cowork/webhook`, [`cowork/suno-family-translator/SKILL.md`](cowork/suno-family-translator/SKILL.md) | Remote JSON-RPC 2.0 MCP connector (`suno_translate_and_speak`, `suno_classify_notice`, `suno_list_languages`) & scheduled Cowork workflow webhook | `/docs` & `indus.sarvam.ai` |

---

## Every Feature on https://suno.digitpatrox.com/

### 1. Text-to-Own-Voice & Two-Way Composer (`/` & `/playground`)
- **Text -> Audio in Your Own Voice (Flagship Flow):** Type any text message in English, Indic scripts, or mixed Hinglish/Tenglish (`Text` mode, up to 1,000 chars), choose any supported target language, select **your own saved voice** under **Voice**, and Suno translates your text and generates an audio message spoken **in your own cloned voice** (`POST /voices/clone`).
- **Speak Mode (Default):** Record up to 25 seconds directly using Suno's Web Audio mono 16-bit PCM WAV recorder (`startAudioRecorder`) with a live 20-bar audio visualizer, progress gauge, inline custom waveform playback dock (`.suno-ap`), **Record again**, and **Clear**.
- **Output & Voice Selection:**
  - Toggle **Output** between **Audio** (filters language dropdown strictly to supported voice languages) and **Text** (shows all 23 languages: 22 scheduled Indian languages + English).
  - Choose among **6 studio Sarvam AI voices** (`Shubh`, `Priya`, `Ritu`, `Ishita`, `Kabir`, `Anand`; 14 speaker IDs validated on `/api/speak`) or any saved **Personal Voice**, with separate remembered language preferences per mode (`lang-speak`, `lang-type`).
- **Draft Preservation:** Navigating to `/my-voice` preserves typed text and recorded WAV audio (`sessionStorage` + `IndexedDB`), and provides **← Back to message** to return right to your draft.
- **Audio Player, Naming & Universal Sharing:** Custom waveform player with `0.5×`–`1.5×` playback speed, readable MP3 filenames derived from spoken/typed words, one-tap **Share audio** (native OS share sheet via `navigator.share({ files })` on mobile; clean MP3 download fallback on desktop), **Download audio**, **Copy**, and **Share text**.
- **30-Minute Access Session & Countdown:** When `SUNO_ACCESS_CODE` is active, a frosted unlock modal validates the code once and keeps both the main studio and `/suite` unlocked for **30 minutes** via `sessionStorage` with a live ticking countdown pill (`Access key expires in MM:SS`, turning amber under 2 minutes).

### 2. Full 23-Language UI & Accessibility
- **23-Language Interface (`public/i18n.js`):** Switches labels, buttons, prompts, and direction (`rtl` for Urdu, Kashmiri, Sindhi) across all 22 scheduled Indian languages + English.
- **Hear Guide & Larger Text (`Aa`):** Spoken audio walkthrough (`Hear guide` with Start/Stop toggle) in 11 voice languages + `Larger text` mode persisted in browser preferences.

### 3. Personal Voice Cloning Library (`/my-voice`)
- Guided 12-second reading prompts across 12 languages with **↻ Another script**, live waveform monitor, progressive spoken-word highlighting, explicit consent verification, and multi-profile local management (**Save voice**, **Rename**, **Use**, inline playback, **Delete** with confirmation dialog) stored strictly inside the user's browser `IndexedDB`.

### 4. Message History & AI Meaning Search (`/playground` & `/`)
- Persists up to 50 recent translations and their generated `.mp3` / `.wav` audio blobs in `IndexedDB` (`suno-history-audio`) alongside **Urgent** badges (`sarvam-prism`), date filters (`Today`, `Last 7 days`, `All dates`), pagination (4 per page), `Create audio ▶` upgrade for text-only entries, **Semantic Search** via `embeddinggemma-2`, and **Share audio** / **Download audio** / **Copy**.

### 5. Sarvam AI Suite (`/suite`)
- **Sarvam AI Suite (`/suite` & dedicated SEO pages):**
  - **Document AI (`/document-ai`):** Upload a school/clinic photo or PDF (`<= 3.5 MB`) or load the built-in sample circular to extract text, classify urgency, translate, and listen to spoken MP3 audio.
  - **Document Translation (`/document-translation`):** Upload `.pdf`, `.docx`, `.txt`, `.md`, or `.html` documents (or use the sample circular) to translate while preserving formatting.
  - **Video Dubbing (`/video-dubbing`):** Upload short clips (`.mp4`, `.webm`, `.mov`, `.mp3`, `.wav`, `.m4a`) with progress tracking to export dubbed video, audio, and `.srt` subtitles with voice cloning.
  - **Voice Agent (`/voice-agent`):** Interactive call/chat assistant with `Talk (15s)` PCM recording, preset quick queries, multi-turn history, speaker & language choice, and Sarvam Realtime WebSocket (`wss://api.sarvam.ai/text-to-speech/ws`) TTS synthesis with automatic REST fallback.

### 6. Website Embed, Guides & Mobile Optimization
- **1-Line Embed Widget (`/developers`, `/docs`, `public/widget.js`):** Any website can add `<script src="https://suno.digitpatrox.com/widget.js" data-target="#notice"></script>` to attach a **Listen with Suno** button that opens pre-filled speech generation in Suno.
- **40 Dedicated SEO Pages & Dynamic Sitemap (`/sitemap.xml`):** Includes `/` (Home + Studio), `/playground`, `/my-voice`, `/suite`, `/document-ai`, `/document-translation`, `/video-dubbing`, `/voice-agent`, `/languages`, `/languages/<23-indian-languages>`, `/families`, `/developers`, `/docs`, `/help`, `/feedback`, `/privacy`, `/terms`, `/terms.xml`, `/sitemap`, plus `/robots.txt`, Schema.org JSON-LD, and automatic IndexNow submission (`npm run seo:submit`).
- **Upcoming WhatsApp Roadmap (`/docs#whatsapp`):** Documents the planned WhatsApp Business Cloud API webhook flow (currently not active in WhatsApp consumer threads; all live translation and voice sharing run on the web app today).
- **Responsive Mobile & Tablet UI:** Audited across `360px`–`1120px` phones and tablets with responsive header drawer (`max-width: 1120px`), portrait-tablet composer wrapping, right-edge clamped dropdowns, `16px` mobile inputs to prevent iOS zoom, and `touch-action: manipulation`.

### 7. Sarvam Cowork Agent Integration (`indus.sarvam.ai`)
- **Remote MCP Server (`https://suno.digitpatrox.com/api/mcp`):** Implements JSON-RPC 2.0 (`initialize`, `tools/list`, `tools/call`) exposing `suno_translate_and_speak`, `suno_classify_notice`, and `suno_list_languages` for Sarvam Cowork's Custom Remote MCP connector.
- **Cowork Workflow Webhook & Skill ([`cowork/suno-family-translator/SKILL.md`](cowork/suno-family-translator/SKILL.md) & [`cowork/cowork-agent.json`](cowork/cowork-agent.json)):** Ready-to-use Indus Cowork skill and `POST /api/cowork/webhook` endpoint that classifies urgent clinic/school triggers with `sarvam-prism`, translates into 23 languages, and generates spoken MP3 briefs.

---

## Quick Verification Guide

1. Visit **https://suno.digitpatrox.com/** (or **/playground**): tap **Hear guide**, switch between **Speak** and **Text**, or change **Display language** in the footer.
2. Tap **Create audio ▶** (or **Translate**), enter the demo access code once (unlocked for 30 minutes across the session), listen/adjust speed (`0.5×`–`1.5×`), and test **Share audio** / **Download audio**.
3. Open **Message history** below the composer to replay saved audio or search past messages by meaning (`"medicine"`).
4. Visit **/my-voice** to record and manage local 12-second cloned voices, **/suite** to test Document AI, Document Translation, Video Dubbing, and Voice Agent, and **/developers** to build and test the 1-line website embed.

---

## Run Locally & Test

Requires **Node.js 22.13+** (tested on Node `v24.14.1`) with **zero third-party npm dependencies**:

```sh
npm test
npm start
```

- **Local server:** Suno runs on `http://localhost:4173`.
- **Environment variables:** First run initializes `.env` from `.env.example`. Set `SARVAM_API_KEY` from https://dashboard.sarvam.ai/. Leave `SUNO_ACCESS_CODE` blank locally to run unlocked, or set a 16+ character secret to enforce the demo lock dialog (`SUNO_OPEN_DEMO=true` allows open public deployments without an access code). Never commit `.env`.
- **Test coverage (`npm test`):** Builds `dist/server/index.js`, validates the ESM bundle, checks all **40 HTML routes & 2,190+ links/assets**, verifies 23 translation / 11 standard / 12 personal-voice API combinations, tests all AI Suite flows (Dictate, Prism, Embeddings, Document AI, Document Translation, Dubbing, Voice Agent), checks Cowork MCP JSON-RPC + `widget.js` handoff, and enforces security invariants (`401`/`403`/`413`/`415`/`429` quotas, WAV header checks, SQLite feedback persistence).

---

## Repository Structure

```text
├── api/index.js               Vercel serverless entry point (SQLite + request proxy)
├── server/app.js              Zero-dependency ESM backend, Sarvam AI pipelines, CSP & quotas
├── views/                     Modular HTML views (studio, AI Suite tools, docs, policies)
├── public/                    Client JS (i18n, recorder, voice library, suite progress UI) & icons
├── scripts/                   Zero-dep static bundler, page/SEO generator, test suites, IndexNow
├── cowork/                    Sarvam Cowork Skill & Remote MCP integration definitions
├── drizzle/                   SQLite schema migration for feedback & rate-limit quotas
└── .github/workflows/         Automatic post-deploy IndexNow sitemap sync
```

---

## Deploy on Vercel or Node.js

- **Vercel (`vercel.json` + `api/index.js`):** Build with `npm run vercel-build` (`60s` function `maxDuration`). Set `SARVAM_API_KEY` and `SUNO_ACCESS_CODE` (16+ chars) or `SUNO_OPEN_DEMO=true`.
- **Node.js Server:** Set `NODE_ENV=production`, `PORT=4173`, `SARVAM_API_KEY`, and `PUBLIC_ORIGIN`, then run `npm start` (`node:sqlite` persists quotas & feedback in `.suno/private.sqlite`).

---

## Security & Privacy Architecture

- **Strict Headers & CSP:** `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'self'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, and `Permissions-Policy: microphone=(self)`.
- **API Guardrails:** Same-origin & `Sec-Fetch-Site` enforcement on all `/api/*` `POST` and job status `GET` routes, constant-time `timingEqual()` verification of `x-suno-code`, streaming byte limits (`bounded`), strict RIFF/WAVE mono 16-bit PCM header validation, `<= 3.5 MB` upload validation, `<message>` prompt-injection tags, and per-client + daily quotas via `node:sqlite`.
- **Zero Server Voice Storage:** Personal 12s recordings, saved history messages, and generated audio live locally in the user's browser `IndexedDB` and never leave the device except for consented AI synthesis.
