---
name: suno-family-translator
description: Sarvam Cowork skill that turns school circulars, clinic reminders, and family messages from Gmail/Slack/Drive into regional Indian voice messages via Suno's Remote MCP server and workflow webhook.
---

# Suno Family Voice Skill for Sarvam Cowork

Use this skill inside a **Sarvam Cowork Agent** (`indus.sarvam.ai`) to bridge language barriers for parents, elders, clinics, and schools automatically.

## Capabilities Exposed via Suno Remote MCP (`/api/mcp`)

Add Suno as a Custom Remote MCP Server in Sarvam Cowork (`https://suno-voice.vercel.app/api/mcp`) with header `x-suno-code: <SUNO_ACCESS_CODE>` (or `Authorization: Bearer <SUNO_ACCESS_CODE>`):

1. `suno_classify_notice` -> Classifies incoming school, clinic, or family notes with **Sarvam Prism** (`urgent`, `family`, `school`, `care`).
2. `suno_translate_and_speak` -> Translates updates into any of **23 languages** (`hi`, `te`, `ta`, `kn`, `ml`, `bn`, `mr`, `gu`, `pa`, `od`, `en`, `as`, etc.) and generates natural **Bulbul v3** MP3 audio.
3. `suno_list_languages` -> Checks supported scripts and speech availability.

## Routine Workflow Steps

1. When a scheduled Cowork morning briefing or connector trigger receives a notice (for example, a parent-teacher meeting email from Gmail or a clinic PDF from Google Drive):
2. Call `suno_classify_notice` to detect whether the notice is time-critical (`urgent`).
3. Call `suno_translate_and_speak` with `language` set to the family member's preferred regional code (such as `te` for Telugu or `hi` for Hindi) and `includeAudio: true`.
4. Alternatively, POST directly to Suno's Cowork automation webhook (`https://suno-voice.vercel.app/api/cowork/webhook`) with `{ "message": "...", "targetLanguage": "te", "includeAudio": true }`.
5. Deliver the translated native-script text and spoken MP3 back to the Cowork digest thread or caregiver summary.
