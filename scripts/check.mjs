import {wav,mockDB} from './fixture.mjs'
import app from '../dist/server/index.js'
import assert from 'node:assert/strict'
const root='https://example.com'
const call=(path,opts={},env={})=>app.fetch(new Request(root+path,opts),env)
for(const path of ['/','/app.js','/style.css','/family.webp','/widget.js'])assert.equal((await call(path)).status,200)
const html=await (await call('/playground')).text(),directory=await (await call('/languages')).text(),code=await (await call('/app.js')).text()
for(const [,id] of code.matchAll(/\$\('([^']+)'\)/g))assert(html.includes('id="'+id+'"'),id)
let rows=Function('$',code.split('let live')[0]+';return notes')(()=>({textContent:'School notice'}))
assert(rows.length===4&&rows.every(r=>typeof r==='string'&&r.length>0))
assert.equal((await (await call('/api/status')).json()).live,false)
const data=new FormData(),send=(env={},origin=root)=>call('/api/speak',{method:'POST',body:data,headers:{origin}},env),env={SARVAM_API_KEY:'test',LOCAL_RUNNER:true,DB:mockDB}
assert.equal((await send()).status,503);assert.equal((await send(env,'https://elsewhere.test')).status,403)
assert.equal((await send(env)).status,400)
data.set('text','Amma, dinner chesava?');data.set('language','te')
globalThis.fetch=async url=>Response.json(url.includes('chat')?{choices:[{message:{content:'అమ్మా ఎలా ఉన్నావు?'}}]}:url.includes('/voices/')?{audio_b64:'cloned'}:{audios:['standard']})
assert.equal((await (await send(env)).json()).audio,'standard')
data.set('sample',wav(),'sample.wav')
assert.equal((await send(env)).status,400)
data.set('consent','yes')
assert.equal((await (await send(env)).json()).audio,'cloned')
globalThis.fetch=async()=>new Response('',{status:402})
assert.match((await (await send(env)).json()).error,/credits/)
console.log('Routes, controls, examples, mocked speech and consent tests passed.')
const codes=[...directory.matchAll(/data-lang="(\w+)"/g)].map(m=>m[1])
assert.equal(new Set(codes).size,23)
assert.deepEqual([...html.split('id="lang"')[1].split('</select>')[0].matchAll(/<option value="([a-z]+)">/g)].map(m=>m[1]),codes)
data.delete('sample')
for(const [i,c] of codes.entries()){
 data.set('language',c)
 globalThis.fetch=async(url,{body})=>{
 if(url.endsWith('/translate')){
 assert.equal(JSON.parse(body).target_language_code,c+'-IN')
 return Response.json({translated_text:'text'})
 }
 if(url.includes('chat'))return Response.json({choices:[{message:{content:'text'}}]})
 if(url.includes('voices/'))return Response.json({audio_b64:'cloned'})
 assert.equal(JSON.parse(body).language_code,c+'-IN')
 return Response.json({audios:['standard']})
 }
 data.set('mode','text')
 assert.deepEqual(await (await send(env)).json(),{translated:'text'})
 data.delete('mode')
 assert.equal((await (await send(env)).json()).audio,i<11?'standard':undefined)
 data.set('sample',wav(),'sample.wav')
 assert.equal((await send(env)).status,i<12?200:400)
 data.delete('sample')
}
console.log('23 translation, 11 standard and 12 personal voice options checked.')
