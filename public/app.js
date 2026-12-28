let live=false,locked=false,epoch=0,mp3,mode='speak',resultMode=null,recordedWav=null,transcribedOut=null,sttPending=null,sttRecording=false,pendingAction=null,draftReady=false,lastMsgVal='',cachedTextResult=null
const ownClip=()=>typeof clip!=='undefined'?clip:null
const focusQuiet=el=>{try{el?.focus({preventScroll:true})}catch{el?.focus()}}
/** Open the Apple-style access code dialog and remember the action to resume. */
function showAccess(reason,error='',resume=null){
 if(resume!==null)pendingAction=resume
 $('accessMsg').textContent=reason||'Enter your access code to continue.'
 $('accessErr').textContent=error||''
 $('accessErr').hidden=!error
 $('access').showModal?.()
 $('access').scrollTop=0
 focusQuiet($('pass'))
 $('pass').select?.()
}
function hideAccess(){
 $('accessErr').textContent=''
 $('accessErr').hidden=true
 $('access').close?.()
}
const langIndex={"bn": 1, "en": 2, "gu": 3, "hi": 4, "kn": 5, "ml": 6, "mr": 7, "od": 8, "pa": 9, "ta": 10, "te": 11, "as": 12, "brx": 13, "doi": 14, "ks": 15, "kok": 16, "mai": 17, "mni": 18, "ne": 19, "sa": 20, "sat": 21, "sd": 22, "ur": 23}
const say=k=>typeof tr==='function'?tr(k):''
const langKeyFor=(m=mode)=>m==='speak'?'lang-speak':'lang-type'
const audioLangKeyFor=(m=mode)=>m==='speak'?'lang-speak-audio':'lang-type-audio'
function savedLangFor(m=mode){
 const picked=getPref(langKeyFor(m))||(m==='speak'?getPref('lang'):null)
 return Object.hasOwn(langIndex,picked)?picked:'te'
}
const paramLang=params.get('lang')
let modeLangOverride=Object.hasOwn(langIndex,paramLang)?paramLang:null
const requested=modeLangOverride||savedLangFor(mode)
$('lang').value=requested

function langName(code){
 const opt=[...($('lang')?.options||[])].find(o=>o.value===code)
 return opt?opt.textContent.split(' · ')[0]:code.toUpperCase()
}

function voiceMode(){
 const v=$('voice'),val=v.value
 if(val==='text'||(!val&&v.selectedIndex===2))return 'text'
 if(val==='own'||val?.startsWith('profile:')||(!val&&v.selectedIndex===1))return 'own'
 return 'standard'
}
function selectedSpeaker(){
 const val=$('voice').value
 return val?.startsWith('sarvam:')?val.slice(7):'shubh'
}
function setVoiceKind(kind){
 const v=$('voice')
 const opts=[...v.options]
 if(!opts.length){v.selectedIndex=kind==='text'?2:kind==='own'?1:0;return}
 const match=kind==='text'?opts.findIndex(o=>o.value==='text'):kind==='own'?opts.findIndex(o=>o.value?.startsWith('profile:')||o.value==='own'):opts.findIndex(o=>o.value==='standard'||o.value?.startsWith('sarvam:'))
 if(match>=0)v.selectedIndex=match
 else v.selectedIndex=kind==='text'?2:kind==='own'?1:0
}
function syncLangOptions(isText){
 const sel=$('lang')
 if(!sel?.children)return
 const maxAudio=(voiceMode()==='own'&&ownClip())?12:11
 ;[...sel.children].forEach((grp,idx)=>{
  if(grp.tagName!=='OPTGROUP')return
  grp.label=''
  const showGrp=isText||(idx===0)||(idx===1&&maxAudio===12)
  grp.hidden=!showGrp
  for(const opt of grp.children||[]){
   const codeIdx=langIndex[opt.value]||0
   opt.hidden=!isText&&codeIdx>maxAudio
  }
 })
 if(!isText&&langIndex[sel.value]>maxAudio){
  const fallback=getPref(audioLangKeyFor())
  sel.value=(fallback&&langIndex[fallback]<=maxAudio)?fallback:'te'
  storePref(langKeyFor(),sel.value)
 }
}
function syncOutputUi(i){
 const isText=voiceMode()==='text'
 $('outAudio').disabled=false
 $('outAudio').classList.toggle('chosen',!isText)
 $('outAudio').setAttribute('aria-pressed',String(!isText))
 $('outText').classList.toggle('chosen',isText)
 $('outText').setAttribute('aria-pressed',String(isText))
 $('voiceWrap').hidden=isText
 syncLangOptions(isText)
}
function syncVoiceChoice(){
 const v=$('voice'),i=langIndex[$('lang').value]
 const opts=[...v.options]
 const savedVoice=getPref('voice')
 const curVal=v.value
 const wantText=savedVoice==='text'||savedVoice==='2'
 const wantOwn=savedVoice==='own'||savedVoice==='1'||getPref('voice-audio')==='own'||voiceMode()==='own'
 for(const o of opts){
  if(o.value==='standard'||o.value?.startsWith('sarvam:'))o.disabled=i>11
  else if(o.value==='text')o.hidden=true
  else o.disabled=i>12
 }
 const hasClip=ownClip()
 if(!opts.some(o=>o.value)){
  v.options[0].disabled=i>11
  v.options[1].disabled=i>12
  v.selectedIndex=i>12?2:i===12?(hasClip?1:2):wantText?2:(wantOwn&&hasClip)?1:0
  syncOutputUi(i)
  return
 }
 if(i>12)setVoiceKind('text')
 else if(i===12)setVoiceKind(hasClip?'own':'text')
 else if(wantText)setVoiceKind('text')
 else if(wantOwn&&hasClip){if(!curVal?.startsWith('profile:'))setVoiceKind('own')}
 else if(!curVal?.startsWith('sarvam:')&&curVal!=='standard')setVoiceKind('standard')
 v.classList.toggle('voice-own',voiceMode()==='own')
 syncOutputUi(i)
 if(typeof syncSunoSelect==='function'){syncSunoSelect(v);syncSunoSelect($('lang'))}
}
$('outAudio').onclick=()=>{
 const v=$('voice'),sp=getPref('sarvam-speaker'),hasClip=ownClip()
 const wantOwn=getPref('voice-audio')==='own'||(hasClip&&!sp)
 if(wantOwn&&hasClip){
  if(typeof activeProfile!=='undefined'&&activeProfile)v.value='profile:'+activeProfile.key
  else setVoiceKind('own')
 }else if(sp&&[...v.options].some(o=>o.value===sp&&!o.disabled)){
  v.value=sp
 }else{
  setVoiceKind('standard')
 }
 const maxAudio=hasClip?12:11
 if(langIndex[$('lang').value]>maxAudio){
  const prevAudio=getPref(audioLangKeyFor())
  $('lang').value=(prevAudio&&langIndex[prevAudio]<=maxAudio)?prevAudio:'te'
  storePref(langKeyFor(),$('lang').value)
 }
 storePref('voice',voiceMode())
 refresh(true)
}
$('outText').onclick=()=>{
 storePref('voice','text')
 setVoiceKind('text')
 refresh(true)
}
function choose(){
 syncVoiceChoice()
 refresh(true)
}
function setGoPrompt(msg=''){
 const el=$('goPrompt')
 if(!el)return
 el.textContent=msg
 el.hidden=!msg
}
function setMode(next){
 const target=next==='speak'?'speak':'type'
 const changed=mode!==target
 mode=target
 $('chooseSpeak').classList.toggle('chosen',mode==='speak')
 $('chooseSpeak').setAttribute('aria-pressed',mode==='speak')
 $('chooseType').classList.toggle('chosen',mode==='type')
 $('chooseType').setAttribute('aria-pressed',mode==='type')
 $('speakBox').hidden=mode!=='speak'
 $('typeBox').hidden=mode!=='type'
 if(mode==='type')autoSizeMsg()
 $('makeSpeak').hidden=mode!=='speak'
 $('make').hidden=mode!=='type'
 if(changed){
  setGoPrompt('')
  if(modeLangOverride){
   $('lang').value=modeLangOverride
   storePref(langKeyFor(mode),modeLangOverride)
   modeLangOverride=null
  }else{
   $('lang').value=savedLangFor(mode)
  }
 }
 if(resultMode&&resultMode!==mode){
  $('result').hidden=$('player').hidden=true
  $('audio').pause();$('audio').removeAttribute('src')
 }
 if((changed||resultMode&&resultMode!==mode)&&!jobs.size)$('note').textContent=''
 if(mode==='speak'&&!sttRecording)$('sttBtn').hidden=!!recordedWav
 syncVoiceChoice()
 syncSpeakReady()
 syncTextReady()
}
$('chooseSpeak').onclick=()=>{
 if(sttRecording)return
 setMode('speak')
}
$('chooseType').onclick=()=>{
 if(sttRecording)return
 setMode('type')
 refresh(true)
 $('msg').focus()
}

if($('uiLang'))$('uiLang').addEventListener('change',()=>{
 stopGuide()
 storePref('ui-lang',$('uiLang').value)
 if(typeof applyI18n==='function')applyI18n()
 refresh(true)
})
const guideLangs=new Set(['en','hi','te','ta','kn','ml','bn','mr','gu','pa','od'])
let guidePlaying=false
function stopGuide(){
 guidePlaying=false
 const au=$('guideAudio')
 if(au){au.onended=null;au.onerror=null;au.pause();try{au.currentTime=0}catch{}}
 if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()
 $('guideBox').hidden=true
 $('hearGuide').classList.toggle('dark',false)
 $('hearGuide').setAttribute('aria-pressed','false')
 $('hearPlayIco').hidden=false
 $('hearStopIco').hidden=true
 $('hearLabel').textContent=say('hearHelp')||'Hear guide'
}
$('hearGuide').onclick=()=>{
 if(guidePlaying){stopGuide();return}
 const l=typeof getUiLang==='function'?getUiLang():'en'
 const text=say('guideSpeech')||'Tap Speak to record your message, or Type to write it. Choose Audio output, pick any language, select a standard voice or your own cloned voice, and tap Create audio to share.'
 stopGuide()
 guidePlaying=true
 $('guideText').textContent=text
 $('guideBox').hidden=false
 $('hearGuide').classList.toggle('dark',true)
 $('hearGuide').setAttribute('aria-pressed','true')
 $('hearPlayIco').hidden=true
 $('hearStopIco').hidden=false
 $('hearLabel').textContent=say('stop')||'Stop'
 const au=$('guideAudio')
 const playFile=src=>{
  if(!au)return
  au.hidden=false
  au.onended=()=>{if(guidePlaying)stopGuide()}
  au.onerror=()=>{if($('note'))$('note').textContent='Tap Play on the guide player above to listen.'}
  if(!au.getAttribute?.('src')||au.getAttribute('src')!==src){au.src=src;au.load?.()}
  try{au.currentTime=0}catch{}
  const p=au.play?.()
  if(p&&typeof p.catch==='function')p.catch(()=>{if($('note'))$('note').textContent='Tap Play on the guide player above to listen.'})
 }
 if(guideLangs.has(l)){playFile('/samples/guide-'+l+'.mp3');return}
 if(typeof speechSynthesis!=='undefined'){
  const bcp=(l==='od'?'or':l)
  const hasVoice=speechSynthesis.getVoices?.().some(v=>v.lang?.toLowerCase().startsWith(bcp))
  if(hasVoice){
   if(au)au.hidden=true
   const u=new SpeechSynthesisUtterance(text)
   u.lang=bcp+'-IN'
   u.onend=()=>{if(guidePlaying)stopGuide()}
   u.onerror=()=>playFile('/samples/guide-en.mp3')
   speechSynthesis.speak(u)
   return
  }
 }
 playFile('/samples/guide-en.mp3')
}

$('copyText').onclick=async()=>{
 const copyLabel=say('copy')||'Copy'
 try{await navigator.clipboard.writeText($('spoken').textContent);$('copyText').textContent='✓';setTimeout(()=>{$('copyText').textContent=copyLabel},2000);$('note').textContent='Copied.'}
 catch{$('note').textContent='Select the text above to copy.'}
}

const threadUrls=[],turns=[]
const SAVED_KEY='suno-saved-msgs',PAGE_SIZE=4
let historyOpen=false,historyPage=1,historyKind='all',searchMatches=null,searchScores=null,pendingAudioLinkId=null,pendingVersionFromId=null,focusedTurnId=null
const isAudioTurn=t=>Boolean(t&&(t.audioBlob||t.sampleUrl||t.hasAudio||String(t.sig||'').includes('|aud|')))
const dayKey=ts=>{
 const d=new Date(ts||Date.now())
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
}
const fmtStamp=ts=>{
 if(!ts)return ''
 const d=new Date(ts),today=dayKey(Date.now()),k=dayKey(ts)
 const hm=d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})
 if(k===today)return 'Today, '+hm
 const yest=dayKey(Date.now()-86400000)
 if(k===yest)return 'Yesterday, '+hm
 return d.toLocaleDateString([],{month:'short',day:'numeric'})+', '+hm
}
async function historyAudioDb(action,id=null,blob=null){
 if(typeof indexedDB==='undefined')return action==='getAll'?new Map():null
 const buf=action==='save'&&blob?await blob.arrayBuffer().catch(()=>null):null
 return new Promise(resolve=>{
  try{
   const open=indexedDB.open('suno-history-audio',1)
   open.onupgradeneeded=()=>open.result.createObjectStore('audio')
   open.onerror=()=>resolve(action==='getAll'?new Map():null)
   open.onsuccess=()=>{
    const db=open.result,tx=db.transaction('audio',action==='getAll'?'readonly':'readwrite')
    const store=tx.objectStore('audio')
    if(action==='getAll'){
     const kr=store.getAllKeys(),vr=store.getAll()
     tx.oncomplete=()=>{
      db.close()
      const m=new Map()
      for(let i=0;i<(kr.result||[]).length;i++){
       const r=vr.result[i]
       if(r?.bytes)m.set(String(kr.result[i]),new Blob([r.bytes],{type:r.type||'audio/mpeg'}))
      }
      resolve(m)
     }
     tx.onabort=()=>{db.close();resolve(new Map())}
     return
    }
    if(action==='save'&&id&&buf)store.put({bytes:buf,type:blob.type||'audio/mpeg'},id)
    else if(action==='delete'&&id)store.delete(id)
    else if(action==='clear')store.clear()
    tx.oncomplete=()=>{db.close();resolve(true)}
    tx.onabort=()=>{db.close();resolve(false)}
   }
  }catch{resolve(action==='getAll'?new Map():null)}
 })
}
function loadSavedTurns(){
 try{
  const list=JSON.parse(localStorage.getItem(SAVED_KEY)||'[]')
  if(Array.isArray(list))for(const it of list.slice(0,50))if(it?.targetText)turns.push({...it,ts:it.ts||Date.now(),id:it.id||('m'+Math.random().toString(36).slice(2,9))})
 }catch{}
}
async function hydrateTurnAudios(){
 if(!turns.length)return
 const map=await historyAudioDb('getAll')
 if(!turns.length)return
 let changed=false
 for(const t of turns){
  const b=map.get(t.id)
  if(b){t.audioBlob=b;t.hasAudio=true;changed=true}
  const sb=map.get('src:'+t.id)
  if(sb){t.sourceAudioBlob=sb;t.hasSourceAudio=true;changed=true}
 }
 if(changed)renderTurnList()
}
function persistTurns(){
 try{
  const compact=turns.slice(0,50).map(({id,ts,kind,lang,sourceText,targetText,voiceLabel,category,hasAudio,hasSourceAudio,linkedAudioId,linkedTextId,sig})=>({id,ts,kind,lang,sourceText,targetText,...(voiceLabel?{voiceLabel}:{}),category,hasAudio:Boolean(hasAudio||String(sig||'').includes('|aud|')),...(hasSourceAudio?{hasSourceAudio:true}:{}),...(linkedAudioId?{linkedAudioId}:{}),...(linkedTextId?{linkedTextId}:{}),sig}))
  localStorage.setItem(SAVED_KEY,JSON.stringify(compact))
 }catch{}
}
function findLinkedAudio(t){
 if(!t||isAudioTurn(t))return null
 if(t.linkedAudioId){
  const exact=turns.find(a=>a.id===t.linkedAudioId&&isAudioTurn(a))
  if(exact)return exact
 }
 return turns.find(a=>isAudioTurn(a)&&a.lang===t.lang&&(a.targetText===t.targetText||(t.sourceText&&a.sourceText===t.sourceText)))||null
}
function jumpToHistoryTurn(targetId){
 const target=turns.find(x=>x.id===targetId)
 if(!target)return
 if(!historyOpen)setHistoryOpen(true)
 searchMatches=null;searchScores=null
 if($('searchReset'))$('searchReset').hidden=true
 if($('searchStatus'))$('searchStatus').hidden=true
 if($('historyDate'))$('historyDate').value='all'
 historyKind=isAudioTurn(target)?'audio':'all'
 syncHistoryTabUi()
 const list=filteredTurns()
 const idx=list.findIndex(x=>x.id===targetId)
 historyPage=idx>=0?Math.floor(idx/PAGE_SIZE)+1:1
 focusedTurnId=targetId
 renderTurnList()
 const card=typeof document.querySelector==='function'?document.querySelector('[data-turn-id="'+targetId+'"]'):null
 card?.scrollIntoView?.({behavior:'smooth',block:'center'})
 setTimeout(()=>{if(focusedTurnId===targetId){focusedTurnId=null;card?.classList?.remove?.('linked-focus')}},2200)
}
loadSavedTurns()
function syncDateOptions(){
 const sel=$('historyDate')
 if(!sel||typeof document.createElement!=='function')return
 const prev=sel.value||'all'
 const days=[...new Set(turns.map(t=>dayKey(t.ts)))]
 sel.textContent=''
 const add=(v,lbl)=>{const o=document.createElement('option');o.value=v;o.textContent=lbl;sel.append(o)}
 add('all','All dates')
 add('today','Today')
 add('7d','Last 7 days')
 const today=dayKey(Date.now()),yest=dayKey(Date.now()-86400000)
 for(const k of days){
  if(k===today||k===yest)continue
  const [y,m,d]=k.split('-').map(Number)
  add(k,new Date(y,m-1,d).toLocaleDateString([],{month:'short',day:'numeric'}))
 }
 sel.value=[...sel.options].some(o=>o.value===prev)?prev:'all'
 if(typeof syncSunoSelect==='function')syncSunoSelect(sel)
}
function filteredTurns(){
 let base=searchMatches||turns
 if(historyKind==='audio')base=base.filter(t=>isAudioTurn(t))
 else if(historyKind==='text')base=base.filter(t=>!isAudioTurn(t))
 const f=$('historyDate')?.value||'all'
 if(f==='all')return base
 if(f==='today'){const tk=dayKey(Date.now());return base.filter(t=>dayKey(t.ts)===tk)}
 if(f==='7d'){const cut=Date.now()-7*86400000;return base.filter(t=>(t.ts||0)>=cut)}
 return base.filter(t=>dayKey(t.ts)===f)
}
function syncHistoryTabUi(){
 const aud=turns.filter(t=>isAudioTurn(t)).length
 const txt=turns.length-aud
 if($('histAllCount'))$('histAllCount').textContent=String(turns.length)
 if($('histAudioCount'))$('histAudioCount').textContent=String(aud)
 if($('histTextCount'))$('histTextCount').textContent=String(txt)
 for(const [id,k] of [['histAll','all'],['histAudio','audio'],['histText','text']]){
  const el=$(id)
  if(!el)continue
  const active=historyKind===k
  el.classList.toggle('chosen',active)
  el.setAttribute('aria-selected',String(active))
 }
 if($('historyCount')){
  const parts=[]
  if(aud)parts.push(aud+' Audio')
  if(txt)parts.push(txt+' Text')
  $('historyCount').textContent=parts.length?parts.join(' · '):String(turns.length)
 }
}
function setHistoryKind(next){
 historyKind=next==='audio'||next==='text'?next:'all'
 historyPage=1
 syncHistoryTabUi()
 renderTurnList()
}
let audiosHydrated=false
function setHistoryOpen(open){
 historyOpen=Boolean(open)
 $('historyBody').hidden=!historyOpen
 $('historyToggle')?.setAttribute('aria-expanded',String(historyOpen))
 if($('historyToggleLabel'))$('historyToggleLabel').textContent=historyOpen?'Hide':'View'
 if(historyOpen){
  if(!audiosHydrated){audiosHydrated=true;hydrateTurnAudios()}
  syncDateOptions();renderTurnList()
 }
}
function renderTurnList(){
 if(typeof document.createElement!=='function'||typeof $('threadList')?.append!=='function')return
 while(threadUrls.length)URL.revokeObjectURL(threadUrls.pop())
 $('thread').hidden=!turns.length
 syncHistoryTabUi()
 if(!turns.length){$('threadList').textContent='';return}
 syncDateOptions()
 const list=filteredTurns()
 const totalPages=Math.max(1,Math.ceil(list.length/PAGE_SIZE))
 if(historyPage>totalPages)historyPage=totalPages
 if(historyPage<1)historyPage=1
 const pageItems=list.slice((historyPage-1)*PAGE_SIZE,historyPage*PAGE_SIZE)
 $('threadList').textContent=''
 if(!pageItems.length){
  const empty=document.createElement('p')
  empty.className='hint'
  empty.textContent=historyKind==='text'?'No saved text translations yet.':historyKind==='audio'?'No saved audio messages yet.':'No messages match this filter or search.'
  $('threadList').append(empty)
 }
 for(const t of pageItems){
  const hasAud=isAudioTurn(t)
  const linkedAudio=!hasAud?findLinkedAudio(t):null
  const item=document.createElement('div')
  item.className='turn '+t.kind+(hasAud?' turn-audio':' turn-text')+(focusedTurnId===t.id?' linked-focus':'')
  if(item.dataset)item.dataset.turnId=t.id
  const head=document.createElement('div')
  head.className='turn-head'
  const meta=document.createElement('small')
  const stamp=fmtStamp(t.ts)
  const kindLbl=t.kind==='doc-ai'?'Document AI':t.kind==='agent'?'Voice Agent':t.kind==='voice-in'?'Spoken':'Typed'
  meta.textContent=(t.lang?langName(t.lang)+' · ':'')+kindLbl+(t.voiceLabel?' · '+t.voiceLabel:'')+(stamp?' · '+stamp:'')
  head.append(meta)
  const badges=document.createElement('div')
  badges.className='pair'
  const typeBadge=document.createElement('span')
  typeBadge.className='turn-type-pill '+(hasAud?'is-audio':'is-text')
  typeBadge.textContent=hasAud?(say('outAudio')||'Audio'):(say('outText')||'Text')
  badges.append(typeBadge)
  if(t.category==='urgent'){
   const cat=document.createElement('span')
   cat.className='prism-badge urgent'
   cat.textContent='Urgent'
   badges.append(cat)
  }
  const sc=searchScores?.get(t.id)
  if(typeof sc==='number'){
   const sp=document.createElement('span')
   sp.className='score-pill'
   sp.textContent=sc+'% match'
   badges.append(sp)
  }
  head.append(badges)
  const dst=document.createElement('p')
  dst.className='turn-dst';dst.dir='auto';dst.textContent=t.targetText
  item.append(head,dst)
  if(t.sourceText&&t.sourceText!==t.targetText){
   const src=document.createElement('p')
   src.className='turn-src';src.dir='auto';src.textContent=t.sourceText
   item.append(src)
  }
  if(t.audioBlob||t.sampleUrl){
   const row=document.createElement('div')
   row.className='turn-audio-row'
   const u=t.audioBlob?URL.createObjectURL(t.audioBlob):t.sampleUrl
   if(t.audioBlob)threadUrls.push(u)
   const au=document.createElement('audio');au.src=u
   const slot=document.createElement('div');slot.className='turn-audio-slot'
   row.append(au,slot)
   if(typeof mountAudioPlayer==='function')mountAudioPlayer(au,slot)
   else au.controls=true
   const btns=document.createElement('div');btns.className='pair turn-audio-btns'
   const ext=t.audioBlob?.type==='audio/wav'?'wav':'mp3'
   const fname=audioFilename(t.sourceText||t.targetText,ext)
   if(t.audioBlob){
    const sh=document.createElement('button')
    sh.type='button';sh.className='pill primary-share'
    sh.textContent=say('shareAudio')||'Share audio'
    sh.onclick=shareBlob(t.audioBlob,u,fname)
    btns.append(sh)
   }
   const dl=document.createElement('a')
   dl.className='pill';dl.href=u;dl.download=fname;dl.textContent=say('download')||'Download audio'
   btns.append(dl)
   row.append(btns)
   item.append(row)
  }
  const act=document.createElement('div')
  act.className='turn-actions'
  const st=document.createElement('button')
  st.type='button';st.className='pill'+(hasAud?'':' primary-share')
  st.textContent='Share text'
  st.onclick=async()=>{
   if(typeof navigator!=='undefined'&&typeof navigator.share==='function'){
    try{await navigator.share({text:t.targetText});return}catch(e){if(e.name==='AbortError')return}
   }
   try{
    await navigator.clipboard.writeText(t.targetText)
    st.textContent='Copied ✓'
    setTimeout(()=>{st.textContent='Share text'},1800)
   }catch{$('note').textContent='Tap Copy to share this message.'}
  }
  act.append(st)
  const cp=document.createElement('button')
  cp.type='button';cp.className='pill';cp.textContent=say('copy')||'Copy'
  cp.onclick=async()=>{
   try{await navigator.clipboard.writeText(t.targetText);cp.textContent='✓';setTimeout(()=>{cp.textContent=say('copy')||'Copy'},1500)}catch{}
  }
  const canMakeAudio=Boolean(langIndex[t.lang]<=11||(t.lang==='as'&&ownClip()))
  if(!hasAud&&linkedAudio){
   const stBadge=document.createElement('span')
   stBadge.className='turn-linked-status'
   stBadge.textContent='✓ Audio already created'
   act.append(stBadge)
   const vw=document.createElement('button')
   vw.type='button';vw.className='pill'
   vw.textContent='View audio →'
   vw.onclick=()=>jumpToHistoryTurn(linkedAudio.id)
   act.append(vw)
  }
  if(!hasAud&&canMakeAudio&&!linkedAudio){
   const mk=document.createElement('button')
   mk.type='button';mk.className='pill'
   mk.textContent=(say('createAudio')||'Create audio')+' ▶'
   mk.onclick=()=>{
    pendingAudioLinkId=t.id
    loadTurnIntoComposer(t,true,true)
   }
   act.append(mk)
  }
  const hasSrcWav=Boolean(t.sourceAudioBlob)
  if(hasSrcWav||(t.sourceText||t.targetText)){
   const reuse=document.createElement('button')
   reuse.type='button';reuse.className='pill turn-version-btn'
   reuse.textContent=hasSrcWav?'Reuse audio':'Reuse text'
   reuse.onclick=()=>loadTurnIntoComposer(t,false)
   act.append(reuse)
   if(hasAud||linkedAudio||!canMakeAudio){
    const rg=document.createElement('button')
    rg.type='button';rg.className='pill turn-regen-btn'
    rg.textContent='Regenerate'
    rg.onclick=()=>loadTurnIntoComposer(t,true)
    act.append(rg)
   }
  }
  act.append(cp)
  item.append(act)
  $('threadList').append(item)
 }
 if($('historyPager')){
  $('historyPager').hidden=list.length<=PAGE_SIZE
  $('historyPage').textContent='Page '+historyPage+' of '+totalPages+' ('+list.length+')'
  $('historyPrev').disabled=historyPage<=1
  $('historyNext').disabled=historyPage>=totalPages
 }
}
renderTurnList()
$('historyToggle').onclick=()=>setHistoryOpen(!historyOpen)
$('histAll').onclick=()=>setHistoryKind('all')
$('histAudio').onclick=()=>setHistoryKind('audio')
$('histText').onclick=()=>setHistoryKind('text')
$('historyDate').onchange=()=>{historyPage=1;renderTurnList()}
$('historyPrev').onclick=()=>{if(historyPage>1){historyPage--;renderTurnList()}}
$('historyNext').onclick=()=>{historyPage++;renderTurnList()}
function shareBlob(blob,url,filename='voice-message.mp3'){
 return async()=>{
  const type=blob?.type||'audio/mpeg'
  try{
   const b=blob||await (await fetch(url)).blob()
   const file=new File([b],filename,{type})
   if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}
  }catch(e){if(e.name==='AbortError')return}
  const ownUrl=!url&&blob?URL.createObjectURL(blob):null
  const a=document.createElement('a')
  a.href=url||ownUrl
  a.download=filename
  a.click()
  if(ownUrl)setTimeout(()=>URL.revokeObjectURL(ownUrl),10000)
  $('note').textContent='Audio downloaded ('+filename+').'
 }
}
function applySpeakRecording(wav,caption=''){
 recordedWav=wav
 if(sttUrl)URL.revokeObjectURL(sttUrl)
 sttUrl=URL.createObjectURL(wav)
 $('sttPreview').src=sttUrl
 $('sttPreview').hidden=false
 $('sttPreview').load?.()
 $('sttPreview').dispatchEvent?.(new Event('loadedmetadata'))
 $('sttDock').hidden=false
 $('sttAgain').hidden=false
 $('sttClear').hidden=false
 $('speakBox').hidden=mode!=='speak'
 if($('liveCaption')){
  if(caption){$('liveCaption').textContent=caption;$('liveCaption').hidden=false}
  else{$('liveCaption').textContent='';$('liveCaption').hidden=true}
 }
 syncSpeakReady()
}
function applyTurnSettings(t,preferAudio=isAudioTurn(t)){
 if(Object.hasOwn(langIndex,t.lang)){
  $('lang').value=t.lang
  storePref(langKeyFor(mode),t.lang)
  if(langIndex[t.lang]<=11)storePref(audioLangKeyFor(mode),t.lang)
 }
 if(preferAudio&&voiceMode()==='text'&&typeof $('outAudio')?.onclick==='function')$('outAudio').onclick()
 syncVoiceChoice()
}
function loadTurnIntoComposer(t,autoRegenerate=false,forceAudio=false){
 if(!t)return
 if(t.sourceAudioBlob){
  setMode('speak')
  transcribedOut=(t.sourceText&&t.targetText)?{lang:t.lang,transcript:t.sourceText,translated:t.targetText}:null
  applySpeakRecording(t.sourceAudioBlob,t.sourceText?'Saved recording: '+t.sourceText:'')
  applyTurnSettings(t,forceAudio||isAudioTurn(t))
  pendingVersionFromId=t.id
  saveComposeDraft()
  $('composeCard')?.scrollIntoView?.({behavior:'smooth',block:'center'})
  if(autoRegenerate){handleSpeakGo();return}
  $('note').textContent='Old spoken audio loaded — pick any language or voice, then tap '+makeLabel()+'.'
  focusQuiet($('makeSpeak'))
  return
 }
 const src=(t.sourceText||t.targetText||'').trim()
 if(!src)return
 setMode('type')
 applyTurnSettings(t,forceAudio||isAudioTurn(t))
 pendingVersionFromId=t.id
 if(t.sourceText&&t.targetText)cachedTextResult={msg:src,lang:t.lang,translated:t.targetText}
 else cachedTextResult=null
 input(src)
 lastMsgVal=$('msg').value
 saveDraftMeta()
 $('composeCard')?.scrollIntoView?.({behavior:'smooth',block:'center'})
 if(autoRegenerate){handleTextGo();return}
 $('note').textContent='Input preserved for a new version — pick a language or voice, then tap '+makeLabel()+'.'
 focusQuiet($('msg'))
}
const loadTurnForNewVersion=t=>loadTurnIntoComposer(t,false)
function currentVoiceMeta(){
 if(voiceMode()==='text')return {tag:'txt',label:''}
 if(voiceMode()==='own'){
  const label=(typeof activeProfile!=='undefined'&&activeProfile?.label)||'My voice'
  return {tag:'own:'+label,label}
 }
 const sp=selectedSpeaker()
 return {tag:'std:'+sp,label:sp[0].toUpperCase()+sp.slice(1)}
}
function addTurn(kind,lang,targetText,audioBlob,sampleUrl,sourceText='',sourceAudioBlob=null){
 if(!targetText)return null
 const hasAud=Boolean(audioBlob||sampleUrl)
 const srcWav=sourceAudioBlob||(kind==='voice-in'&&recordedWav?recordedWav:null)
 const linkFromId=hasAud?pendingAudioLinkId:null
 const fromVersion=pendingVersionFromId
 if(hasAud)pendingAudioLinkId=null
 pendingVersionFromId=null
 const vm=hasAud?currentVoiceMeta():{tag:'txt',label:''}
 const sig=kind+'|'+(hasAud?'aud:'+vm.tag:'txt')+'|'+lang+'|'+targetText
 if(!linkFromId&&!fromVersion&&turns[0]?.sig===sig){
  if(audioBlob&&turns[0].audioBlob!==audioBlob){
   turns[0].audioBlob=audioBlob;turns[0].hasAudio=true
   historyAudioDb('save',turns[0].id,audioBlob)
  }
  if(srcWav&&turns[0].sourceAudioBlob!==srcWav){
   turns[0].sourceAudioBlob=srcWav;turns[0].hasSourceAudio=true
   historyAudioDb('save','src:'+turns[0].id,srcWav)
  }
  persistTurns()
  renderTurnList()
  return turns[0]
 }
 searchMatches=null;searchScores=null
 if($('searchReset'))$('searchReset').hidden=true
 if($('searchStatus'))$('searchStatus').hidden=true
 const entry={id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),ts:Date.now(),kind,lang,sourceText,targetText,...(hasAud&&vm.label?{voiceLabel:vm.label}:{}),audioBlob,sampleUrl,hasAudio:hasAud,...(srcWav?{sourceAudioBlob:srcWav,hasSourceAudio:true}:{}),sig}
 if(hasAud){
  const matchedText=turns.find(prev=>!isAudioTurn(prev)&&(prev.id===linkFromId||(prev.lang===lang&&(prev.targetText===targetText||(sourceText&&prev.sourceText===sourceText)))))
  if(matchedText){
   matchedText.linkedAudioId=entry.id
   entry.linkedTextId=matchedText.id
  }
 }
 turns.unshift(entry)
 while(turns.length>50){
  const dropped=turns.pop()
  if(dropped?.id){historyAudioDb('delete',dropped.id);historyAudioDb('delete','src:'+dropped.id)}
 }
 if(!linkFromId&&historyKind!=='all'&&historyKind!==(hasAud?'audio':'text'))historyKind='all'
 historyPage=1
 persistTurns()
 if(audioBlob)historyAudioDb('save',entry.id,audioBlob)
 if(srcWav)historyAudioDb('save','src:'+entry.id,srcWav)
 renderTurnList()
 return entry
}
$('clearThread').onclick=()=>{
 while(threadUrls.length)URL.revokeObjectURL(threadUrls.pop())
 turns.length=0
 searchMatches=null;searchScores=null;historyPage=1
 persistTurns()
 historyAudioDb('clear')
 $('searchQuery').value=''
 $('searchStatus').hidden=true
 $('searchReset').hidden=true
 $('threadList').textContent=''
 setHistoryOpen(false)
 $('thread').hidden=true
}
function showPrism(cat,urgent){
 const b=$('prismBadge')
 if(!b)return
 if(!urgent){b.textContent='';b.hidden=true;return}
 b.textContent='Urgent'
 b.className='prism-badge urgent'
 b.hidden=false
}
async function runPrism(text,turnEntry,accessCode=''){
 if(!live||!text||typeof fetch!=='function')return
 try{
  const headers={'Content-Type':'application/json',...(locked&&accessCode?{'x-suno-code':accessCode}:{})}
  const r=await fetch('/api/classify',{method:'POST',headers,body:JSON.stringify({text:text.slice(0,500)})})
  if(!r.ok)return
  const v=await r.json()
  showPrism(v.category,Boolean(v.urgent))
  if(turnEntry){
   turnEntry.category=v.urgent?'urgent':''
   persistTurns()
   if(v.urgent)renderTurnList()
  }
 }catch{}
}
const ACCESS_KEY='suno-access-session',ACCESS_TTL=30*60*1000
let sessionTimerId=null
function loadAccessSession(){
 try{
  if(typeof sessionStorage==='undefined')return null
  const raw=JSON.parse(sessionStorage.getItem(ACCESS_KEY)||'null')
  if(!raw?.code||!raw?.expiresAt)return null
  if(Date.now()>=raw.expiresAt){sessionStorage.removeItem(ACCESS_KEY);return null}
  return raw
 }catch{return null}
}
function saveAccessSession(code){
 if(!code)return
 try{
  if(typeof sessionStorage!=='undefined')sessionStorage.setItem(ACCESS_KEY,JSON.stringify({code,expiresAt:Date.now()+ACCESS_TTL}))
 }catch{}
 syncSessionUi()
}
function clearAccessSession(msg=''){
 try{if(typeof sessionStorage!=='undefined')sessionStorage.removeItem(ACCESS_KEY)}catch{}
 if($('pass'))$('pass').value=''
 if(sessionTimerId){clearInterval(sessionTimerId);sessionTimerId=null}
 const box=$('sessionTimer')
 if(box){box.hidden=true;box.classList.remove('warn')}
 if(msg&&$('note'))$('note').textContent=msg
}
function formatCountdown(ms){
 const total=Math.max(0,Math.ceil(ms/1000))
 const m=String(Math.floor(total/60)).padStart(2,'0')
 const s=String(total%60).padStart(2,'0')
 return m+':'+s
}
function syncSessionUi(){
 const box=$('sessionTimer'),lbl=$('sessionLeft')
 if(!box||!lbl)return
 if(!locked){clearAccessSession();return}
 const s=loadAccessSession()
 if(!s){
  box.hidden=true
  box.classList.remove('warn')
  if(sessionTimerId){clearInterval(sessionTimerId);sessionTimerId=null}
  return
 }
 const tick=()=>{
  const cur=loadAccessSession()
  if(!cur){clearAccessSession('Access key expired after 30 minutes. Enter it again to continue.');return}
  const left=cur.expiresAt-Date.now()
  lbl.textContent='Access key expires in '+formatCountdown(left)
  box.classList.toggle('warn',left<=120000)
  box.hidden=false
 }
 tick()
 if(!sessionTimerId)sessionTimerId=setInterval(tick,1000)
}
function consumeAccessCode(){
 const saved=loadAccessSession()
 if(saved?.code)return saved.code
 const c=$('pass').value.trim()
 $('pass').value=''
 return c
}
async function runSemanticSearch(){
 const q=$('searchQuery').value.trim()
 if(!q){searchMatches=null;searchScores=null;historyPage=1;$('searchReset').hidden=true;$('searchStatus').hidden=true;renderTurnList();return}
 if(!turns.length)return
 const code=locked?consumeAccessCode():''
 if(live&&locked&&!code){
  showAccess('Enter your access code once to unlock for 30 minutes.','',()=>runSemanticSearch())
  return
 }
 if(!live){
  const ql=q.toLowerCase()
  searchMatches=turns.filter(t=>(t.targetText+' '+(t.sourceText||'')).toLowerCase().includes(ql))
  searchScores=null;historyPage=1
  $('searchStatus').textContent='Showing '+searchMatches.length+' match(es). Connect a Sarvam API key for AI meaning search.'
  $('searchStatus').hidden=false;$('searchReset').hidden=false
  renderTurnList()
  return
 }
 $('searchBtn').disabled=true
 $('searchStatus').textContent='Searching by meaning…'
 $('searchStatus').hidden=false
 try{
  const headers={'Content-Type':'application/json',...(locked?{'x-suno-code':code}:{})}
  const r=await fetch('/api/search',{method:'POST',headers,body:JSON.stringify({query:q,items:turns.slice(0,25).map(t=>({id:t.id,text:((t.sourceText?t.sourceText+' | ':'')+t.targetText).slice(0,2200)}))})})
  const v=await r.json().catch(()=>({}))
  if(r.status===401){clearAccessSession();showAccess('Enter your access code once to unlock for 30 minutes.','Invalid access code.',()=>runSemanticSearch());return}
  if(!r.ok)throw Error(v.error||'Search failed.')
  if(locked&&code&&!loadAccessSession())saveAccessSession(code)
  searchScores=new Map((v.matches||[]).map(m=>[m.id,m.score]))
  const ranked=(v.matches||[]).filter(m=>m.score>=25).map(m=>turns.find(t=>t.id===m.id)).filter(Boolean)
  searchMatches=ranked.length?ranked:(v.matches||[]).slice(0,3).map(m=>turns.find(t=>t.id===m.id)).filter(Boolean)
  historyPage=1
  $('searchStatus').textContent='Ranked '+searchMatches.length+' message(s) by meaning.'
  $('searchReset').hidden=false
  renderTurnList()
 }catch(e){
  $('searchStatus').textContent=e.message
 }finally{$('searchBtn').disabled=false}
}
$('searchBtn').onclick=runSemanticSearch
$('searchReset').onclick=()=>{searchMatches=null;searchScores=null;historyPage=1;$('searchQuery').value='';$('searchStatus').hidden=true;$('searchReset').hidden=true;renderTurnList()}
$('searchQuery').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();runSemanticSearch()}}
function showTranslation(text,lang,label='Translation'){
 resultMode=mode
 $('resultLabel').textContent=label
 $('prismBadge').hidden=true;$('prismBadge').textContent=''
 $('pipelineTag').textContent='';$('pipelineTag').hidden=true
 $('spoken').textContent=text
 $('spoken').lang=lang==='od'?'or':lang
 $('result').hidden=false
 $('result').focus()
}

const jobs=new Map()
let jobSeq=0,jobTicker=null
function jobStages(job){
 if(job.stages?.length)return job.stages
 const name=langName(job.lang)
 if(job.textOnly)return['Translating into '+name+'…','Refining natural phrasing…']
 return['Translating into '+name+'…','Synthesizing '+name+' audio…','Cloning natural voice warmth…']
}
function syncJobTick(){
 if(typeof document.createElement!=='function')return
 if(!jobs.size){if(jobTicker){clearInterval(jobTicker);jobTicker=null};return}
 if(!jobTicker)jobTicker=setInterval(syncJobTick,1000)
 for(const [id,job] of jobs){
  const el=document.querySelector('[data-job-id="'+id+'"]')
  if(!el)continue
  const sec=Math.max(0,Math.floor((Date.now()-(job.startedAt||Date.now()))/1000))
  const tEl=el.querySelector('.lp-time')
  if(tEl)tEl.textContent=sec+'s'
  const lines=jobStages(job)
  const sEl=el.querySelector('.job-stage-text')
  if(sEl&&lines.length>1)sEl.textContent=lines[Math.floor(sec/3)%lines.length]
 }
}
function renderJobs(){
 const box=$('jobs')
 if(!box)return
 if(typeof document.createElement!=='function'){box.hidden=!jobs.size;$('cancel').hidden=!jobs.size;return}
 box.textContent=''
 box.hidden=!jobs.size
 $('cancel').hidden=!jobs.size
 for(const [id,job] of jobs){
  const row=document.createElement('div')
  row.className='job-pill';row.dataset.jobId=String(id)
  const head=document.createElement('div')
  head.className='job-head'
  const lbl=document.createElement('div')
  lbl.className='job-label'
  const dot=document.createElement('span')
  dot.className='lp-dot';dot.setAttribute('aria-hidden','true')
  const txt=document.createElement('span')
  txt.className='job-stage-text'
  txt.textContent=jobStages(job)[0]
  lbl.append(dot,txt)
  const meta=document.createElement('div')
  meta.className='job-meta'
  const tm=document.createElement('span')
  tm.className='lp-time'
  tm.textContent=Math.max(0,Math.floor((Date.now()-(job.startedAt||Date.now()))/1000))+'s'
  const btn=document.createElement('button')
  btn.type='button'
  btn.className='pill'
  btn.textContent=say('stop')||'Cancel'
  btn.onclick=()=>{
   job.ctrl.abort()
   jobs.delete(id)
   renderJobs()
   $('note').textContent='Cancelled '+langName(job.lang)+'.'
  }
  meta.append(tm,btn)
  head.append(lbl,meta)
  const track=document.createElement('div')
  track.className='lp-track'
  const fill=document.createElement('div')
  fill.className='lp-fill is-indet'
  track.append(fill)
  row.append(head,track)
  box.append(row)
 }
 syncJobTick()
}

function setSttStatus(msg='',isErr=false){
 const el=$('sttStatus')
 if(!el)return
 el.textContent=msg
 el.hidden=!msg
 el.classList.toggle('err',Boolean(isErr))
}
function syncSpeakReady(){
 const btn=$('makeSpeak')
 const ready=Boolean(recordedWav&&!sttRecording)
 btn.disabled=false
 btn.classList.toggle('btn-idle',!ready)
 $('sttBtn').hidden=Boolean(recordedWav&&!sttRecording)
 if(ready||sttRecording)setGoPrompt('')
}
function syncTextReady(){
 const btn=$('make')
 const ready=Boolean($('msg').value.trim())
 btn.disabled=false
 btn.classList.toggle('btn-idle',!ready)
 if(ready)setGoPrompt('')
}
function makeLabel(){
 return voiceMode()==='text'?(say('translate')||'Translate'):(say('createAudio')||'Create audio')+' ▶'
}
function syncActionLabels(){
 const lbl=makeLabel()
 $('makeSpeak').textContent=lbl
 $('make').textContent=lbl
}
function syncVoiceLabel(){
 if(typeof rebuildVoiceSelect==='function')rebuildVoiceSelect()
}
function autoSizeMsg(){
 const el=$('msg')
 if(!el||$('typeBox')?.hidden||!el.clientWidth)return
 const y=typeof scrollY==='number'?scrollY:0
 el.style.height='auto'
 const border=Math.max(0,el.offsetHeight-el.clientHeight)
 const maxH=Math.max(120,Math.min(Math.round((typeof innerHeight==='number'?innerHeight:800)*0.55),460))
 const next=el.scrollHeight+border
 el.style.height=Math.min(next,maxH)+'px'
 el.style.overflowY=next>maxH?'auto':'hidden'
 if(typeof scrollTo==='function'&&scrollY!==y)try{scrollTo({left:scrollX,top:y,behavior:'instant'})}catch{scrollTo(scrollX,y)}
}
function refresh(keepOutput=false){
 epoch++
 syncSpeakReady()
 syncTextReady()
 syncActionLabels()
 syncVoiceLabel()
 if(!keepOutput){
  resultMode=null
  for(const job of jobs.values())job.ctrl.abort()
  jobs.clear()
  renderJobs()
  $('resultLabel').textContent='Translation'
  $('result').hidden=$('player').hidden=true
  $('audio').pause();$('audio').removeAttribute('src')
  if(mp3)URL.revokeObjectURL(mp3)
  $('share').onclick=null;$('save').removeAttribute('href')
 }
 $('count').textContent=$('msg').value.length+' / 1000'
 $('speakBox').hidden=mode!=='speak'
 $('typeBox').hidden=mode!=='type'
 if(mode==='type')autoSizeMsg()
 if(!keepOutput&&!jobs.size)$('note').textContent=''
}
function input(str){$('msg').value=str.slice(0,1000);refresh()}
if(typeof applyI18n==='function')applyI18n()
const DRAFT_KEY='suno-draft'
async function draftDb(action,wav=null){
 if(typeof indexedDB==='undefined')return null
 const buf=action==='save'&&wav?await wav.arrayBuffer().catch(()=>null):null
 return new Promise(resolve=>{
  try{
   const open=indexedDB.open('suno-draft',1)
   open.onupgradeneeded=()=>open.result.createObjectStore('draft')
   open.onerror=()=>resolve(null)
   open.onsuccess=()=>{
    const db=open.result,tx=db.transaction('draft',action==='get'?'readonly':'readwrite')
    const store=tx.objectStore('draft')
    const req=action==='save'&&buf?store.put({bytes:buf,type:wav.type||'audio/wav'},'speak-wav'):action==='clear'?store.delete('speak-wav'):store.get('speak-wav')
    tx.oncomplete=()=>{
     db.close()
     if(action!=='get')return resolve(true)
     const r=req.result
     if(r?.bytes instanceof Blob)return resolve(r.bytes)
     if(r?.bytes)return resolve(new Blob([r.bytes],{type:r.type||'audio/wav'}))
     resolve(r instanceof Blob?r:null)
    }
    tx.onabort=()=>{db.close();resolve(null)}
   }
  }catch{resolve(null)}
 })
}
function audioFilename(text,ext='mp3'){
 const cleaned=String(text||'').replace(/[\\/:*?"<>|\r\n.,!?;:'"()[\]{}]+/g,' ').trim()
 const words=cleaned.split(/\s+/).filter(Boolean).slice(0,6)
 const base=words.join('-').slice(0,48).replace(/-+$/,'')
 return (base||'voice-message')+'.'+ext
}
function saveDraftMeta(extra={}){
 try{
  if(typeof sessionStorage==='undefined'||(!draftReady&&!extra.pendingReturn))return
  const msg=$('msg')?.value||''
  if(!recordedWav&&!msg.trim()){sessionStorage.removeItem(DRAFT_KEY);return}
  let existing=null
  try{existing=JSON.parse(sessionStorage.getItem(DRAFT_KEY)||'null')}catch{}
  sessionStorage.setItem(DRAFT_KEY,JSON.stringify({
   mode,
   msg,
   transcribedOut,
   pendingReturn:extra.pendingReturn!==undefined?Boolean(extra.pendingReturn):Boolean(existing?.pendingReturn),
   returnTo:location.pathname==='/'?'/?voice=saved#message':'/playground?voice=saved'
  }))
 }catch{}
}
async function saveComposeDraft(extra={}){
 saveDraftMeta(extra)
 if(recordedWav)await draftDb('save',recordedWav)
 else await draftDb('clear')
}
async function openVoiceLibrary(){
 draftReady=true
 await saveComposeDraft({pendingReturn:true})
 location.assign('/my-voice'+(location.pathname==='/'?'?from=home':''))
}
async function restoreComposeDraft(){
 const fromSaved=params.get('voice')==='saved'
 let meta=null
 try{if(typeof sessionStorage!=='undefined')meta=JSON.parse(sessionStorage.getItem(DRAFT_KEY)||'null')}catch{}
 if(!fromSaved&&!meta?.pendingReturn){
  try{if(typeof sessionStorage!=='undefined')sessionStorage.removeItem(DRAFT_KEY)}catch{}
  await draftDb('clear')
  draftReady=true
  return
 }
 if(meta?.mode==='type'||meta?.mode==='speak')setMode(meta.mode)
 if(meta?.msg&&$('msg')){
  $('msg').value=String(meta.msg).slice(0,1000)
  lastMsgVal=$('msg').value
  refresh(true)
 }
 const wav=await draftDb('get')
 if(wav){
  if(meta?.transcribedOut?.transcript)transcribedOut=meta.transcribedOut
  applySpeakRecording(wav,meta?.transcribedOut?.transcript?'Voice message: '+meta.transcribedOut.transcript:'')
 }
 draftReady=true
 saveDraftMeta({pendingReturn:false})
 if(location.search&&fromSaved){
  const q=new URLSearchParams(location.search)
  q.delete('voice')
  const qs=q.toString()
  history.replaceState?.(null,'',location.pathname+(qs?'?'+qs:'')+location.hash)
 }
 if(recordedWav||$('msg')?.value.trim()){
  $('note').textContent=ownClip()?'Saved voice ready with your message.':'Your message was kept.'
 }
}
const hash=new URLSearchParams(location.hash.slice(1))
const fromWidget=hash.get('text')
if(fromWidget){
 draftReady=true
 try{if(typeof sessionStorage!=='undefined')sessionStorage.removeItem(DRAFT_KEY)}catch{}
 draftDb('clear')
 setMode('type');input(fromWidget);lastMsgVal=$('msg').value;history.replaceState(null,'',location.pathname+location.search)
}else{
 if(modeLangOverride){storePref(langKeyFor('speak'),modeLangOverride);modeLangOverride=null}
 setMode('speak');input('')
 restoreComposeDraft()
}
if(typeof document.querySelectorAll==='function'){
 document.querySelectorAll('a[href="/my-voice"]').forEach(a=>a.addEventListener('click',e=>{
  if(!recordedWav&&!$('msg')?.value.trim())return
  e.preventDefault();openVoiceLibrary()
 }))
}

fetch('/api/status').then(r=>r.json()).then(v=>{
 locked=Boolean(v.locked);live=Boolean(v.live)
 hideAccess()
 syncSessionUi()
 choose()
 if(fromWidget){
  if(voiceMode()==='own'&&!ownClip()){setVoiceKind('standard');syncVoiceChoice()}
  $('make').click()
 }
}).catch(()=>{
 hideAccess()
 if(fromWidget){
  if(voiceMode()==='own'&&!ownClip()){setVoiceKind('standard');syncVoiceChoice()}
  $('make').click()
 }
})
function submitAccess(){
 const code=$('pass').value.trim()
 if(!$('pass').value.trim()){
  $('accessErr').textContent='Please enter an access code.'
  $('accessErr').hidden=false
  focusQuiet($('pass'))
  return
 }
 const fn=pendingAction
 pendingAction=null
 hideAccess()
 if(typeof fn==='function')fn()
}
$('accessSubmit').onclick=submitAccess
$('accessCancel').onclick=()=>{pendingAction=null;hideAccess()}
$('accessClose').onclick=()=>{pendingAction=null;hideAccess()}
$('access').addEventListener?.('click',e=>{if(e.target===$('access')){pendingAction=null;hideAccess()}})
$('pass').oninput=()=>{
 syncActionLabels()
 if(!$('accessErr').hidden){$('accessErr').hidden=true;$('accessErr').textContent=''}
}
$('pass').onkeydown=e=>{
 if(e.key!=='Enter')return
 e.preventDefault()
 submitAccess()
}
const onTextChange=()=>{
 const cur=$('msg')?.value||''
 if(cur===lastMsgVal)return
 lastMsgVal=cur
 pendingVersionFromId=null
 refresh(true)
 saveDraftMeta()
}
$('msg').oninput=onTextChange
$('msg').onchange=onTextChange
if(typeof addEventListener==='function')addEventListener('resize',autoSizeMsg,{passive:true})
for(const btn of [$('large'),$('textSize')])btn?.addEventListener?.('click',()=>requestAnimationFrame(autoSizeMsg))
$('lang').onchange=()=>{
 const prevVisible=$('result')&&$('result').hidden===false&&resultMode===mode
 storePref(langKeyFor(),$('lang').value)
 if(langIndex[$('lang').value]<=11)storePref(audioLangKeyFor(),$('lang').value)
 choose()
 if(!prevVisible)return
 const unlocked=!locked||Boolean(loadAccessSession()?.code||$('pass')?.value.trim())
 const hasInput=mode==='speak'?Boolean(recordedWav&&!sttRecording):Boolean($('msg')?.value.trim())
 if(live&&unlocked&&hasInput){
  for(const job of jobs.values())job.ctrl.abort()
  jobs.clear();renderJobs()
  $('makeSpeak')?.removeAttribute('aria-busy')
  $('make')?.removeAttribute('aria-busy')
  if(mode==='speak')handleSpeakGo()
  else handleTextGo()
 }else if($('result')){
  $('result').hidden=$('player').hidden=true
  $('audio')?.pause?.()
  $('note').textContent='Language changed to '+langName($('lang').value)+'. Tap '+makeLabel()+'.'
 }
}
$('clear').onclick=()=>{
 lastMsgVal=''
 pendingVersionFromId=null
 input('')
 saveDraftMeta()
 $('msg').focus()
}

function attachShare(audioSource,filename='voice-message.mp3'){
 const isBlob=typeof audioSource!=='string'
 $('share').onclick=shareBlob(isBlob?audioSource:null,isBlob?null:audioSource,filename)
}

/** Clone FormData cleanly across automatic retries on transient browser network drops. */
function copyForm(fd){
 if(!(fd instanceof FormData)||typeof fd.entries!=='function')return fd
 const out=new FormData()
 for(const [k,v] of fd.entries())out.append(k,v)
 return out
}

/** Send an authenticated same-origin FormData request with automatic network retry and 401 access prompts. */
async function postApi(endpoint,body,signal,retryFn,accessCode=''){
 const hdrs=locked?{'x-suno-code':accessCode}:{}
 let r
 for(let attempt=0;attempt<2;attempt++){
  try{
   r=await fetch(endpoint,{method:'POST',headers:hdrs,body:copyForm(body),signal})
   if(r.status>=500&&attempt===0){await new Promise(ok=>setTimeout(ok,400));continue}
   break
  }catch(e){
   if(e.name==='AbortError')throw e
   if(attempt===0){await new Promise(ok=>setTimeout(ok,400));continue}
   throw Error('Network connection interrupted. Check your connection and tap again.')
  }
 }
 const v=await r.json().catch(()=>({}))
 if(r.status===401){clearAccessSession();showAccess('Enter your access code once to unlock for 30 minutes.','Invalid access code. Please try again.',retryFn);throw Object.assign(Error(v.error||'Enter access code.'),{accessPrompt:true})}
 if(locked&&accessCode&&!loadAccessSession())saveAccessSession(accessCode)
 if(!r.ok)throw Error(v.error||'Please try again.')
 hideAccess()
 return v
}

async function generateSpeechFor(msg,lang=$('lang').value,sourceOverride=null,accessCode='',displaySource=null){
 const own=voiceMode()==='own',textOut=voiceMode()==='text',hasClip=ownClip()
 const savedReady=typeof activeProfile!=='undefined'&&Boolean(activeProfile)
 if(own&&(!hasClip||(!savedReady&&!$('consent').checked))){await openVoiceLibrary();return}
 const id=++jobSeq
 const ctrl=new AbortController()
 jobs.set(id,{lang,textOnly:textOut,ctrl,startedAt:Date.now()})
 renderJobs()
 $('note').textContent=''
 const data=new FormData()
 data.set('text',msg)
 data.set('source',sourceOverride||'auto')
 data.set('language',lang)
 if(voiceMode()==='text')data.set('mode','text')
 else if(!own)data.set('speaker',selectedSpeaker())
 if(own){data.set('sample',hasClip,'sample.wav');data.set('consent','yes')}
 try{
  const v=await postApi('/api/speak',data,ctrl.signal,()=>generateSpeechFor(msg,lang,sourceOverride,consumeAccessCode(),displaySource),accessCode)
  if(!jobs.has(id))return
  jobs.delete(id);renderJobs()
  const turnKind=mode==='speak'?'voice-in':'text-out'
  const turnSrc=displaySource||(mode==='speak'&&transcribedOut?.transcript?transcribedOut.transcript:msg)
  if(mode==='type'&&v.translated)cachedTextResult={msg:turnSrc.trim(),lang,translated:v.translated}
  if(!v.audio){
   $('player').hidden=true
   showTranslation(v.translated,lang,langName(lang))
   const entry=addTurn(turnKind,lang,v.translated,null,null,turnSrc)
   runPrism(turnSrc,entry,accessCode)
   $('note').textContent=''
   return
  }
  const fname=audioFilename(turnSrc||v.translated,'mp3')
  const file=new File([Uint8Array.from(atob(v.audio),a=>a.charCodeAt(0))],fname,{type:'audio/mpeg'})
  if(mp3)URL.revokeObjectURL(mp3)
  mp3=URL.createObjectURL(file)
  $('audio').src=$('save').href=mp3;$('save').download=fname;$('audio').playbackRate=Number($('rate').value)
  $('audio').load?.()
  showTranslation(v.translated,lang,langName(lang));$('player').hidden=false
  $('audio').dispatchEvent?.(new Event('loadedmetadata'))
  $('result').scrollIntoView?.({behavior:'smooth',block:'nearest'})
  $('audio').play?.()?.catch(()=>{})
  const entry=addTurn(turnKind,lang,v.translated,file,null,turnSrc)
  runPrism(turnSrc,entry,accessCode)
  $('share').hidden=false
  attachShare(file,fname)
  $('note').textContent=''
 }catch(e){
  jobs.delete(id);renderJobs()
  if(e.name!=='AbortError'){
   $('note').textContent=e.message
   if(!e.accessPrompt)setGoPrompt(e.message)
  }
 }
}

async function transcribeWav(wav,retryFn=null,accessCode='',saveHistory=true){
 const outLang=$('lang').value
 const fd=new FormData();fd.set('audio',wav,'voice.wav');fd.set('language',outLang);fd.set('dictate','yes')
 const v=await postApi('/api/transcribe',fd,undefined,retryFn||(()=>transcribeWav(wav,null,consumeAccessCode(),saveHistory)),accessCode)
 transcribedOut={lang:outLang,transcript:v.transcript,translated:v.translated}
 saveDraftMeta()
 const label=v.detected&&v.detected!=='unknown'?'Heard ('+v.detected+')':'Voice message'
 if(v.transcript){$('liveCaption').textContent=label+': '+v.transcript;$('liveCaption').hidden=false}
 showTranslation(v.translated,outLang,label)
 if(saveHistory){
  const entry=addTurn('voice-in',outLang,v.translated,null,null,v.transcript)
  runPrism(v.transcript,entry,accessCode)
 }
 return v
}

/** Handle primary Translate / Create audio action for Speak mode only. */
async function handleSpeakGo(){
 stopGuide()
 const btn=$('makeSpeak')
 if(btn.getAttribute?.('aria-busy')==='true')return
 const lang=$('lang').value
 if(sttRecording){$('note').textContent='Tap Stop when you finish speaking.';return}
 if(!recordedWav){
  setGoPrompt('Record your message first.')
  try{$('sttBtn').focus({preventScroll:true})}catch{$('sttBtn').focus()}
  return
 }
 setGoPrompt('')
 if(!live){$('note').textContent='Connect a Sarvam API key to convert voice recordings.';return}
 const code=locked?consumeAccessCode():''
 if(locked&&!code){showAccess('Enter your access code once to unlock for 30 minutes.','',()=>handleSpeakGo());return}
 btn.setAttribute('aria-busy','true')
 btn.textContent=voiceMode()==='text'?'Translating…':'Creating audio…'
 const sttJobId=++jobSeq
 try{
  if(!transcribedOut){
   const wantAudio=voiceMode()!=='text'
   jobs.set(sttJobId,{lang,textOnly:!wantAudio,ctrl:{abort(){}},startedAt:Date.now(),stages:['Listening to your voice…','Transcribing & cleaning speech…']})
   renderJobs()
   $('note').textContent=''
   const v=await transcribeWav(recordedWav,()=>handleSpeakGo(),code,!wantAudio)
   jobs.delete(sttJobId);renderJobs()
   if(wantAudio)await generateSpeechFor(v.translated,lang,'ready',code)
  }else if(transcribedOut.lang===lang&&voiceMode()==='text'){
   showTranslation(transcribedOut.translated,lang,langName(lang))
   $('player').hidden=true
   addTurn('voice-in',lang,transcribedOut.translated,null,null,transcribedOut.transcript)
   $('note').textContent=''
  }else if(transcribedOut.lang===lang){
   await generateSpeechFor(transcribedOut.translated,lang,'ready',code)
  }else{
   await generateSpeechFor(transcribedOut.transcript,lang,null,code)
  }
 }catch(e){
  jobs.delete(sttJobId);renderJobs()
  $('note').textContent=e.message
  if(!e.accessPrompt)setGoPrompt(e.message)
 }finally{
  if(!jobs.size){btn.removeAttribute('aria-busy');syncActionLabels()}
 }
}

/** Handle primary Translate / Create audio action for Text mode only. */
async function handleTextGo(){
 stopGuide()
 const btn=$('make')
 if(btn.getAttribute?.('aria-busy')==='true')return
 const msg=$('msg').value.trim(),lang=$('lang').value
 if(!msg){
  setGoPrompt('Write your message first.')
  try{$('msg').focus({preventScroll:true})}catch{$('msg').focus()}
  return
 }
 setGoPrompt('')
 if(!live){$('note').textContent='Connect a Sarvam API key to translate and generate speech.';return}
 const code=locked?consumeAccessCode():''
 if(locked&&!code){showAccess('Enter your access code once to unlock for 30 minutes.','',()=>handleTextGo());return}
 btn.setAttribute('aria-busy','true')
 btn.textContent=voiceMode()==='text'?'Translating…':'Creating audio…'
 try{
  if(voiceMode()!=='text'&&cachedTextResult&&cachedTextResult.msg===msg&&cachedTextResult.lang===lang&&cachedTextResult.translated){
   await generateSpeechFor(cachedTextResult.translated,lang,'ready',code,msg)
  }else{
   await generateSpeechFor(msg,lang,null,code)
  }
 }
 finally{if(!jobs.size){btn.removeAttribute('aria-busy');syncActionLabels()}}
}

$('makeSpeak').onclick=()=>handleSpeakGo()
$('make').onclick=()=>handleTextGo()
$('rate').onchange=()=>$('audio').playbackRate=Number($('rate').value)

$('voice').onchange=()=>{
 const val=$('voice').value,vm=voiceMode()
 if(val==='own'){
  openVoiceLibrary()
  return
 }
 if(val?.startsWith('profile:')&&typeof selectSaved==='function'){
  selectSaved(val.slice(8),false)
 }else if(val?.startsWith('sarvam:')||val==='standard'){
  storePref('sarvam-speaker',val)
 }
 $('voice').classList.toggle('voice-own',vm==='own')
 storePref('voice',vm)
 if(vm!=='text')storePref('voice-audio',vm)
 refresh(true)
}
$('modal')?.querySelector('.close')?.addEventListener?.('click',()=>$('modal').close?.())
if($('modal'))$('modal').onclose=()=>{stop();if(!ownClip()&&voiceMode()==='own')choose()}

$('cancel').onclick=()=>{
 for(const job of jobs.values())job.ctrl.abort()
 jobs.clear();renderJobs()
 $('note').textContent='Cancelled.'
}
$('shareText').hidden=!navigator.share
$('shareText').onclick=async()=>{
 try{await navigator.share({text:$('spoken').textContent})}catch(e){if(e.name!=='AbortError')$('note').textContent='Copy the translation to share it manually.'}
}
$('msg').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')$('make').click()}

let sttRec,sttTimer,sttUrl,sttMon
function resetSpeakTile(){
 sttRecording=false
 $('chooseSpeak').classList.toggle('recording',false)
 $('speakMicIco').hidden=false
 $('speakStopIco').hidden=true
 $('speakLabel').textContent=say('speak')||'Speak'
 $('speakSub').textContent=say('speakSub')||'Record your message'
 $('sttBtn').classList.toggle('dark',false)
 $('sttBtn').classList.toggle('mic',true)
 $('sttMicIco').hidden=false
 $('sttStopIco').hidden=true
 $('sttBtnLabel').textContent=say('speakSub')||'Record your message'
 $('sttBtn').hidden=!!recordedWav
 syncSpeakReady()
}
async function stopStt(){
 clearInterval(sttTimer)
 sttMon?.stop();sttMon=null
 resetSpeakTile()
 $('sttProgress').hidden=true
 $('speakBox').hidden=mode!=='speak'
 const rec=sttRec
 sttRec=null
 if(!rec)return
 try{
  setSttStatus('Preparing recording…')
  $('note').textContent='Preparing recording…'
  const wav=await rec.stop()
  if(!wav)return
  applySpeakRecording(wav,'')
  saveComposeDraft()
  setSttStatus('')
  if(!live){$('note').textContent='Voice recorded. Connect a Sarvam API key to translate and speak.';return}
  $('note').textContent='Recording ready. Choose language & voice, then tap '+makeLabel().replace(' ▶','')+'.'
 }catch(e){
  sttPending=null
  syncSpeakReady()
  $('speakBox').hidden=mode!=='speak'
  const em=e.message==='short'?'Recording was too short. Speak for at least 1 second.':e.message==='silent'?'No microphone sound detected. Check that your mic is unmuted and speak near it.':(e.message||'Could not read recording. Please try again.')
  setSttStatus(em,true)
  $('note').textContent=em
  if(!e.accessPrompt&&recordedWav)setGoPrompt(em)
 }
}
if(typeof mountAudioPlayer==='function'){mountAudioPlayer($('sttPreview'),$('sttPlayerSlot'));mountAudioPlayer($('audio'),$('resultPlayerSlot'))}
function clearSpeakTake(){
 recordedWav=null;transcribedOut=null;sttPending=null
 saveDraftMeta();draftDb('clear')
 if(sttUrl)URL.revokeObjectURL(sttUrl);sttUrl=null
 $('sttPreview').pause();$('sttPreview').removeAttribute('src');$('sttPreview').hidden=true
 $('sttDock').hidden=true
 $('liveCaption').textContent='';$('liveCaption').hidden=true
 $('sttAgain').hidden=true
 $('sttClear').hidden=true
 setSttStatus('')
 syncSpeakReady()
}
$('sttBtn').onclick=()=>{if(sttRecording)stopStt();else startStt()}
$('sttClear').onclick=()=>{clearSpeakTake();$('note').textContent='';try{$('sttBtn').focus({preventScroll:true})}catch{$('sttBtn').focus()}}
$('sttAgain').onclick=()=>{clearSpeakTake();startStt()}
async function startStt(){
 if(sttRecording){stopStt();return}
 $('note').textContent=''
 setSttStatus('Starting microphone…')
 const AC=typeof AudioContext==='function'?AudioContext:(typeof webkitAudioContext==='function'?webkitAudioContext:null)
 const recCtx=AC?new AC():null
 recCtx?.resume?.().catch?.(()=>{})
 let stream
 try{
  stream=await openMic(()=>{setSttStatus('Allow microphone access to speak your message.',true);$('note').textContent='Allow microphone access to speak your message.'})
  let elapsed=0
  sttRecording=true
  syncSpeakReady()
  $('speakBox').hidden=false
  $('chooseSpeak').classList.toggle('recording',true)
  $('speakMicIco').hidden=false
  $('speakStopIco').hidden=true
  $('speakLabel').textContent=say('speak')||'Speak'
  $('speakSub').textContent='25s'
  $('sttBtn').hidden=false
  $('sttBtn').classList.toggle('mic',false)
  $('sttBtn').classList.toggle('dark',true)
  $('sttMicIco').hidden=true
  $('sttStopIco').hidden=false
  $('sttBtnLabel').textContent=say('stop')||'Stop'
  sttRec=startAudioRecorder(stream,{ctx:recCtx,minSec:1,maxSec:25,sampleRate:16000})
  if(typeof startLiveMonitor==='function'){
   sttMon=startLiveMonitor(stream,{ctx:recCtx,analyser:sttRec.analyser,wave:$('sttWave'),progress:$('sttProgress'),caption:$('liveCaption'),duration:25})
  }else{$('sttProgress').value=0;$('sttProgress').hidden=false}
  setSttStatus('Listening… tap Stop when done (up to 25s)');$('note').textContent='Listening… tap Stop when done (up to 25s)'
  sttTimer=setInterval(()=>{
   elapsed++;if(!sttMon)$('sttProgress').value=elapsed*10
   const left=25-elapsed
   $('speakSub').textContent=left>0?left+'s':'…'
   const txt=left>0?'Listening… '+left+'s':'Finishing recording…'
   setSttStatus(txt);$('note').textContent=txt
   if(left<=0)stopStt()
  },1000)
 }catch(e){
  clearInterval(sttTimer)
  sttMon?.stop();sttMon=null
  sttRec=null
  resetSpeakTile()
  $('sttProgress').hidden=true
  stream?.getTracks().forEach(t=>t.stop())
  recCtx?.close?.().catch?.(()=>{})
  const err=typeof micErrorMessage==='function'?micErrorMessage(e):'Microphone unavailable. Allow microphone access and tap Record your message.'
  setSttStatus(err,true);$('note').textContent=err
 }
}
addEventListener('pagehide',()=>{saveDraftMeta();stopStt();stopGuide()})
