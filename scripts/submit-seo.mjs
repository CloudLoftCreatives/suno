const targets = (process.env.SITE_URL || 'https://suno.digitpatrox.com,https://suno-voice.vercel.app')
  .split(',')
  .map(s => s.trim().replace(/\/+$/, ''))
  .filter(Boolean)
const KEY = 'suno2026indexnow89f3c1a2d4e6b7c8'

for (const BASE of targets) {
  const HOST = new URL(BASE).host
  let smRes
  try { smRes = await fetch(BASE + '/sitemap.xml', { signal: AbortSignal.timeout(8000) }) } catch { smRes = null }
  if (!smRes?.ok) {
    console.log('Skipping ' + BASE + ' (not reachable / not yet verified)')
    continue
  }
  const xml = await smRes.text()
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
  if (!urlList.length || !xml.includes('<urlset')) {
    console.log('Skipping ' + BASE + ' (invalid sitemap)')
    continue
  }
  const keyRes = await fetch(BASE + '/' + KEY + '.txt', { signal: AbortSignal.timeout(8000) }).catch(() => null)
  if (!keyRes?.ok || (await keyRes.text()).trim() !== KEY) {
    console.log('Skipping ' + BASE + ' (IndexNow key not live on host)')
    continue
  }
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
  console.log('IndexNow (' + HOST + ') status:', idxRes.status, await idxRes.text().catch(() => ''))
  console.log('Google Search Console sitemap URL:', BASE + '/sitemap.xml')
}
