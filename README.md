# Suno · Family voice studio

Suno turns short messages into text in 22 Indian languages and English. Standard speech works in 11 languages. Personal speech adds Assamese. The sample school and integration guide demonstrate using Suno with public text from another site.

## Start on your computer

Use Node.js 22.13 or later (Node 24 recommended). No npm packages are required. In the extracted Suno directory, run:

```sh
npm test
npm start
```

Open http://localhost:4173 for Suno and http://localhost:4174 for the separate school. The first start creates a local .env from .env.example if missing. Stop with Ctrl+C. Edit .env in a private editor, set SARVAM_API_KEY to your key from https://dashboard.sarvam.ai/ and restart. Leave SUNO_ACCESS_CODE empty for a private loopback-only demo. Neither value is needed to explore samples. Never give your API key to a visitor, add it to frontend code, share your .env or commit it.

Use the homepage or /playground. With no key, the four fixed examples show local translations. You can also record and replay your own voice. Nothing generates arbitrary speech until Sarvam is connected. Live calls use account credits. Run `npm run test:live` only if you want three real speech requests with test text. This does not test personal cloning. Use your own voice and explicit consent to test that separately.

## First live demo

1. Type “Amma ela unnav”, select Telugu, then Listen. For a longer Romanised message choose Telugu in English letters under Input language. Try “Amma, dinner chesava?” in Mixed languages. For English messages choose English to use the direct Translate path.
2. Choose My voice, consent, record 12 seconds and replay. Choose Use voice and then Listen. Saving is optional. Saving stores one reference in this browser, replacing the previous one. Do not use shared devices. Clear sample removes the active take. Delete saved voice removes the saved reference, not copies in other open tabs or elsewhere. Close other tabs too.
3. Check the generated message, slow playback or download. Use Share to choose WhatsApp when the device supports sharing files. Otherwise attach the MP3 manually. Disclose AI generation. Suno cannot read your private conversations.
4. Open /developers and select a language. Copy the snippet and place it after your public notice. Open /docs for setup details and /demo for the sample school. Test the second origin at http://localhost:4174. The widget opens a tab. The text passes in a URL fragment and is removed from the current address on load. Do not use private or sensitive content. The visitor must be able to access the configured host. A localhost address is suitable only for local testing.
5. Send feedback at /feedback. Run `npm run inbox` locally to review local submissions. Hosted feedback is separate and accessible only through the database owner’s tools. Reference numbers identify records. Delete on valid requests. Older records are removed on the next accepted submission after 90 days.

## Architecture and storage

- scripts/pages.mjs builds the distinct pages in views/. Edit the templates, then restart. See /sitemap for navigation, /sitemap.xml and /robots.txt for indexing, and /terms, /privacy and /help for policies and support.
- public/ contains page-specific scripts, the single-script widget, the family artwork and responsive styles. The build versions asset URLs. The Node.js server compresses eligible responses.
- server/app.js handles all page, asset, and API requests using standard Node.js Web Fetch primitives. The server calls Sarvam AI’s /transliterate for explicit Romanised Telugu and common phrases, /translate with sarvam-translate:v1 for direct translations, /v2/chat/completions with sarvam-105b for mixed text, /text-to-speech with bulbul:v3, and /voices/clone for personal speech. See https://docs.sarvam.ai/.
- No Supabase account is needed. Local .suno/private.sqlite (using Node’s built-in node:sqlite) stores submitted feedback and shared rate-limit counters. No voice, message history or access codes are inserted by the app. IndexedDB holds an optional device-local WAV. Live personal requests transmit that reference to Sarvam as ref_audio. The app does not create a persistent provider voice ID. Provider processing policies apply.
- Text size and last selected language are local preferences. /privacy can reset them. The included MP4 is a silent illustrative walkthrough, not a recording of real API calls.

## Hosting on Node.js or Vercel

Run `npm run build` to bundle `dist/server/index.js`.

### Option A: Node.js host (Render, Railway, Fly.io, VPS)

Set environment variables:
- `NODE_ENV=production`
- `PORT=4173` (or your host’s assigned `PORT`)
- `SARVAM_API_KEY` (your Sarvam AI key)
- `SUNO_ACCESS_CODE` (optional for private demos; required 16+ char URL-safe passphrase when hosted publicly)
- `PUBLIC_ORIGIN` (optional, e.g. `https://suno.example.com`)

Start with `npm start`. The Node server initializes `.suno/private.sqlite` automatically from `drizzle/0000_suno.sql`.

### Option B: Vercel

`vercel.json` and `api/index.js` run Suno directly as a Node.js Serverless Function on Vercel (Node 22+ / 24):
1. Push this repository to GitHub and import it into Vercel (or run `npx vercel`).
2. Add Environment Variables in Vercel Project Settings:
   - `SARVAM_API_KEY`
   - `SUNO_ACCESS_CODE` (required in hosted mode: a randomly generated 24+ character URL-safe string, never the same as `SARVAM_API_KEY`)
3. Deploy. Vercel runs `npm run build` and routes all traffic through `api/index.js`. Note: serverless `/tmp/suno.sqlite` is per-instance ephemeral storage; attach a persistent database later if you want long-term hosted feedback retention.

Never reuse your Sarvam API key as `SUNO_ACCESS_CODE`. Share only the demo access code with invited testers and enter it in the page’s demo code field, never in the URL. Enable HTTPS and add real identity checks before opening to the public.

The app limits paid actions to 12 per minute and 150 per UTC day across the demo. These are generation attempts, not exact API calls or spend. One attempt may involve several API calls. Use provider credit limits. The server checks request origin, form fields, file size, mono PCM WAV structure and duration, and consent. A checkbox does not verify who owns the voice. A shared demo code is not account authentication. Before a public launch add per-user limits, verification of voice ownership, abuse reporting and monitoring. Review the draft policies for your company, jurisdiction, provider terms and retention obligations. Test on real phones with fluent speakers before relying on the output.

## GitHub

Start from a clean extracted folder. The repository includes views/, drizzle/, public/, scripts/, server/, api/, package.json, vercel.json, .env.example and .gitignore. Review the artwork and documentation before publishing. Exclude .env, .suno, test exports, recordings, account credentials and provider data. Run npm test after any changes.
