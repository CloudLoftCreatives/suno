const BASE = (process.env.SITE_URL || 'https://suno-voice.vercel.app').replace(/\/+$/, '')
const KEY = 'suno2026indexnow89f3c1a2d4e6b7c8'
const HOST = new URL(BASE).host

const smRes = await fetch(BASE + '/sitemap.xml')
if (!smRes.ok) throw new Error('Could not fetch live sitemap: ' + smRes.status)
const xml = await smRes.text()
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
if (!urlList.length) throw new Error('Sitemap had 0 URLs')
console.log('Loaded ' + urlList.length + ' dynamic URLs from ' + BASE + '/sitemap.xml')

const idxRes = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: BASE + '/' + KEY + '.txt',
    urlList
  })
})
console.log('IndexNow (Bing / Yandex / Naver / Seznam) status:', idxRes.status, await idxRes.text().catch(() => ''))
console.log('Google Search Console sitemap URL:', BASE + '/sitemap.xml')
