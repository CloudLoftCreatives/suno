let clip,media,timer,take
const standalone=location.pathname==='/my-voice'
const active=()=>standalone||$('modal').open
if(typeof applyI18n==='function')applyI18n()
function stop(){$('endTake').hidden=true;$('elapsed').hidden=true;clearInterval(timer);if(media?.state==='recording')media.stop();media?.stream.getTracks().forEach(t=>t.stop())}
$('consent').onchange=()=>{$('loadVoice').disabled=$('record').disabled=!$('consent').checked;if($('consent').checked)$('recStatus').textContent='Ready. Tap Record 12 seconds (or load a saved profile).';else{$('remove').click();$('recStatus').textContent='Step 1: Tick the consent box above to unlock recording.'}}
if(!$('consent').checked)$('recStatus').textContent='Step 1: Tick the consent box above to unlock recording.'
function resetClip(){if($('persistRow'))$('persistRow').hidden=true;if(take)URL.revokeObjectURL(take);take=null;clip=null;$('sample').removeAttribute('src');$('sample').hidden=$('use').hidden=$('remove').hidden=true;if(!standalone)choose()}
$('remove').onclick=()=>{stop();resetClip();$('recStatus').textContent='Recording removed.'}
$('use').onclick=async()=>{
 if(!clip||!$('consent').checked)return
 const name=$('voiceName')?.value.trim()||'me'
 try{await voiceStore('save',clip,name);storePref('voice','1')}catch{}
 if(standalone){
  location.assign('/playground?voice=saved')
  return
 }
 $('voice').selectedIndex=1
 storePref('voice','1')
 $('modal').close();refresh();$('make').focus()
}
const prompts=[
 ['en','“Hello! It’s almost dinner time, and I’m making your favourite dish tonight. Come home safely when you can, and call me to tell me all about your day.”'],
 ['en','“Good morning! Just a quick reminder that our meeting starts at ten o’clock on Saturday morning. Please bring your notes and call me if you need directions.”'],
 ['hi','“नमस्ते! आज शाम का खाना तैयार है और मैं आपकी पसंदीदा सब्ज़ी बना रही हूँ। जब समय मिले तो आराम से घर आ जाइए और दिन भर की बातें बताइए।”'],
 ['te','“నమస్కారం! ఈరోజు సాయంత్రం భోజనం సిద్ధంగా ఉంది, మీకు ఇష్టమైన వంట చేస్తున్నాను. వీలైనప్పుడు జాగ్రత్తగా ఇంటికి రండి, మీ రోజంతా ఎలా గడిచిందో చెప్పండి.”'],
 ['ta','“வணக்கம்! இன்று இரவு உணவு தயாராக உள்ளது, உங்களுக்குப் பிடித்த சமையல் செய்கிறேன். நேரம் கிடைக்கும்போது பத்திரமாக வீட்டிற்கு வாருங்கள், உங்கள் நாள் எப்படிப் போனது என்று சொல்லுங்கள்.”'],
 ['kn','“ನಮಸ್ಕಾರ! ಇಂದು ರಾತ್ರಿ ಊಟ ಸಿದ್ಧವಾಗಿದೆ, ನಿಮಗೆ ಇಷ್ಟವಾದ ಅಡುಗೆ ಮಾಡುತ್ತಿದ್ದೇನೆ. ಸಮಯ ಸಿಕ್ಕಾಗ ಜೋಪಾನವಾಗಿ ಮನೆಗೆ ಬನ್ನಿ, ನಿಮ್ಮ ದಿನ ಹೇಗಿತ್ತು ಎಂದು ಹೇಳಿ.”'],
 ['ml','“നമസ്കാരം! ഇന്ന് രാത്രി ഭക്ഷണം തയ്യാറാണ്, നിങ്ങൾക്ക് ഇഷ്ടമുള്ള വിഭവം ഉണ്ടാക്കുന്നുണ്ട്. സമയം കിട്ടുമ്പോൾ സുരക്ഷಿತമായി വീട്ടിലേക്ക് വരൂ, ഇന്നത്തെ വിശേഷങ്ങൾ പറയൂ.”'],
 ['bn','“নমস্কার! আজ রাতের খাবার তৈরি হচ্ছে, তোমার পছন্দের রান্না করছি। সময় পেলে সাবধানে বাড়ি এসো, আর সারাদিন কেমন কাটল আমাকে বলো।”'],
 ['mr','“नमस्कार! आज रात्रीचे जेवण तयार होत आहे, मी तुमची आवडती भाजी बनवत आहे। वेळ मिळेल तेव्हा काळजीपूर्वक घरी या आणि दिवसभराच्या गप्पा सांगा.”'],
 ['gu','“નમસ્તે! આજે સાંજનું ભોજન તૈયાર થઈ રહ્યું છે, હું તમારી મનપસંદ વાનગી બનાવું છું. સમય મળે ત્યારે સાચવીને ઘરે આવજો અને દિવસભરની વાતો કહેજો.”'],
 ['pa','“ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਸ਼ਾਮ ਦਾ ਖਾਣਾ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ, ਮੈਂ ਤੁਹਾਡੀ ਮਨਪਸੰਦ ਸਬਜ਼ੀ ਬਣਾ ਰਹੀ ਹਾਂ। ਸਮਾਂ ਮਿਲੇ ਤਾਂ ਧਿਆਨ ਨਾਲ ਘਰ ਆ ਜਾਣਾ ਤੇ ਸਾਰੇ ਦਿਨ ਦੀ ਗੱਲ ਦੱਸਣਾ।”'],
 ['od','“ନମସ୍କାର! ଆଜି ରାତିର ଖାଇବା ପ୍ରସ୍ତୁତ ହେଉଛି, ମୁଁ ଆପଣଙ୍କ ପସନ୍ଦର ରୋଷେଇ କରୁଛି। ସମୟ ମିଳିଲେ ସାବଧାନରେ ଘରକୁ ଆସନ୍ତୁ ଏବଂ ଦିନସାରା କଥା କୁହନ୍ତୁ।”'],
 ['as','“নমস্কাৰ! আজি ৰাতিৰ আহাৰ সাজু হৈছে, মই আপোনাৰ প্রিয় খাদ্য বনাই আছোঁ। সময় পালে সাৱধানে ঘৰলৈ আহিব আৰু দিনটোৰ কথা ক’ব।”']
]
let promptIdx=0
function showPrompt(lang){
 if(lang){const match=prompts.findIndex(p=>p[0]===lang);if(match>=0)promptIdx=match}
 const cur=prompts[promptIdx]
 if($('promptText')){$('promptText').textContent=cur[1];$('promptText').lang=cur[0]==='od'?'or':cur[0]}
 if($('promptLang'))$('promptLang').value=cur[0]
}
if($('shufflePrompt'))$('shufflePrompt').onclick=()=>{promptIdx=(promptIdx+1)%prompts.length;showPrompt();if(standalone)storePref('lang',prompts[promptIdx][0])}
if($('promptLang'))$('promptLang').onchange=()=>{const l=$('promptLang').value;showPrompt(l);if(standalone)storePref('lang',l)}
const prefLang=typeof getUiLang==='function'?getUiLang():'en'
showPrompt(standalone?(getPref('lang')||prefLang):($('lang')?.value||prefLang))

async function toWav(blob){
 const ctx=new AudioContext();let decoded
 try{decoded=await ctx.decodeAudioData(await blob.arrayBuffer())}finally{await ctx.close()}
 if(decoded.duration<10)throw Error()
 const maxDur=Math.min(decoded.duration,14),rate=24000
 let b=decoded
 if(typeof OfflineAudioContext==='function'&&decoded.sampleRate!==rate){
  const off=new OfflineAudioContext(1,Math.ceil(maxDur*rate),rate)
  const src=off.createBufferSource();src.buffer=decoded;src.connect(off.destination);src.start(0,0,maxDur)
  b=await off.startRendering()
 }
 const samples=b.getChannelData(0).slice(0,Math.floor(b.sampleRate*14)),bytes=new ArrayBuffer(44+samples.length*2),view=new DataView(bytes)
 const tag=(at,s)=>[...s].forEach((x,i)=>view.setUint8(at+i,x.charCodeAt()))
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [at,n] of [[4,bytes.byteLength-8],[16,16],[24,b.sampleRate],[28,b.sampleRate*2],[40,bytes.byteLength-44]])view.setUint32(at,n,true)
 for(const [at,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(at,n,true)
 samples.forEach((x,i)=>view.setInt16(44+i*2,32767*Math.max(-1,Math.min(1,x)),true))
 return new Blob([bytes],{type:'audio/wav'})
}
$('record').onclick=async()=>{
 $('record').disabled=true;$('recStatus').textContent='Allow microphone access to start.'
 let stream
 try{
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 if(!active()||!$('consent').checked){stream.getTracks().forEach(t=>t.stop());$('record').disabled=!$('consent').checked;return}
 resetClip();let parts=[],left=12;media=new MediaRecorder(stream)
 media.ondataavailable=e=>parts.push(e.data)
 media.onstop=async()=>{try{if(left>0){$('recStatus').textContent='Recording cancelled.';return}
 let wav=await toWav(new Blob(parts));if(!$('consent').checked||!active())return
 activateClip(wav)
 $('recStatus').textContent='Ready · Preview your voice and tap Use voice.'}catch{$('recStatus').textContent='Could not read the recording. Please try again.'}finally{$('record').disabled=!$('consent').checked;$('consent').disabled=false}}
 $('endTake').hidden=false;$('elapsed').value=0;$('elapsed').hidden=false;media.start();$('consent').disabled=true;$('recStatus').textContent='Recording · 12s'
 timer=setInterval(()=>{$('recStatus').textContent='Recording · '+(--left)+'s';$('elapsed').value=12-left;if(!left)stop()},1000)
 }catch{stop();stream?.getTracks().forEach(t=>t.stop());$('record').disabled=false;$('recStatus').textContent='Microphone unavailable. Allow access in a supported browser and try again.'}
}
function activateClip(blob){
 resetClip()
 clip=blob
 take=URL.createObjectURL(clip)
 $('sample').src=take
 for(const id of ['sample','remove','use','persistRow'])if($(id))$(id).hidden=false
}
function voiceStore(action,blob,name='me'){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('suno-private-voice',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('samples')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('samples',action==='list'||action==='get'?'readonly':'readwrite')
   const table=tx.objectStore('samples')
   if(action==='list'){
    const keysReq=table.getAllKeys(),valsReq=table.getAll()
    tx.oncomplete=()=>{db.close();resolve(keysReq.result.map((k,i)=>({key:String(k),label:k==='me'?'My voice':String(k),blob:valsReq.result[i]})))}
    tx.onabort=()=>{db.close();reject(tx.error)}
    return
   }
   const request=action==='save'?table.put(blob,name):action==='delete'?table.delete(name):table.get(name)
   tx.oncomplete=()=>{db.close();resolve(request.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
let savedList=[],storedClip,savedURL
function selectSaved(key){
 const entry=savedList.find(x=>x.key===key)||savedList[0]
 if(savedURL)URL.revokeObjectURL(savedURL)
 storedClip=entry?.blob||null
 $('stored').hidden=!storedClip
 $('savedAudio').removeAttribute('src')
 if(storedClip)$('savedAudio').src=savedURL=URL.createObjectURL(storedClip)
}
function displaySaved(list,prefer){
 savedList=Array.isArray(list)?list:[]
 const sel=$('savedSelect')
 if(sel&&typeof document.createElement==='function'){
  sel.textContent=''
  for(const item of savedList){
   const o=document.createElement('option');o.value=item.key;o.textContent=item.label;sel.append(o)
  }
  if(prefer&&savedList.some(x=>x.key===prefer))sel.value=prefer
 }
 selectSaved(sel?.value)
}
if($('savedSelect'))$('savedSelect').onchange=()=>selectSaved($('savedSelect').value)
const failed=()=>{$('recStatus').textContent='Device storage unavailable. Check browser permissions.'}
voiceStore('list').then(list=>{
 displaySaved(list)
 const saved=(list.find(x=>x.key==='me')||list[0])?.blob
 if(saved){
  $('consent').checked=true
  $('loadVoice').disabled=$('record').disabled=false
  activateClip(saved)
  if(!standalone){
   choose()
   if(getPref('voice')==='1'){$('voice').selectedIndex=1;refresh()}
  }
  $('recStatus').textContent='Saved voice ready.'
 }
 if(!standalone&&params.get('voice')==='saved'){
  if(langIndex[$('lang').value]>12){$('lang').value='te';choose()}
  if(!saved)$('modal').showModal()
  history.replaceState(null,'','/playground')
 }
}).catch(failed)
$('persist').onclick=async()=>{
 if(!clip||!$('consent').checked)return
 const blob=clip,raw=$('voiceName')?.value.trim(),key=raw||'me'
 try{
  await voiceStore('save',blob,key)
  const list=await voiceStore('list')
  displaySaved(list,key)
  $('recStatus').textContent='Saved profile "'+(key==='me'?'My voice':key)+'" in this browser.'
 }catch{failed()}
}
$('loadVoice').onclick=()=>{
 if(!storedClip||!$('consent').checked||media?.state==='recording')return
 const label=$('savedSelect')?.selectedOptions?.[0]?.textContent||'Saved voice'
 activateClip(storedClip)
 $('recStatus').textContent=standalone?label+' loaded.':label+' loaded. Tap Use voice.'
}
$('forget').onclick=async()=>{
 const key=$('savedSelect')?.value||'me'
 try{
  await voiceStore('delete',null,key)
  const list=await voiceStore('list')
  displaySaved(list)
  resetClip()
  $('recStatus').textContent='Saved profile removed from this browser.'
 }catch{failed()}
}
$('modal').addEventListener('close',()=>{$('sample').pause();$('savedAudio').pause()})
