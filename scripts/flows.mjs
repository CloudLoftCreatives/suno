import {mockDB} from './fixture.mjs'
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
