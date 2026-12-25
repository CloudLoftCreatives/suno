const notes=[
 'Amma, did you eat dinner? Call me when you are free.',
 'I have reached Bengaluru safely. I will call you tomorrow morning.',
 'Please take your evening medicine after dinner and drink warm water.',
 'The parent teacher meeting is on Saturday at 10 am in Room 4.'
]
let live=false,epoch=0,mp3,pending
const langIndex={'bn':1,'en':2,'gu':3,'hi':4,'kn':5,'ml':6,'mr':7,'od':8,'pa':9,'ta':10,'te':11,'as':12,'brx':13,'doi':14,'ks':15,'kok':16,'mai':17,'mni':18,'ne':19,'sa':20,'sat':21,'sd':22,'ur':23}
const requested=params.get('lang')||getPref('lang')
$('lang').value=Object.hasOwn(langIndex,requested)?requested:'te'
function choose(){
 const v=$('voice'),i=langIndex[$('lang').value]
 v.options[0].disabled=i>11
 v.options[1].disabled=i>12
 v.selectedIndex=i>12?2:i===12?(clip?1:2):clip&&v.selectedIndex===1?1:0
 refresh()
}
$('copyText').onclick=async()=>{try{await navigator.clipboard.writeText($('spoken').textContent);$('copyText').textContent='Copied ✓';setTimeout(()=>{$('copyText').textContent='Copy'},2000);$('note').textContent='Copied.'}catch{$('note').textContent='Select the translation above to copy.'}}

const threadUrls=[],turns=[]
function addTurn(kind,sourceText,targetText,pipeline,audioBlob){
 if(typeof document.createElement!=='function'||typeof $('threadList')?.append!=='function')return
 const sig=kind+'|'+sourceText+'|'+targetText
 if(turns[0]?.sig===sig)return
 turns.unshift({kind,sourceText,targetText,pipeline,audioBlob,sig})
 if(turns.length<2){$('thread').hidden=true;return}
 $('threadList').textContent=''
 for(const t of turns.slice(0,10)){
  const item=document.createElement('div')
  item.className='turn '+t.kind
  const meta=document.createElement('small')
  meta.textContent=(t.kind==='voice-in'?'Voice -> Text':'Text -> Voice')+(t.pipeline?' · '+t.pipeline:'')
  const dst=document.createElement('p')
  dst.className='turn-dst';dst.dir='auto';dst.textContent=t.targetText
  item.append(meta,dst)
  if(t.audioBlob){
   const u=URL.createObjectURL(t.audioBlob);threadUrls.push(u)
   const au=document.createElement('audio');au.controls=true;au.src=u
   item.append(au)
  }
  $('threadList').append(item)
 }
 $('thread').hidden=false
}
$('clearThread').onclick=()=>{
 while(threadUrls.length)URL.revokeObjectURL(threadUrls.pop())
 turns.length=0
 $('threadList').textContent=''
 $('thread').hidden=true
}
function showTranslation(text,lang,label='Translation',pipeline=''){
 $('resultLabel').textContent=label
 if(pipeline){$('pipelineTag').textContent=pipeline;$('pipelineTag').hidden=false}
 else{$('pipelineTag').textContent='';$('pipelineTag').hidden=true}
 $('spoken').textContent=text
 $('spoken').lang=lang==='od'?'or':lang
 $('waText').href='https://wa.me/?text='+encodeURIComponent(text)
 $('result').hidden=false
 $('result').focus()
}
function makeLabel(){
 return $('voice').selectedIndex===2?'Translate':'Create voice ▶'
}
function refresh(){
 pending?.abort();$('cancel').hidden=true;$('shareTip').hidden=true;epoch++;$('make').disabled=false;$('make').textContent=makeLabel()
 $('manageVoice').hidden=$('voice').selectedIndex!==1
 $('resultLabel').textContent='Translation'
 $('result').hidden=$('player').hidden=true;$('audio').pause();$('audio').removeAttribute('src')
 if(mp3)URL.revokeObjectURL(mp3)
 $('share').onclick=null;$('save').removeAttribute('href')
 $('count').textContent=$('msg').value.length+' / 500'
 $('note').textContent=live?($('access').hidden||$('pass').value.trim()?'Ready · Type or tap 🎙 Speak.':'Enter access code above, then type or tap 🎙 Speak.'):'Live speech requires SARVAM_API_KEY on the server.'
 document.querySelectorAll('[data-msg]').forEach(b=>{let state=notes[b.dataset.msg]===$('msg').value;b.classList.toggle('chosen',state);b.setAttribute('aria-pressed',state)})
}
function input(str){$('msg').value=str.slice(0,500);refresh()}
input(params.get('example')==='amma'?'Amma ela unnav':notes[0])
const hash=new URLSearchParams(location.hash.slice(1))
const fromWidget=hash.get('text')
if(fromWidget){input(fromWidget);history.replaceState(null,'',location.pathname+location.search)}
fetch('/api/status').then(r=>r.json()).then(v=>{
 $('access').hidden=!v.locked;live=v.live
 refresh()
 if(live&&(fromWidget||params.get('example')==='amma')&&(!v.locked||$('pass').value.trim()))$('make').click()
}).catch(()=>{$('note').textContent='Unable to reach server. Please check your connection.'})
document.querySelectorAll('[data-msg]').forEach(b=>b.onclick=()=>{$('format').value='auto';const sum=document.querySelector('.advanced summary');if(sum)sum.textContent='Input · Automatic';input(notes[b.dataset.msg])})
$('pass').oninput=()=>{if($('pass').value.trim())$('note').textContent='Ready · Type or tap 🎙 Speak.'}

$('msg').oninput=refresh;$('lang').onchange=()=>{storePref('lang',$('lang').value);choose()}
$('clear').onclick=()=>{if(sttUrl)URL.revokeObjectURL(sttUrl);sttUrl=null;$('sttPreview').pause();$('sttPreview').removeAttribute('src');$('sttPreview').hidden=true;input('');$('msg').focus()}
$('make').onclick=async()=>{
 let msg=$('msg').value.trim(),lang=$('lang').value,own=$('voice').selectedIndex===1
 if(!msg){$('msg').focus();$('note').textContent='Type a message first.';return}
 if(!live){$('note').textContent='Live speech requires SARVAM_API_KEY on the server.';return}
 if(!$('access').hidden&&!$('pass').value.trim()){$('pass').focus();$('note').textContent='Enter your access code above.';return}
 if(own&&!clip){$('modal').showModal();return}
 const seq=++epoch
 $('make').disabled=true;$('note').textContent='Translating and generating voice…'
 const data=new FormData();data.set('text',msg);data.set('source',$('format').value);data.set('language',lang)
 if($('voice').selectedIndex===2)data.set('mode','text')
 if(own&&!$('consent').checked){$('modal').showModal();$('make').disabled=false;return}
 if(own){data.set('sample',clip,'sample.wav');data.set('consent','yes')}
 try{
 pending=new AbortController();$('cancel').hidden=false;const r=await fetch('/api/speak',{method:'POST',headers:$('access').hidden?{}:{'x-suno-code':$('pass').value.trim()},body:data,signal:pending.signal}),v=await r.json()
 if(seq!==epoch)return
 if(r.status===401){$('pass').value='';$('pass').focus()}
 if(!r.ok)throw Error(v.error||'Please try again.')
 if(!v.audio){showTranslation(v.translated,lang,'Translation',r.headers?.get('x-suno-pipeline')||'');addTurn('text-out',msg,v.translated,r.headers?.get('x-suno-pipeline'));$('note').textContent='Translation ready.';return}
 const file=new File([Uint8Array.from(atob(v.audio),a=>a.charCodeAt(0))],'suno-ai-voice.mp3',{type:'audio/mpeg'})
 if(mp3)URL.revokeObjectURL(mp3)
 mp3=URL.createObjectURL(file)
 $('audio').src=$('save').href=mp3;$('audio').playbackRate=Number($('rate').value)
 const pipe=r.headers?.get('x-suno-pipeline')||''
 showTranslation(v.translated,lang,'Translation',pipe);$('player').hidden=false;$('audio').play?.()?.catch(()=>{})
 addTurn('text-out',msg,v.translated,pipe,file)
 $('shareTip').hidden=true;$('share').hidden=false
 $('share').onclick=async()=>{
  if(navigator.canShare?.({files:[file]})){
   try{await navigator.share({files:[file],title:'Suno AI voice message'});return}
   catch(e){if(e.name==='AbortError')return}
  }
  $('save').click()
  $('note').textContent='MP3 downloaded. Attach it in WhatsApp.'
 }
 $('note').textContent='Voice ready.'
 }catch(e){if(seq===epoch)$('note').textContent=e.message}finally{if(seq===epoch){$('make').disabled=false;$('cancel').hidden=true}}
}
$('rate').onchange=()=>$('audio').playbackRate=Number($('rate').value)

$('voice').onchange=()=>{refresh();if($('voice').selectedIndex===1&&!clip)$('modal').showModal()}
$('manageVoice').onclick=()=>$('modal').showModal()
$('modal').querySelector('.close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{stop();if(!clip&&$('voice').selectedIndex===1)choose()}

$('format').onchange=()=>{
 const sum=document.querySelector('.advanced summary')
 if(sum)sum.textContent='Input · '+$('format').selectedOptions[0].textContent.split(' · ')[0]
 refresh()
}
$('cancel').onclick=()=>{refresh();$('note').textContent='Stopped waiting. A request already sent may still finish.'}
$('shareText').hidden=!navigator.share
$('shareText').onclick=async()=>{
 try{await navigator.share({text:$('spoken').textContent})}catch(e){if(e.name!=='AbortError')$('note').textContent='Copy the translation to share it manually.'}
}
$('msg').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('make').click()}

let sttMedia,sttTimer,sttUrl
function stopStt(){
 clearInterval(sttTimer)
 $('sttStop').hidden=true;$('sttProgress').hidden=true
 if(sttMedia?.state==='recording')sttMedia.stop()
 sttMedia?.stream.getTracks().forEach(t=>t.stop())
}
async function encodeSpeechWav(blob){
 const ctx=new AudioContext()
 let decoded
 try{decoded=await ctx.decodeAudioData(await blob.arrayBuffer())}finally{await ctx.close()}
 if(decoded.duration<1)throw Error('short')
 const maxDur=Math.min(decoded.duration,25),rate=16000
 let buf=decoded
 if(typeof OfflineAudioContext==='function'&&decoded.sampleRate!==rate){
  const off=new OfflineAudioContext(1,Math.ceil(maxDur*rate),rate)
  const src=off.createBufferSource();src.buffer=decoded;src.connect(off.destination);src.start(0,0,maxDur)
  buf=await off.startRendering()
 }
 const sRate=buf.sampleRate,samples=buf.getChannelData(0).slice(0,Math.floor(sRate*25))
 const bytes=new ArrayBuffer(44+samples.length*2),view=new DataView(bytes)
 const tag=(at,s)=>[...s].forEach((x,i)=>view.setUint8(at+i,x.charCodeAt()))
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [at,n] of [[4,bytes.byteLength-8],[16,16],[24,sRate],[28,sRate*2],[40,bytes.byteLength-44]])view.setUint32(at,n,true)
 for(const [at,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(at,n,true)
 samples.forEach((x,i)=>view.setInt16(44+i*2,32767*Math.max(-1,Math.min(1,x)),true))
 return new Blob([bytes],{type:'audio/wav'})
}
$('sttRecord').onclick=async()=>{
 if(!live){$('note').textContent='Live speech requires SARVAM_API_KEY on the server.';return}
 if(!$('access').hidden&&!$('pass').value.trim()){$('pass').focus();$('note').textContent='Enter your access code above first.';return}
 $('sttRecord').disabled=true;$('note').textContent='Allow microphone access to record.'
 let stream
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:true})
  const parts=[];let elapsed=0
  sttMedia=new MediaRecorder(stream)
  sttMedia.ondataavailable=e=>parts.push(e.data)
  sttMedia.onstop=async()=>{
   stream.getTracks().forEach(t=>t.stop())
   $('sttStop').hidden=true;$('sttProgress').hidden=true
   try{
    $('note').textContent='Preparing voice message…'
    const wav=await encodeSpeechWav(new Blob(parts))
    if(sttUrl)URL.revokeObjectURL(sttUrl)
    sttUrl=URL.createObjectURL(wav);$('sttPreview').src=sttUrl;$('sttPreview').hidden=false
    $('note').textContent='Transcribing and translating…'
    const outLang=$('lang').value
    const fd=new FormData();fd.set('audio',wav,'voice.wav');fd.set('language',outLang)
    const r=await fetch('/api/transcribe',{method:'POST',headers:$('access').hidden?{}:{'x-suno-code':$('pass').value.trim()},body:fd})
    const v=await r.json()
    if(r.status===401){$('pass').value='';$('pass').focus()}
    if(!r.ok)throw Error(v.error||'Could not transcribe voice message.')
    input(v.transcript)
    const pipe=r.headers?.get('x-suno-pipeline')||''
    const label=v.detected&&v.detected!=='unknown'?'Heard ('+v.detected+')':'Transcribed'
    showTranslation(v.translated,outLang,label,pipe)
    addTurn('voice-in',v.transcript,v.translated,pipe)
    $('note').textContent='Transcribed and translated. Tap Create voice ▶ for spoken audio.'
   }catch(e){
    $('note').textContent=e.message==='short'?'Recording was too short. Speak for at least 1 second.':(e.message||'Could not read recording. Please try again.')
   }finally{$('sttRecord').disabled=false}
  }
  $('sttStop').hidden=false;$('sttProgress').value=0;$('sttProgress').hidden=false
  sttMedia.start();$('note').textContent='Recording · 25s left'
  sttTimer=setInterval(()=>{
   elapsed++;$('sttProgress').value=elapsed
   const left=25-elapsed
   $('note').textContent=left>0?'Recording · '+left+'s left':'Finishing…'
   if(left<=0)stopStt()
  },1000)
 }catch{
  stopStt();stream?.getTracks().forEach(t=>t.stop());$('sttRecord').disabled=false
  $('note').textContent='Microphone unavailable. Allow microphone access and try again.'
 }
}
$('sttStop').onclick=stopStt
addEventListener('pagehide',stopStt)
