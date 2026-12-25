import {mockDB,wav} from './fixture.mjs'
import assert from 'node:assert/strict'
import app from '../dist/server/index.js'
import vm from 'node:vm'
const origin='https://demo.test'
const request=(path,init)=>app.fetch(new Request(origin+path,init),{SARVAM_API_KEY:'dummy',DB:mockDB,LOCAL_RUNNER:true})
for(const path of ['/demo','/docs','/playground','/families','/developers','/privacy','/my-voice','/feedback','/site.js'])assert.equal((await request(path)).status,200)
let button,opened
const document={currentScript:{src:origin+'/widget.js',dataset:{target:'#meeting',lang:'hi'},after:b=>button=b},createElement:()=>({style:{}}),querySelector:s=>s==='#meeting'?{innerText:'Saturday at 10 am'}:null}
vm.runInNewContext(await (await request('/widget.js')).text(),{document,URL,URLSearchParams,window:{open:url=>opened=new URL(url)}})
button.onclick()
assert.equal(opened.searchParams.get('lang'),'hi');assert.equal(opened.origin,origin);assert.equal(opened.pathname,'/playground')
assert.equal(new URLSearchParams(opened.hash.slice(1)).get('text'),'Saturday at 10 am')
let calls=[]
globalThis.fetch=async(url,opt)=>{
 const path=new URL(url).pathname
 calls.push(path)
 assert.equal(opt.headers['api-subscription-key'],'dummy')
 const body=JSON.parse(opt.body)
 if(path==='/transliterate'){assert.equal(body.target_language_code,'te-IN');return Response.json({transliterated_text:'అమ్మా ఎలా ఉన్నావ్'})}
 if(path==='/translate')return Response.json({translated_text:'నమస్కారం'})
 if(path==='/v2/chat/completions')return Response.json({choices:[{message:{content:'అమ్మా'}}]})
 if(path==='/text-to-speech')return Response.json({audios:['YWJj']})
 throw Error(path)
}
for(const [source,text,expected] of [['auto','Amma ela unnav','/transliterate'],['english','Hello','/translate'],['mixed','Amma, dinner chesava?','/v2/chat/completions']]){
 calls=[]
 const body=new FormData()
 for(const [k,v] of Object.entries({source,text,language:'te'}))body.set(k,v)
 const r=await request('/api/speak',{method:'POST',body,headers:{origin}})
 assert.equal((await r.json()).audio,'YWJj')
 assert.deepEqual(calls,[expected,'/text-to-speech'])
}
console.log('Routes, widget handoff, transliteration, English and mixed-language flows passed with mock APIs.')
globalThis.fetch=async(url,opt)=>{
 const path=new URL(url).pathname
 if(path==='/speech-to-text'){
  assert.equal(opt.headers['api-subscription-key'],'dummy')
  return Response.json({transcript:'Amma, I have arrived.',language_code:'te-IN'})
 }
 if(path==='/translate'){
  const body=JSON.parse(opt.body)
  assert.equal(body.source_language_code,'te-IN');assert.equal(body.target_language_code,'hi-IN')
  return Response.json({translated_text:'माँ, मैं पहुँच गया हूँ।'})
 }
 throw Error(path)
}
const sttEn=new FormData();sttEn.set('audio',wav(),'voice.wav');sttEn.set('language','en')
const resEn=await (await request('/api/transcribe',{method:'POST',body:sttEn,headers:{origin}})).json()
assert.equal(resEn.translated,'Amma, I have arrived.');assert.equal(resEn.detected,'te-IN')
const sttHi=new FormData();sttHi.set('audio',wav(),'voice.wav');sttHi.set('language','hi')
const resHi=await (await request('/api/transcribe',{method:'POST',body:sttHi,headers:{origin}})).json()
assert.equal(resHi.translated,'माँ, मैं पहुँच गया हूँ।')
console.log('Voice-to-text transcription and translation flows passed with mock APIs.')
