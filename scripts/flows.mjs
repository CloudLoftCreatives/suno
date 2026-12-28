import {mockDB,wav} from './fixture.mjs'
import assert from 'node:assert/strict'
import app from '../dist/server/index.js'
import vm from 'node:vm'
const origin='https://demo.test'
const request=(path,init)=>app.fetch(new Request(origin+path,init),{SARVAM_API_KEY:'dummy',DB:mockDB,LOCAL_RUNNER:true})
for(const path of ['/docs','/playground','/families','/developers','/privacy','/my-voice','/feedback','/site.js'])assert.equal((await request(path)).status,200)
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

// Dictate, Prism, Embeddings Search, Document AI, Document Translation, Dubbing, and Voice Agent mock flows
globalThis.fetch=async(url,opt)=>{
 const u=new URL(url),path=u.pathname
 if(path==='/v2/dictate')return Response.json({text:'Amma take medicine at eight PM',language_code:'en-IN'})
 if(path==='/translate')return Response.json({translated_text:'అమ్మా రాత్రి 8 గంటలకు మందు వేసుకో'})
 if(path==='/v2/systemone')return Response.json({answers:{urgent:{noul:0.82},category:{choice:'care',confidence:0.91}}})
 if(path==='/v2/embeddings')return Response.json({data:[{embedding:[1,0]},{embedding:[0.92,0.1]},{embedding:[0.2,0.9]}]})
 if(path==='/doc-ai/v1/job/upload'){const b=JSON.parse(opt.body);if(b.filename==='photo.png')assert.equal(b.content_type,'image/png');return Response.json({upload_id:'upl_1',url:'https://storage.test/doc.pdf'})}
 if(url.startsWith('https://storage.test/'))return new Response('',{status:200})
 if(path==='/doc-ai/v1/job/parse')return Response.json({job_id:'job_doc1',status:'pending'})
 if(path==='/doc-ai/v1/job/job_doc1/status')return Response.json({status:'completed'})
 if(path==='/doc-ai/v1/job/job_doc1/results')return Response.json({pages:[{blocks:[{text:'School meeting Saturday 10 AM'}]}]})
 if(path==='/translate/document/jobs')return Response.json({job_id:'job_tr1',upload_url:'https://storage.test/tr.pdf'})
 if(path==='/translate/document/jobs/job_tr1/start')return Response.json({ok:true})
 if(path==='/translate/document/jobs/job_tr1/live-status')return Response.json({translations:[{target_language_code:'hi-IN',state:'Completed'}]})
 if(path==='/translate/document/jobs/job_tr1/export/status')return Response.json({exports:[{target_language_code:'hi-IN',export_state:'Completed',download_url:'https://storage.test/out.pdf'}]})
 if(path==='/dubbing/jobs')return Response.json({data:{job_id:'job_dub1',upload_url:'https://storage.test/clip.mp4'}})
 if(path==='/dubbing/jobs/job_dub1/start')return Response.json({ok:true})
 if(path==='/dubbing/jobs/job_dub1/live-status')return Response.json({data:{status:'completed',progress:100,current_step_label:'Done'}})
 if(path==='/dubbing/jobs/job_dub1/export-status')return Response.json({data:{exports:[{export_type:'video',target_language:'te-IN',status:'completed',download_url:'https://storage.test/dub.mp4'}]}})
 if(path==='/v2/chat/completions')return Response.json({choices:[{message:{content:'శనివారం ఉదయం 10 గంటలకు మీటింగ్ ఉంది.'}}]})
 if(path==='/text-to-speech')return Response.json({audios:['YWJj']})
 throw Error(url)
}
const dicFd=new FormData();dicFd.set('audio',wav(),'d.wav');dicFd.set('language','te');dicFd.set('dictate','yes')
const dicRes=await request('/api/transcribe',{method:'POST',body:dicFd,headers:{origin}})
assert.equal(dicRes.headers.get('X-Suno-Pipeline'),'dictate-v1 -> sarvam-105b')
assert.equal((await dicRes.json()).translated,'శనివారం ఉదయం 10 గంటలకు మీటింగ్ ఉంది.')

const clsRes=await (await request('/api/classify',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({text:'Take medicine urgently'})})).json()
assert.equal(clsRes.urgent,true);assert.equal(clsRes.category,'care')

const srchRes=await (await request('/api/search',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({query:'medicine',items:[{id:'1',text:'Evening tablet'},{id:'2',text:'School bus'}]})})).json()
assert.equal(srchRes.matches[0].id,'1')

const docFd=new FormData();docFd.set('file',new Blob(['%PDF-1.4 sample '.repeat(8)],{type:'application/pdf'}),'notice.pdf');docFd.set('language','en')
const docJob=await (await request('/api/doc-parse',{method:'POST',body:docFd,headers:{origin}})).json()
assert.equal(docJob.jobId,'job_doc1')
const docDone=await (await request('/api/doc-parse?jobId=job_doc1',{method:'GET',headers:{origin}})).json()
assert.match(docDone.text,/School meeting/)
const pngFd=new FormData();pngFd.set('file',new Blob(['pngbytes'.repeat(10)]), 'photo.png');pngFd.set('language','en')
assert.equal((await request('/api/doc-parse',{method:'POST',body:pngFd,headers:{origin}})).status,202)

const trFd=new FormData();trFd.set('file',new Blob(['School notice text'],{type:'text/plain'}),'notice.txt');trFd.set('sourceLang','en');trFd.set('targetLang','hi')
const trJob=await (await request('/api/doc-translate',{method:'POST',body:trFd,headers:{origin}})).json()
assert.equal(trJob.jobId,'job_tr1')
const trDone=await (await request('/api/doc-translate?jobId=job_tr1&lang=hi',{method:'GET',headers:{origin}})).json()
assert.equal(trDone.downloadUrl,'https://storage.test/out.pdf')

const dubFd=new FormData();dubFd.set('file',new Blob(['fake-video-bytes'.repeat(10)],{type:'video/mp4'}),'clip.mp4');dubFd.set('sourceLang','en');dubFd.set('targetLang','te')
const dubJob=await (await request('/api/dub',{method:'POST',body:dubFd,headers:{origin}})).json()
assert.equal(dubJob.jobId,'job_dub1')
const dubDone=await (await request('/api/dub?jobId=job_dub1',{method:'GET',headers:{origin}})).json()
assert.equal(dubDone.exports[0].url,'https://storage.test/dub.mp4')

const agFd=new FormData();agFd.set('text','When is school meeting?');agFd.set('language','te')
const agRes=await (await request('/api/agent',{method:'POST',body:agFd,headers:{origin}})).json()
assert.equal(agRes.audio,'YWJj')
const badAgFd=new FormData();badAgFd.set('text','Hello');badAgFd.set('language','te');badAgFd.set('history','{bad-json')
assert.equal((await request('/api/agent',{method:'POST',body:badAgFd,headers:{origin}})).status,400)

// Sarvam Cowork Remote MCP + Webhook integration flows
const mcpInit=await (await request('/api/mcp',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'initialize'})})).json()
assert.equal(mcpInit.result.serverInfo.name,'suno-voice-cowork-mcp')
const mcpList=await (await request('/api/mcp',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:2,method:'tools/list'})})).json()
assert.equal(mcpList.result.tools.length,3)
const mcpCall=await (await request('/api/mcp',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:3,method:'tools/call',params:{name:'suno_translate_and_speak',arguments:{text:'Dinner ready',language:'te',includeAudio:true}}})})).json()
const mcpOut=JSON.parse(mcpCall.result.content[0].text)
assert.equal(mcpOut.translated,'శనివారం ఉదయం 10 గంటలకు మీటింగ్ ఉంది.');assert.equal(mcpOut.audio,'YWJj')
const cwRes=await (await request('/api/cowork/webhook',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify({message:'Take medicine tonight',targetLanguage:'te'})})).json()
assert.equal(cwRes.coworkReady,true);assert.equal(cwRes.urgent,true);assert.equal(cwRes.audio,'YWJj')

// 1,000-char safe limit & multi-chunk voices/clone support
let cloneCalls=[],cloneRefs=[]
globalThis.fetch=async(url,opt)=>{
 const p=new URL(url).pathname
 if(p==='/voices/clone'){
  cloneCalls.push(opt.body.get('text'))
  cloneRefs.push(opt.body.get('ref_audio'))
  return Response.json({audio_b64:Buffer.from('mp3part').toString('base64')})
 }
 if(p==='/text-to-speech'){
  assert(JSON.parse(opt.body).text.length<=2400)
  return Response.json({audios:['YWJj']})
 }
 if(p==='/v2/chat/completions')return Response.json({choices:[{message:{content:('hello world ').repeat(110).trim()}}]})
 throw Error(url)
}
const longStd=new FormData();longStd.set('text','word '.repeat(199)+'x');longStd.set('language','te');longStd.set('source','ready')
assert.equal((await request('/api/speak',{method:'POST',body:longStd,headers:{origin}})).status,200)
const tooLong=new FormData();tooLong.set('text','a'.repeat(1001));tooLong.set('language','te');tooLong.set('source','ready')
assert.equal((await request('/api/speak',{method:'POST',body:tooLong,headers:{origin}})).status,400)
const longClone=new FormData();longClone.set('text','word '.repeat(180));longClone.set('language','te');longClone.set('sample',wav(17),'sample.wav');longClone.set('consent','yes')
const cloneRes=await request('/api/speak',{method:'POST',body:longClone,headers:{origin}})
assert.equal(cloneRes.status,200)
assert(cloneCalls.length>=2&&cloneCalls.every(c=>c.length<=950))
assert.equal(cloneRefs[0].size,44+16000*2*14)
const refDv=new DataView(await cloneRefs[0].arrayBuffer())
assert.equal(refDv.getUint32(4,true),cloneRefs[0].size-8)
assert.equal(refDv.getUint32(40,true),16000*2*14)
assert.equal(Buffer.from((await cloneRes.json()).audio,'base64').toString(),'mp3part'.repeat(cloneCalls.length))
// Switching target language on Hindi and code-mixed Telugu inputs uses native source language code
let seenSrc=[]
globalThis.fetch=async(url,opt)=>{
 const p=new URL(url).pathname
 if(p==='/v2/chat/completions')return Response.json({error:{message:'fallback'}},{status:500})
 if(p==='/translate'){seenSrc.push(JSON.parse(opt.body).source_language_code);return Response.json({translated_text:'മലയാളം'})}
 if(p==='/text-to-speech')return Response.json({audios:['YWJj']})
 throw Error(url)
}
for(const txt of ['नमस्ते आप कैसे हैं','అమ్మా phone తీయ్']){
 const fd=new FormData();fd.set('text',txt);fd.set('language','ml')
 assert.equal((await request('/api/speak',{method:'POST',body:fd,headers:{origin}})).status,200)
}
assert.deepEqual(seenSrc,['hi-IN','te-IN'])
// History spoken audio preservation, Reuse audio, Regenerate, and uncropped play button CSS
const appJs=await (await request('/app.js')).text(),styleCss=await (await request('/style.css')).text()
assert.match(styleCss,/\.suno-ap\{[^}]*padding:8px;overflow:visible/)
assert.match(styleCss,/\.ap-play\{[^}]*-webkit-appearance:none;appearance:none;[^}]*border-radius:50%;[^}]*overflow:visible/)
assert(!/\.ap-play(?::hover)?\{[^}]*(?:filter:|transform:\s*scale)/.test(styleCss))
const store=new Map(),histMock=new Map()
const els=new Map(),createdBtns=[]
const mkEl=id=>{const ch=[];return {id,value:'',textContent:'',innerHTML:'',hidden:false,disabled:false,style:{},options:[],children:ch,className:'',dataset:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},getAttribute(){return null},removeAttribute(){},addEventListener(){},removeEventListener(){},append(...n){ch.push(...n)},focus(){},scrollIntoView(){},querySelector(){return null},select(){},load(){},pause(){},play(){return Promise.resolve()},dispatchEvent(){}}}
const getEl=id=>{if(!els.has(id))els.set(id,mkEl(id));return els.get(id)}
getEl('lang').options=[{value:'en',textContent:'English'},{value:'te',textContent:'Telugu · తెలుగు'},{value:'ml',textContent:'Malayalam · മലയാളം'}]
getEl('voice').options=[{value:'sarvam:shubh',textContent:'Shubh'},{value:'own',textContent:'My voice'},{value:'text',textContent:'Text'}]
const appCtx={window:{},document:{getElementById:getEl,createElement(tag){const el=mkEl(tag);if(tag==='button')createdBtns.push(el);return el},querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){}},location:{pathname:'/playground',search:'',hash:'',assign(){}},history:{replaceState(){}},navigator:{},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},URLSearchParams,params:new URLSearchParams(),fetch:async()=>({json:async()=>({locked:false,live:true})}),URL:{createObjectURL:b=>'blob:test-'+(b?.size||0),revokeObjectURL(){}},Event:class{constructor(t){this.type=t}},Blob,FormData,File,indexedDB:{open(){const req={};queueMicrotask(()=>{req.onsuccess?.()});return Object.assign(req,{result:{createObjectStore(){},close(){},transaction:()=>({objectStore:()=>({put:(v,k)=>histMock.set(k,v),delete:k=>histMock.delete(k),clear:()=>histMock.clear(),getAllKeys:()=>({result:[...histMock.keys()]}),getAll:()=>({result:[...histMock.values()]})}),set oncomplete(fn){queueMicrotask(()=>fn?.())},onabort:null})}})}}}
appCtx.$=getEl;appCtx.addEventListener=()=>{};appCtx.getPref=()=>null;appCtx.storePref=()=>{};appCtx.tr=()=>''
appCtx.setTimeout=()=>0;appCtx.clearTimeout=()=>{};appCtx.setInterval=()=>0;appCtx.clearInterval=()=>{}
vm.runInNewContext(appJs+'\nthis.__test={addTurn,loadTurnIntoComposer,turns,setRecorded:w=>{recordedWav=w},getState:()=>({mode,recordedWav,lang:$("lang").value,pendingVersionFromId,transcribedOut})}',appCtx)
const spokenWav=wav(2),outMp3=new Blob(['mp3'],{type:'audio/mpeg'})
appCtx.__test.setRecorded(spokenWav)
const savedTurn=appCtx.__test.addTurn('voice-in','te','నమస్కారం',outMp3,null,'Hello')
await new Promise(r=>setTimeout(r,20))
assert.equal(savedTurn.sourceAudioBlob,spokenWav)
assert.equal(savedTurn.hasSourceAudio,true)
assert.equal(histMock.get('src:'+savedTurn.id).type,'audio/wav')
assert(createdBtns.some(b=>b.textContent==='Reuse audio'))
assert(createdBtns.some(b=>b.textContent==='Regenerate'))
appCtx.__test.setRecorded(null)
appCtx.__test.loadTurnIntoComposer(savedTurn,false)
const reused=appCtx.__test.getState()
assert.equal(reused.mode,'speak')
assert.equal(reused.recordedWav,spokenWav)
assert.equal(reused.lang,'te')
assert.equal(reused.pendingVersionFromId,savedTurn.id)
assert.equal(getEl('sttDock').hidden,false)
assert.match(getEl('note').textContent,/Old spoken audio loaded/)
const v2=appCtx.__test.addTurn('voice-in','te','నమస్కారం',new Blob(['mp3-v2'],{type:'audio/mpeg'}),null,'Hello')
assert.equal(appCtx.__test.turns.length,2)
assert.notEqual(v2.id,savedTurn.id)
console.log('Dictate, Prism, Embeddings Search, Document AI, Doc Translate, Dubbing, Voice Agent and Cowork MCP flows passed.')
