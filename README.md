# Suno · Two-way Voice AI for India (Built with Sarvam AI)

Suno bridges cross-state and cross-script communication across **22 Indian languages and English** (23 text languages, 11 standard AI voices, and 12 personal cloned voices including Assamese). Designed for families, elders, clinics, schools, local businesses, and websites, Suno works **both ways** in one frictionless interface with zero mandatory logins:

1. **Text → Voice:** Type in English, an Indian script, or mixed Romanised text (e.g. `"Amma, dinner chesava?"`) and convert it into natural speech or cloned voice notes ready to share on WhatsApp.
2. **Voice → Text:** Tap **🎙 Speak (25s)** right inside the message box to record a live spoken voice message (no music/file uploads) and convert it into readable text in English or any of the 23 languages.
3. **Named Local Voice Profiles (Zero Login):** Record a 12-second sample in any of 12 regional languages (with language-matched reading scripts and 24 kHz mono WAV capture), save multiple named profiles locally in browser `IndexedDB`, and generate speech in your own voice.
4. **1-Line Website Embed (`widget.js`):** Add `<script src=".../widget.js" data-target="#notice">` to any webpage so visitors can click **▶ Listen with Suno** on public notices.

## Sarvam AI Stack Used

Every live request routes securely through Suno's Node.js backend (`server/app.js`) and returns an `X-Suno-Pipeline` header showing the active Sarvam AI pipeline:

- `POST /transliterate`: Romanised Telugu and common phrases (`en-IN` → `te-IN`).
- `POST /translate` (`sarvam-translate:v1`): Direct English and inter-Indic text translation across 23 languages.
- `POST /v2/chat/completions` (`sarvam-105b`): Code-mixed / Hinglish / Tenglish translation with prompt-injection delimiting (`<message>`).
- `POST /text-to-speech` (`bulbul:v3`): Natural spoken MP3 output in 11 languages.
- `POST /voices/clone` (`ref_audio`): Instant voice cloning in 12 languages from consented 10–15s 24 kHz WAV clips.
- `POST /speech-to-text` (`saaras:v4`): Live voice-message transcription (`mode: "transcribe"`) and direct English speech translation (`mode: "translate"`).

## Start on your computer

Use Node.js 22.13 or later (Node 24 recommended). No npm packages are required. In the Suno directory, run:

```sh
npm test
npm start
```

Open `http://localhost:4173` for Suno and `http://localhost:4174` for the separate Neem Grove School demo. The first start creates a local `.env` from `.env.example` if missing. Edit `.env`, set `SARVAM_API_KEY` from https://dashboard.sarvam.ai/, and restart. Leave `SUNO_ACCESS_CODE` empty for local loopback testing. Never commit `.env` or expose your API key to browser code.

Run `npm run test:live` only if you want to send 3 real speech requests using account credits. Run `npm run inbox` locally to inspect submitted `/feedback`.

## Hosting on Node.js or Vercel

Run `npm run build` to bundle `dist/server/index.js`.

### Option A: Vercel (Live Demo Ready)

`vercel.json` and `api/index.js` run Suno directly as a Node.js Serverless Function (Node 22+ / 24):
1. Push this repository to GitHub and import it into Vercel.
2. Add Environment Variables in Vercel Project Settings:
   - `SARVAM_API_KEY`: Your Sarvam AI subscription key.
   - `SUNO_ACCESS_CODE`: Required in hosted mode (a randomly generated 16+ character code, distinct from `SARVAM_API_KEY`). Share this code in your hackathon submission notes so judges can run live generations right away.
3. Deploy. Vercel runs `npm run build` and routes all traffic through `api/index.js`.

### Option B: Node.js host (Render, Railway, Fly.io, VPS)

Set `NODE_ENV=production`, `PORT=4173` (or host `PORT`), `SARVAM_API_KEY`, and optionally `SUNO_ACCESS_CODE` and `PUBLIC_ORIGIN`, then start with `npm start`. The Node server initializes `.suno/private.sqlite` automatically from `drizzle/0000_suno.sql`.

## Architecture, Privacy & Safeguards

- `scripts/pages.mjs` renders all 13 sitemap pages from `views/`.
- `public/` contains client scripts (`app.js`, `voice.js`, `widget.js`, `site.js`, `snippet.js`, `feedback.js`, `languages.js`) and responsive Apple-grade styles (`style.css`).
- `server/app.js` enforces strict CSP, `Cross-Origin-Opener-Policy`, `Referrer-Policy`, `X-Frame-Options`, same-origin `POST /api/*` checks, constant-time `x-suno-code` checks, strict mono 16-bit PCM WAV header/duration validation, and shared quotas (12 requests/minute, 150/UTC day).
- No Supabase account is needed. `node:sqlite` stores only `/feedback` submissions (auto-purged after 90 days) and quota counters. Named voice profiles stay strictly on the user's browser (`IndexedDB`).
