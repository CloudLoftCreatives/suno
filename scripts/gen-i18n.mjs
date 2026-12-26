import { writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { pages } from './pages.mjs'

const KEY = process.env.SARVAM_API_KEY?.trim()
if (!KEY) {
 console.error('SARVAM_API_KEY missing')
 process.exit(1)
}

const TARGET_LANGS = ['bn', 'gu', 'hi', 'kn', 'ml', 'mr', 'od', 'pa', 'ta', 'te', 'as', 'brx', 'doi', 'ks', 'kok', 'mai', 'mni', 'ne', 'sa', 'sat', 'sd', 'ur']
const SKIP_TAGS = new Set(['script', 'style', 'pre', 'code', 'svg', 'title'])
const LANG_SEL_IDS = new Set(['uiLang', 'lang', 'promptLang', 'docAiSrc', 'docAiDst', 'docTrSrc', 'docTrDst', 'dubSrc', 'dubDst', 'agentLang'])
const EXTRA_UI_STRINGS = [
 'Message history', 'View', 'Hide', 'Find', 'All', 'All dates', 'Today', 'Last 7 days', 'Clear all',
 'Typed', 'Spoken', 'Audio', 'Text', 'Urgent',
 'Audio already created', 'Create another audio', 'View audio →', 'Share text', 'Copied ✓', '✓',
 'Use', 'Selected', 'Rename', 'Delete', 'Save', 'Cancel',
 'Delete saved voice?', 'Delete', 'Remove from this browser?',
 'No messages match this filter or search.', 'No saved text translations yet.', 'No saved audio messages yet.',
 'Tap Play on the guide player above to listen.', 'Record your message first.', 'Write your message first.',
 'Please enter an access code.', 'Invalid access code. Please try again.',
 'Enter your access code once to unlock for 30 minutes.', 'Access key expires in',
 'Previous', 'Next', 'Page', 'of',
 'Shubh (Default)', 'Priya (Female)', 'Ritu (Female)', 'Ishita (Female)', 'Kabir (Male)', 'Anand (Male)',
 'Clone your own voice', 'Clone another voice', 'Sarvam AI voices', 'My voice',
 'Standard voice · My voice · Text', 'My voice · Text', 'Text only',
 'Family', 'School', 'Elder care', 'Urgent · family', 'Urgent · school', 'Urgent · care',
 'Notice extracted, classified, and spoken.', 'Reply shown above (text language).',
 'Reply spoken.', 'Reply spoken via Sarvam Realtime WebSocket.', 'Reply spoken in your cloned voice.',
 'Talking… tap Stop when done.', 'Speaking…', 'Recording…', 'Ready. Tap Record voice.',
 'Ready. Tap Record voice to add a new voice, or manage saved voices below.',
 'Step 1: Tick the consent box above to unlock recording.',
 '0.5× (Slow)', 'Playback speed', 'Back to messages'
]

function collectStrings() {
 const out = new Set(EXTRA_UI_STRINGS)
 for (const html of Object.values(pages)) {
  const body = html.split(/<body[^>]*>/i)[1]?.split(/<\/body>/i)[0] || ''
  let skipDepth = 0
  const stack = []
  const re = /(<[^>]+>)|([^<]+)/g
  let m
  while ((m = re.exec(body))) {
   if (m[1]) {
    const tag = m[1]
    const ph = tag.match(/\bplaceholder="([^"]+)"/i)
    if (ph && !skipDepth && /[A-Za-z]{2,}/.test(ph[1])) out.add(ph[1])
    if (/^<!|^<\//.test(tag)) {
     const popped = stack.pop()
     if (popped?.skip) skipDepth--
    } else if (!tag.endsWith('/>')) {
     const name = tag.match(/^<\s*([a-z0-9-]+)/i)?.[1]?.toLowerCase() || ''
     const id = tag.match(/\bid="([^"]+)"/i)?.[1] || ''
     const isLangSpan = (name === 'h3' || name === 'span') && /\blang="/.test(tag)
     const selfClose = ['meta', 'link', 'img', 'br', 'hr', 'input', 'progress'].includes(name)
     const shouldSkip = SKIP_TAGS.has(name) || LANG_SEL_IDS.has(id) || id === 'promptText' || isLangSpan
     if (!selfClose) {
      stack.push({ name, skip: shouldSkip })
      if (shouldSkip) skipDepth++
     }
    }
   } else if (m[2] && !skipDepth) {
    const raw = m[2].replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
    const clean = raw.replace(/^\/\s+/, '').trim()
    if (clean && /[A-Za-z]{2,}/.test(clean) && !/^(Suno|Skip to content|© \d+ Suno|https?:\/\/\S+|suno\.digitpatrox\.com)$/i.test(clean)) {
     out.add(clean)
    }
   }
  }
 }
 return [...out]
}

async function translateRaw(text, targetLang) {
 for (let attempt = 0; attempt < 6; attempt++) {
  try {
   const r = await fetch('https://api.sarvam.ai/translate', {
    method: 'POST',
    headers: { 'api-subscription-key': KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
     input: text,
     source_language_code: 'en-IN',
     target_language_code: targetLang + '-IN',
     model: 'sarvam-translate:v1',
     mode: 'formal'
    }),
    signal: AbortSignal.timeout(20000)
   })
   if (r.ok) {
    const d = await r.json()
    return (d.translated_text || '').replaceAll('\u2014', '-')
   }
   if (r.status === 429 || r.status >= 500) {
    await new Promise(ok => setTimeout(ok, 1000 * (attempt + 1)))
    continue
   }
   throw new Error(targetLang + ' HTTP ' + r.status)
  } catch (e) {
   if (attempt === 5) throw e
   await new Promise(ok => setTimeout(ok, 800 * (attempt + 1)))
  }
 }
 throw new Error(targetLang + ' retries exhausted')
}

async function translateBatch(items, targetLang) {
 if (!items.length) return []
 if (items.length === 1) {
  const res = await translateRaw(items[0], targetLang)
  return [res.replace(/\n+/g, ' ').trim() || items[0]]
 }
 const tagged = items.map((s, i) => '[[' + i + ']] ' + s).join('\n')
 const res = await translateRaw(tagged, targetLang)
 const out = new Array(items.length).fill('')
 for (const m of String(res || '').matchAll(/\[\[\s*(\d+)\s*\]\]\s*([\s\S]*?)(?=\[\[\s*\d+\s*\]\]|$)/g)) {
  const idx = Number(m[1])
  if (idx >= 0 && idx < items.length) out[idx] = m[2].replace(/\s+/g, ' ').trim()
 }
 const missing = []
 for (let i = 0; i < items.length; i++) if (!out[i]) missing.push(i)
 if (missing.length && missing.length < items.length) {
  const fixed = await Promise.all(missing.map(idx => translateRaw(items[idx], targetLang)))
  missing.forEach((idx, k) => { out[idx] = (fixed[k] || '').replace(/\n+/g, ' ').trim() || items[idx] })
  return out
 }
 if (missing.length === items.length) {
  const mid = Math.ceil(items.length / 2)
  return [...await translateBatch(items.slice(0, mid), targetLang), ...await translateBatch(items.slice(mid), targetLang)]
 }
 return out
}

mkdirSync('public/i18n', { recursive: true })
const phrases = collectStrings()
console.log('Total unique UI strings:', phrases.length)

function makeChunks(list) {
 const chunks = []
 let cur = [], curLen = 0
 for (const s of list) {
  if (cur.length >= 22 || (cur.length && curLen + s.length + 8 > 1400)) {
   chunks.push(cur); cur = []; curLen = 0
  }
  cur.push(s); curLen += s.length + 8
 }
 if (cur.length) chunks.push(cur)
 return chunks
}

const chunks = makeChunks(phrases)
console.log('Batches per language:', chunks.length)

async function buildLang(lang) {
 const outFile = 'public/i18n/' + lang + '.json'
 if (existsSync(outFile)) {
  console.log('Skip existing', lang)
  return
 }
 const map = {}
 for (let i = 0; i < chunks.length; i += 2) {
  const group = chunks.slice(i, i + 2)
  const results = await Promise.all(group.map(c => translateBatch(c, lang)))
  group.forEach((c, idx) => c.forEach((src, j) => { map[src] = results[idx][j] || src }))
 }
 writeFileSync(outFile, JSON.stringify(map), 'utf8')
 console.log('Wrote', outFile, Object.keys(map).length)
}

for (let i = 0; i < TARGET_LANGS.length; i += 3) {
 await Promise.all(TARGET_LANGS.slice(i, i + 3).map(buildLang))
}
console.log('ALL_22_I18N_PACKS_DONE')
