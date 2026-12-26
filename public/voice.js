let clip,media,timer,take,takeKey=null,voiceMon
const standalone=location.pathname==='/my-voice'
const active=()=>standalone||$('modal').open
if($('backToCompose')){
 let backHref='/playground?voice=saved'
 try{
  const rt=typeof sessionStorage!=='undefined'?JSON.parse(sessionStorage.getItem('suno-draft')||'null')?.returnTo:null
  if(params.get('from')==='home'||rt?.startsWith('/?'))backHref='/?voice=saved#message'
  else if(rt)backHref=rt
 }catch{}
 $('backToCompose').href=backHref
}
if(typeof applyI18n==='function')applyI18n()
function stop(cancelled=false){
 if($('finishTake'))$('finishTake').hidden=true
 $('endTake').hidden=true;$('elapsed').hidden=true;clearInterval(timer);voiceMon?.stop();voiceMon=null;resetPromptHighlight()
 const r=media;media=null
 if(!r)return
 r.stop(cancelled).then(wav=>{
  if(cancelled||!wav){$('record').hidden=false;$('recStatus').textContent='Recording cancelled.';return}
  if(!$('consent').checked||!active())return
  takeKey=null
  activateClip(wav,true)
  $('recStatus').textContent='Ready · Preview your voice above, name it, and tap Save voice.'
 }).catch(e=>{
  $('record').hidden=false
  $('recStatus').textContent=e?.message==='silent'?'No microphone sound detected. Check your mic and speak steadily for at least 8 seconds.':'Could not read the recording. Speak steadily for at least 8 seconds.'
 }).finally(()=>{
  $('record').disabled=!$('consent').checked
  $('consent').disabled=false
  $('voiceCaption').hidden=true
 })
}
if($('endTake'))$('endTake').onclick=()=>stop(true)
if($('finishTake'))$('finishTake').onclick=()=>stop(false)
if(typeof mountAudioPlayer==='function'&&$('sample')&&$('samplePlayerSlot'))mountAudioPlayer($('sample'),$('samplePlayerSlot'))
function syncConsentUi(){
 const ok=Boolean($('consent')?.checked)
 if($('record'))$('record').disabled=!ok
 if($('recStatus')&&!media)$('recStatus').textContent=ok?(savedList.length?'Ready. Tap Record voice to add a new voice, or manage saved voices below.':'Ready. Tap Record voice.'):'Step 1: Tick the consent box above to unlock recording.'
}
$('consent').onchange=()=>{
 if($('consent').checked){
  syncConsentUi()
 }else{
  stop(true);resetClip()
  syncConsentUi()
 }
}
syncConsentUi()
function resetClip(){
 if($('persistRow'))$('persistRow').hidden=true
 setVoiceNameErr('')
 if(take)URL.revokeObjectURL(take)
 take=null;clip=null;takeKey=null
 $('sample').pause();$('sample').removeAttribute('src')
 $('sample').hidden=$('remove').hidden=true
 if($('clearSample'))$('clearSample').hidden=true
 if($('sampleDock'))$('sampleDock').hidden=true
 $('record').hidden=false
 $('record').disabled=!$('consent').checked
 if(!standalone)choose()
}
if($('clearSample'))$('clearSample').onclick=()=>{stop(true);resetClip();$('recStatus').textContent='Ready. Tap Record voice.'}
$('remove').onclick=()=>{stop(true);resetClip();$('record').click()}
function voiceNameTaken(name,ignoreKey=null){
 const low=String(name||'').trim().toLowerCase()
 if(!low)return false
 return savedList.some(x=>x.key!==ignoreKey&&(x.key.toLowerCase()===low||x.label.toLowerCase()===low))
}
function setVoiceNameErr(msg=''){
 const row=$('persistRow')
 if(!row||typeof document.createElement!=='function')return
 let err=$('voiceNameErr')
 if(!err&&msg){
  err=document.createElement('p')
  err.id='voiceNameErr';err.className='access-err';err.setAttribute('role','alert')
  row.after(err)
 }
 if(err){err.textContent=msg;err.hidden=!msg}
 if(msg&&$('recStatus'))$('recStatus').textContent=msg
}
async function saveCurrentTake(explicitName){
 let fallback='me'
 if(savedList.some(x=>x.key==='me')){
  let n=savedList.length+1
  while(savedList.some(x=>x.key.toLowerCase()==='voice '+n||x.label.toLowerCase()==='voice '+n))n++
  fallback='Voice '+n
 }
 const typed=explicitName||$('voiceName')?.value.trim()||''
 if(typed&&voiceNameTaken(typed,takeKey))throw Object.assign(Error('exists'),{nameError:'A voice named "'+typed+'" already exists. Choose a different name.'})
 const name=typed||takeKey||fallback
 if(takeKey&&takeKey!==name){
  try{await voiceStore('delete',null,takeKey)}catch{}
 }
 await voiceStore('save',clip,name)
 takeKey=name
 storePref('voice-key',name)
 return name
}
const prompts=[
 ['en','“Hello! It’s almost dinner time, and I’m making your favourite dish tonight. Come home safely when you can, and call me to tell me all about your day. Take care and see you soon!”'],
 ['en','“Good morning! Just a quick reminder that our family meeting starts at ten o’clock on Saturday morning. Please bring your notes and call me if you need clear directions to the hall.”'],
 ['hi','“नमस्ते! आज शाम का खाना तैयार है और मैं आपकी पसंदीदा सब्ज़ी बना रही हूँ। जब समय मिले तो आराम से घर आ जाइए और दिन भर की बातें बताइए। सब घर पर आपका इंतज़ार कर रहे हैं।”'],
 ['te','“నమస్కారం! ఈరోజు సాయంత్రం భోజనం సిద్ధంగా ఉంది, మీకు ఇష్టమైన వంట చేస్తున్నాను. వీలైనప్పుడు జాగ్రత్తగా ఇంటికి రండి, మీ రోజంతా ఎలా గడిచిందో చెప్పండి. అందరూ మీ కోసం ఎదురు చూస్తున్నారు.”'],
 ['ta','“வணக்கம்! இன்று இரவு உணவு தயாராக உள்ளது, உங்களுக்குப் பிடித்த சமையல் செய்கிறேன். நேரம் கிடைக்கும்போது பத்திரமாக வீட்டிற்கு வாருங்கள், உங்கள் நாள் எப்படிப் போனது என்று சொல்லுங்கள். நாங்கள் காத்திருக்கிறோம்.”'],
 ['kn','“ನಮಸ್ಕಾರ! ಇಂದು ರಾತ್ರಿ ಊಟ ಸಿದ್ಧವಾಗಿದೆ, ನಿಮಗೆ ಇಷ್ಟವಾದ ಅಡುಗೆ ಮಾಡುತ್ತಿದ್ದೇನೆ. ಸಮಯ ಸಿಕ್ಕಾಗ ಜೋಪಾನವಾಗಿ ಮನೆಗೆ ಬನ್ನಿ, ನಿಮ್ಮ ದಿನ ಹೇಗಿತ್ತು ಎಂದು ಹೇಳಿ. ಮನೆಯಲ್ಲಿ ಎಲ್ಲರೂ ನಿಮಗಾಗಿ ಕಾಯುತ್ತಿದ್ದಾರೆ.”'],
 ['ml','“നമസ്കാരം! ഇന്ന് രാത്രി ഭക്ഷണം തയ്യാറാണ്, നിങ്ങൾക്ക് ഇഷ്ടമുള്ള വിഭവം ഉണ്ടാക്കുന്നുണ്ട്. സമയം കിട്ടുമ്പോൾ സുരക്ഷിതമായി വീട്ടിലേക്ക് വരൂ, ഇന്നത്തെ വിശേഷങ്ങൾ പറയൂ. വീട്ടിൽ എല്ലാവരും കാത്തിരിക്കുന്നു.”'],
 ['bn','“নমস্কার! আজ রাতের খাবার তৈরি হচ্ছে, তোমার পছন্দের রান্না করছি। সময় পেলে সাবধানে বাড়ি এসো, আর সারাদিন কেমন কাটল আমাকে বলো। আমরা সবাই তোমার অপেক্ষায় আছি।”'],
 ['mr','“नमस्कार! आज रात्रीचे जेवण तयार होत आहे, मी तुमची आवडती भाजी बनवत आहे. वेळ मिळेल तेव्हा काळजीपूर्वक घरी या आणि दिवसभराच्या गप्पा सांगा. घरी सगळे तुमची वाट पाहत आहेत.”'],
 ['gu','“નમસ્તે! આજે સાંજનું ભોજન તૈયાર થઈ રહ્યું છે, હું તમારી મનપસંદ વાનગી બનાવું છું. સમય મળે ત્યારે સાચવીને ઘરે આવજો અને દિવસભરની વાતો કહેજો. ઘરે બધા તમારી રાહ જુએ છે.”'],
 ['pa','“ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਸ਼ਾਮ ਦਾ ਖਾਣਾ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ, ਮੈਂ ਤੁਹਾਡੀ ਮਨਪਸੰਦ ਸਬਜ਼ੀ ਬਣਾ ਰਹੀ ਹਾਂ। ਸਮਾਂ ਮਿਲੇ ਤਾਂ ਧਿਆਨ ਨਾਲ ਘਰ ਆ ਜਾਣਾ ਤੇ ਸਾਰੇ ਦਿਨ ਦੀ ਗੱਲ ਦੱਸਣਾ। ਅਸੀਂ ਸਾਰੇ ਇੰਤਜ਼ਾਰ ਕਰ ਰਹੇ ਹਾਂ।”'],
 ['od','“ନମସ୍କାର! ଆଜି ରାତିର ଖାଇବା ପ୍ରସ୍ତୁତ ହେଉଛି, ମୁଁ ଆପଣଙ୍କ ପସନ୍ଦର ରୋଷେଇ କରୁଛି। ସମୟ ମିଳିଲେ ସାବଧାନରେ ଘରକୁ ଆସନ୍ତୁ ଏବଂ ଦିନସାରା କଥା କୁହନ୍ତୁ। ଘରେ ସମସ୍ତେ ଅପେକ୍ଷା କରିଛନ୍ତି।”'],
 ['as','“নমস্কাৰ! আজি ৰাতিৰ আহাৰ সাজু হৈছে, মই আপোনাৰ প্রিয় খাদ্য বনাই আছোঁ। সময় পালে সাৱধানে ঘৰলৈ আহিব আৰু দিনটোৰ কথা ক’ব। ঘৰৰ সকলোৱে অপেক্ষা কৰি আছে।”']
]
let promptIdx=0
function resetPromptHighlight(){
 document.querySelectorAll('.prompt-word').forEach(w=>w.classList.remove('spoken'))
}
function showPrompt(lang){
 if(lang){const match=prompts.findIndex(p=>p[0]===lang);if(match>=0)promptIdx=match}
 const cur=prompts[promptIdx]
 if($('promptText')){
  if(typeof document.createElement==='function'){
   $('promptText').textContent=''
   for(const part of cur[1].split(/(\s+)/)){
    if(/^\s+$/.test(part)){$('promptText').append(part)}
    else{const sp=document.createElement('span');sp.className='prompt-word';sp.textContent=part;$('promptText').append(sp)}
   }
  }else{$('promptText').textContent=cur[1]}
  $('promptText').lang=cur[0]==='od'?'or':cur[0]
 }
 if($('promptLang')){$('promptLang').value=cur[0];if(typeof syncSunoSelect==='function')syncSunoSelect($('promptLang'))}
}
if($('shufflePrompt'))$('shufflePrompt').onclick=()=>{promptIdx=(promptIdx+1)%prompts.length;showPrompt();storePref('lang-voice',prompts[promptIdx][0])}
if($('promptLang'))$('promptLang').onchange=()=>{const l=$('promptLang').value;showPrompt(l);storePref('lang-voice',l)}
const prefLang=typeof getUiLang==='function'?getUiLang():'en'
showPrompt(getPref('lang-voice')||prefLang)

$('record').onclick=async()=>{
 $('record').disabled=true
 $('recStatus').textContent='Starting microphone…'
 const AC=typeof AudioContext==='function'?AudioContext:(typeof webkitAudioContext==='function'?webkitAudioContext:null)
 const recCtx=AC?new AC():null
 recCtx?.resume?.().catch?.(()=>{})
 let stream
 try{
  stream=await openMic(()=>{$('recStatus').textContent='Allow microphone access to start.'})
  if(!active()||!$('consent').checked){
   stream.getTracks().forEach(t=>t.stop())
   recCtx?.close?.().catch?.(()=>{})
   $('record').disabled=!$('consent').checked
   return
  }
  resetClip()
  const maxSec=14,minStop=8
  let sec=0
  $('record').hidden=true
  if($('finishTake'))$('finishTake').hidden=true
  $('endTake').hidden=false;$('elapsed').value=0;$('elapsed').hidden=false
  const pWords=[...document.querySelectorAll('.prompt-word')]
  media=startAudioRecorder(stream,{ctx:recCtx,minSec:minStop,maxSec,sampleRate:16000})
  if(typeof startLiveMonitor==='function'){
   voiceMon=startLiveMonitor(stream,{
    ctx:recCtx,analyser:media.analyser,wave:$('voiceWave'),progress:$('elapsed'),caption:$('voiceCaption'),duration:maxSec,
    onTick:(t)=>{
     const idx=Math.floor((t/12)*pWords.length)
     pWords.forEach((w,i)=>w.classList.toggle('spoken',i<=idx))
    }
   })
  }
  $('consent').disabled=true;$('recStatus').textContent='Recording · 0s / '+maxSec+'s (finish after '+minStop+'s)'
  timer=setInterval(()=>{
   sec++
   if(sec>=minStop&&$('finishTake'))$('finishTake').hidden=false
   if(!voiceMon)$('elapsed').value=sec*10
   if(sec>=maxSec){stop(false);return}
   $('recStatus').textContent=sec<minStop?('Recording · '+sec+'s / '+maxSec+'s ('+(minStop-sec)+'s left to unlock Stop)'):('Recording · '+sec+'s / '+maxSec+'s · Tap Stop & use sample anytime')
  },1000)
 }catch(e){
  clearInterval(timer);voiceMon?.stop();voiceMon=null;media=null
  stream?.getTracks().forEach(t=>t.stop())
  recCtx?.close?.().catch?.(()=>{})
  $('record').disabled=!$('consent').checked
  $('consent').disabled=false
  $('endTake').hidden=true;$('elapsed').hidden=true
  $('recStatus').textContent=typeof micErrorMessage==='function'?micErrorMessage(e):'Microphone unavailable. Allow access in a supported browser and try again.'
 }
}
function activateClip(blob,isNew=false){
 if(take)URL.revokeObjectURL(take)
 clip=blob
 take=URL.createObjectURL(clip)
 $('sample').src=take
 $('sample').load?.()
 $('sample').hidden=!isNew
 if($('sampleDock'))$('sampleDock').hidden=!isNew
 if($('clearSample'))$('clearSample').hidden=!isNew
 if($('persistRow'))$('persistRow').hidden=!isNew
 if($('remove'))$('remove').hidden=!isNew
 if($('record'))$('record').hidden=isNew
}
function toBlob(val){
 if(val instanceof Blob)return val
 if(val?.bytes)return new Blob([val.bytes],{type:val.type||'audio/wav'})
 if(val instanceof ArrayBuffer||ArrayBuffer.isView(val))return new Blob([val],{type:'audio/wav'})
 return null
}
async function voiceStore(action,blob,name='me'){
 const payload=action==='save'&&blob?{bytes:await blob.arrayBuffer(),type:blob.type||'audio/wav'}:null
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('suno-private-voice',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('samples')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('samples',action==='list'||action==='get'?'readonly':'readwrite')
   const table=tx.objectStore('samples')
   if(action==='list'){
    const keysReq=table.getAllKeys(),valsReq=table.getAll()
    tx.oncomplete=()=>{
     db.close()
     const items=keysReq.result.map((k,i)=>({key:String(k),label:k==='me'?'My voice':String(k),blob:toBlob(valsReq.result[i])})).filter(x=>x.blob)
     resolve(items)
    }
    tx.onabort=()=>{db.close();reject(tx.error)}
    return
   }
   const request=action==='save'?table.put(payload,name):action==='delete'?table.delete(name):table.get(name)
   tx.oncomplete=()=>{db.close();resolve(request.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
let savedList=[],activeProfile=null
const libraryUrls=[]
 function rebuildVoiceSelect(){
 if(standalone||typeof document.createElement!=='function')return
 const v=$('voice')
 if(!v)return
 const prefVoice=getPref('voice'),prefSpeaker=getPref('sarvam-speaker')
 const prev=prefVoice==='text'?'text':(prefVoice==='own'&&activeProfile?'profile:'+activeProfile.key:((prefVoice==='standard'||!prefVoice)&&prefSpeaker?prefSpeaker:(v.value||(v.selectedIndex===2?'text':v.selectedIndex===1?'own':'standard'))))
 v.textContent=''
 const addOpt=(parent,val,text)=>{const o=document.createElement('option');o.value=val;o.textContent=text;parent.append(o);return o}
 const myLabel=typeof tr==='function'?tr('myVoice'):'My voice'
 const gOwn=document.createElement('optgroup')
 gOwn.label=savedList.length?(myLabel||'My voice'):''
 if(savedList.length){
  for(const item of savedList){
   addOpt(gOwn,'profile:'+item.key,item.key==='me'?myLabel:item.label)
  }
  addOpt(gOwn,'own','Clone another voice')
 }else{
  addOpt(gOwn,'own','Clone your own voice')
 }
 v.append(gOwn)
 const gSarvam=document.createElement('optgroup')
 gSarvam.label='Sarvam AI voices'
 addOpt(gSarvam,'standard','Shubh (Default)')
 for(const [id,name] of [['priya','Priya (Female)'],['ritu','Ritu (Female)'],['ishita','Ishita (Female)'],['kabir','Kabir (Male)'],['anand','Anand (Male)']]){
  addOpt(gSarvam,'sarvam:'+id,name)
 }
 v.append(gSarvam)
 const textOpt=addOpt(v,'text',typeof tr==='function'?tr('textOnly'):'Text only')
 textOpt.hidden=true
 if(prev==='own'&&activeProfile)v.value='profile:'+activeProfile.key
 else if(savedList.length&&[...v.options].some(o=>o.value===prev))v.value=prev
 else if(!savedList.length&&prev==='own')v.value='standard'
 else if([...v.options].some(o=>o.value===prev))v.value=prev
 else v.value='standard'
 syncVoiceChoice()
}
function renderSavedCards(){
 const box=$('savedList')
 if(!box||typeof document.createElement!=='function')return
 while(libraryUrls.length)URL.revokeObjectURL(libraryUrls.pop())
 box.textContent=''
 for(const item of savedList){
  const isSelected=activeProfile?.key===item.key
  const card=document.createElement('div')
  card.className='saved-card'+(isSelected?' active':'')
  const head=document.createElement('div')
  head.className='saved-head'
  const title=document.createElement('strong')
  title.textContent=item.label
  const btns=document.createElement('div')
  btns.className='saved-actions'
  const useBtn=document.createElement('button')
  useBtn.type='button'
  useBtn.className='pill '+(isSelected?'dark':'')
  useBtn.textContent=isSelected?'Selected':'Use'
  useBtn.onclick=()=>{selectSaved(item.key,true)}
  const renBtn=document.createElement('button')
  renBtn.type='button'
  renBtn.className='pill'
  renBtn.textContent='Rename'
  renBtn.onclick=()=>{
   const row=document.createElement('div')
   row.className='rename-row'
   const inp=document.createElement('input')
   inp.type='text';inp.maxLength=24;inp.value=item.label;inp.className='rename-input';inp.setAttribute('aria-label','New voice name')
   const saveB=document.createElement('button')
   saveB.type='button';saveB.className='pill dark';saveB.textContent='Save'
   const cancelB=document.createElement('button')
   cancelB.type='button';cancelB.className='pill';cancelB.textContent='Cancel'
   const commit=async()=>{
    const next=inp.value.trim()
    if(!next||next===item.label){renderSavedCards();return}
    await renameProfile(item.key,next)
   }
   saveB.onclick=commit
   cancelB.onclick=()=>renderSavedCards()
   inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commit()}else if(e.key==='Escape')renderSavedCards()}
   row.append(inp,saveB,cancelB)
   head.replaceWith(row)
   inp.focus();inp.select()
  }
  const delBtn=document.createElement('button')
  delBtn.type='button'
  delBtn.className='pill del-btn'
  delBtn.textContent='Delete'
  delBtn.onclick=async()=>{if(await confirmVoiceDelete(item.label))deleteProfile(item.key)}
  btns.append(useBtn,renBtn,delBtn)
  head.append(title,btns)
  const au=document.createElement('audio')
  const u=URL.createObjectURL(item.blob)
  libraryUrls.push(u)
  au.src=u
  const slot=document.createElement('div')
  card.append(head,au,slot)
  if(typeof mountAudioPlayer==='function')mountAudioPlayer(au,slot)
  else au.controls=true
  box.append(card)
 }
}
async function renameProfile(oldKey,newKey){
 const entry=savedList.find(x=>x.key===oldKey)
 if(!entry)return
 if(newKey.toLowerCase()==='me'||voiceNameTaken(newKey,oldKey)){
  $('recStatus').textContent='A voice named "'+newKey+'" already exists. Choose a different name.'
  renderSavedCards()
  return
 }
 try{
  const wasActive=activeProfile?.key===oldKey
  await voiceStore('save',entry.blob,newKey)
  if(oldKey!==newKey)await voiceStore('delete',null,oldKey)
  if(takeKey===oldKey)takeKey=newKey
  if(wasActive)storePref('voice-key',newKey)
  const list=await voiceStore('list')
  displaySaved(list,wasActive?newKey:activeProfile?.key)
  $('recStatus').textContent='Renamed voice to "'+newKey+'".'
 }catch{failed()}
}
/** Ask for confirmation in a Suno-themed modal before deleting a saved voice. */
function confirmVoiceDelete(label){
 if(typeof document.createElement!=='function')return Promise.resolve(true)
 let dlg=$('confirmDel')
 if(!dlg){
  dlg=document.createElement('dialog')
  dlg.id='confirmDel';dlg.className='access-dialog'
  const cls=document.createElement('button');cls.type='button';cls.className='close';cls.setAttribute('aria-label','Close');cls.textContent='×'
  const badge=document.createElement('div');badge.className='access-badge danger';badge.setAttribute('aria-hidden','true')
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('class','ico')
  for(const d of ['M3 6h18','M8 6V4h8v2','M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6','M10 11v6','M14 11v6']){
   const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);svg.append(p)
  }
  badge.append(svg)
  const h=document.createElement('h3');h.id='confirmDelTitle';h.textContent='Delete saved voice?'
  const msg=document.createElement('p');msg.id='confirmDelMsg';msg.className='access-msg'
  const acts=document.createElement('div');acts.className='access-actions'
  const no=document.createElement('button');no.type='button';no.id='confirmDelNo';no.className='pill';no.textContent='Cancel'
  const yes=document.createElement('button');yes.type='button';yes.id='confirmDelYes';yes.className='pill danger-fill';yes.textContent='Delete'
  acts.append(no,yes)
  dlg.append(cls,badge,h,msg,acts)
  document.body.append(dlg)
 }
 $('confirmDelMsg').textContent='Remove “'+label+'” from this browser?'
 return new Promise(resolve=>{
  const finish=ok=>{
   dlg.oncancel=null;dlg.onclick=null
   if(dlg.open)dlg.close()
   resolve(ok)
  }
  $('confirmDelNo').onclick=()=>finish(false)
  dlg.querySelector('.close').onclick=()=>finish(false)
  $('confirmDelYes').onclick=()=>finish(true)
  dlg.oncancel=()=>finish(false)
  dlg.onclick=e=>{if(e.target===dlg)finish(false)}
  dlg.showModal?.()
  $('confirmDelNo').focus()
 })
}
function selectSaved(key,announce=false){
 const entry=savedList.find(x=>x.key===key)||savedList[0]
 activeProfile=entry||null
 $('stored').hidden=!savedList.length
 if($('savedSelect')&&entry)$('savedSelect').value=entry.key
 renderSavedCards()
 if(!entry){
  storePref('voice-key','')
  if(getPref('voice')==='own')storePref('voice','standard')
  if(getPref('voice-audio')==='own')storePref('voice-audio','standard')
  $('consent').checked=false
  resetClip()
  rebuildVoiceSelect()
  return
 }
 storePref('voice-key',entry.key)
 activateClip(entry.blob,false)
 syncConsentUi()
 rebuildVoiceSelect()
 if(!standalone&&(getPref('voice')==='own'||getPref('voice')==='1')){
  $('voice').value='profile:'+entry.key
  refresh(true)
 }
 if(announce)$('recStatus').textContent='Selected "'+entry.label+'".'
}
function displaySaved(list,prefer){
 savedList=Array.isArray(list)?list:[]
 const sel=$('savedSelect')
 const savedKey=getPref('voice-key')
 const target=prefer||(savedKey&&savedList.some(x=>x.key===savedKey)?savedKey:'')||savedList.find(x=>x.key!=='me')?.key||savedList[0]?.key
 if(sel&&typeof document.createElement==='function'){
  sel.textContent=''
  for(const item of savedList){
   const o=document.createElement('option');o.value=item.key;o.textContent=item.label;sel.append(o)
  }
  if(target&&savedList.some(x=>x.key===target))sel.value=target
 }
 selectSaved(target)
}
async function deleteProfile(key){
 try{
  if(takeKey===key)takeKey=null
  if(activeProfile?.key===key)activeProfile=null
  await voiceStore('delete',null,key)
  const list=await voiceStore('list')
  displaySaved(list)
  $('recStatus').textContent='Voice removed from this browser.'
 }catch{failed()}
}
if($('savedSelect'))$('savedSelect').onchange=()=>selectSaved($('savedSelect').value,true)
const failed=()=>{$('recStatus').textContent='Device storage unavailable. Check browser permissions.'}
voiceStore('list').then(list=>{
 if(!standalone&&params.get('voice')==='saved'&&list.length){
  storePref('voice','own')
  storePref('voice-audio','own')
 }
 displaySaved(list)
 if(!standalone&&params.get('voice')==='saved'){
  if(!list.length){storePref('voice','standard')}
  if(langIndex[$('lang').value]>12){$('lang').value='te';choose()}
  history.replaceState?.(null,'',location.pathname+(location.hash||''))
 }
}).catch(failed)
$('persist').onclick=async()=>{
 if(!clip||!$('consent').checked)return
 try{
  const key=await saveCurrentTake()
  setVoiceNameErr('')
  storePref('voice','own')
  storePref('voice-audio','own')
  const list=await voiceStore('list')
  displaySaved(list,key)
  $('voiceName').value=''
  $('recStatus').textContent='Saved "'+(key==='me'?'My voice':key)+'" to Your saved voices. Record another or go Back to messages.'
  if(!standalone&&$('modal')?.open)$('modal').close()
 }catch(e){
  if(e?.nameError){
   setVoiceNameErr(e.nameError)
   $('voiceName')?.focus?.()
   $('voiceName')?.select?.()
  }else{failed()}
 }
}
if($('voiceName')){
 $('voiceName').oninput=()=>setVoiceNameErr('')
 $('voiceName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('persist').click()}}
}
$('modal').addEventListener('close',()=>{$('sample').pause()})
