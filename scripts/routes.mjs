import app from '../dist/server/index.js'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const root='https://suno.test'
const get=(path,opts)=>app.fetch(new Request(new URL(path,root),opts),{})
const read=async path=>(await get(path)).text()
const xml=await read('/sitemap.xml')
const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
assert.equal(urls.length,40)
assert(xml.includes('<lastmod>'+new Date().toISOString().slice(0,10)+'</lastmod>'))
assert((await read('/robots.txt')).includes(root+'/sitemap.xml'))
assert.equal((await read('/suno2026indexnow89f3c1a2d4e6b7c8.txt')).trim(),'suno2026indexnow89f3c1a2d4e6b7c8')
const titles=new Set()
let links=0
for(const url of urls){
 const html=await read(url)
 assert(html.includes('rel="canonical" href="'+url+'"'),url)
 assert.equal((html.match(/<h1>/g)||[]).length,1,url)
 const title=html.match(/<title>([^<]+)<\/title>/)[1]
 assert(!titles.has(title))
 titles.add(title)
 assert(!html.toLowerCase().includes('sample mode'),url)
 if(url===root+'/'){
  assert(html.includes('id="message"'))
  assert(html.indexOf('class="scene"')<html.indexOf('class="studio"'))
  assert(!html.includes('id="connection"'))
 }
 const names=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(names.length,new Set(names).size,url)
 for(const [,link] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(link.startsWith('#'))assert(names.includes(link.slice(1)),link)
  else if(link.startsWith('/'))assert.equal((await get(link.replaceAll('&amp;','&'))).status,200,url+' '+link)
  links++
 }
 const scripts=[...html.matchAll(/<script src="(.*?)"/g)].map(m=>m[1])
 const context=vm.createContext({})
 for(const src of scripts)new vm.Script(await read(src))
 const node=()=>({selectedIndex:0,textContent:'',value:'',dataset:{},options:[{},{},{}],classList:{toggle(){},contains(){return false}},setAttribute(){},removeAttribute(){},pause(){},focus(){},querySelector(){return node()},addEventListener(){}})
 const nodes=Object.fromEntries(names.map(name=>[name,node()]))
 const document={getElementById:id=>nodes[id]||null,body:node(),addEventListener(){},querySelector:node,querySelectorAll:()=>[]}
 Object.assign(context,{document,navigator:{},location:new URL(url+'?lang=hi'),addEventListener(){},URLSearchParams,scrollY:0,fetch:async()=>({json:async()=>({live:false})})})
 for(const src of scripts.filter(s=>!s.startsWith('/widget.js')))vm.runInContext(await read(src),context,{filename:src})
 if(url.endsWith('/playground')){
  assert.equal(nodes.lang.value,'hi')
  nodes.msg.value='Amma ela unnav'
  await nodes.make.onclick()
  assert.match(nodes.note.textContent,/Sarvam API/)
  nodes.lang.value='ur'
  nodes.lang.onchange()
  assert.equal(nodes.voice.selectedIndex,2)
  nodes.clear.onclick()
  assert.equal(nodes.msg.value,'')
  nodes.lang.value='as'
  nodes.lang.onchange()
  assert(nodes.voice.options[0].disabled&&!nodes.voice.options[1].disabled)
 }
}
assert.equal((await get('/missing')).status,404)
assert.equal((await get('/guide.html')).status,308)
assert.equal((await get('/families/')).status,308)
const versioned=(await read('/')).match(/href="(\/style.css\?v=[^"]+)"/)[1]
assert.match((await get(versioned)).headers.get('cache-control'),/immutable/)
const tag=(await get('/family.webp')).headers.get('etag')
assert.equal((await get('/family.webp',{headers:{'if-none-match':tag}})).status,304)
const css=await read('/style.css')
assert(css.includes('.suite-tabs{position:static')&&!/(?:^|[},])nav\{position:absolute/.test(css),'suite-tabs must stay in flow on mobile')
console.log(urls.length+' independent pages, '+links+' links and assets, scripts, studio examples, redirects, sitemap and caching passed.')
