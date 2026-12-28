const ACCESS_KEY='suno-access-session',ACCESS_TTL=30*60*1000
let live=false,locked=false,pendingFn=null
function getSessionCode(){
 try{
  const s=JSON.parse(sessionStorage.getItem(ACCESS_KEY)||'null')
  if(s?.code&&s?.expiresAt>Date.now())return s.code
 }catch{}
 return ''
}
function saveSessionCode(code){
 if(!code)return
 try{sessionStorage.setItem(ACCESS_KEY,JSON.stringify({code,expiresAt:Date.now()+ACCESS_TTL}))}catch{}
}
function clearSessionCode(){
 try{sessionStorage.removeItem(ACCESS_KEY)}catch{}
 $('pass').value=''
}
const currentCode=()=>getSessionCode()||$('pass').value.trim()
const accessHdr=()=>locked?{'x-suno-code':currentCode()}:{}

const focusQuiet=el=>{try{el?.focus({preventScroll:true})}catch{el?.focus()}}
function showSuiteAccess(reason,err='',resume=null){
 if(resume!==null)pendingFn=resume
 $('accessMsg').textContent=reason||'Enter your access code once to unlock for 30 minutes.'
 $('accessErr').textContent=err||''
 $('accessErr').hidden=!err
 $('access').showModal?.()
 $('access').scrollTop=0
 focusQuiet($('pass'))
 $('pass').select?.()
}
function hideSuiteAccess(){$('accessErr').textContent='';$('accessErr').hidden=true;$('access').close?.()}
function requireUnlocked(reason,fn){
 if(!live){return false}
 if(locked&&!currentCode()){showSuiteAccess(reason,'',fn);return true}
 return false
}

function commitAccess(){
 if(!$('pass').value.trim()){$('accessErr').textContent='Please enter an access code.';$('accessErr').hidden=false;focusQuiet($('pass'));return}
 const fn=pendingFn;pendingFn=null;hideSuiteAccess()
 if(typeof fn==='function')fn()
}
$('accessSubmit').onclick=commitAccess
$('accessCancel').onclick=()=>{pendingFn=null;hideSuiteAccess()}
$('accessClose').onclick=()=>{pendingFn=null;hideSuiteAccess()}
$('access').addEventListener?.('click',e=>{if(e.target===$('access')){pendingFn=null;hideSuiteAccess()}})
$('pass').oninput=()=>{if(!$('accessErr').hidden){$('accessErr').hidden=true;$('accessErr').textContent=''}}
$('pass').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commitAccess()}}

fetch('/api/status').then(r=>r.json()).then(v=>{live=Boolean(v.live);locked=Boolean(v.locked)}).catch(()=>{})

if(location.pathname==='/suite'){
 const toolMap={doc:'/document-ai',translate:'/document-translation',dub:'/video-dubbing',agent:'/voice-agent'}
 const tp=params.get('tool')
 if(tp&&toolMap[tp])location.replace(toolMap[tp])
}
const tabs=[['tabDocAi','panelDocAi'],['tabDocTr','panelDocTr'],['tabDub','panelDub'],['tabAgent','panelAgent']]
function openTab(tid){
 for(const [t,p] of tabs){
  if(!$(t)||!$(p))continue
  const active=t===tid
  $(t).classList.toggle('chosen',active)
  $(t).setAttribute('aria-selected',String(active))
  $(p).hidden=!active
 }
}
if($('tabDocAi')){
 for(const [t] of tabs)if($(t))$(t).onclick=()=>openTab(t)
}

async function apiJson(url,init,retry){
 const code=locked?currentCode():''
 const isGet=!init?.method||init.method.toUpperCase()==='GET'
 const cloneBody=b=>{
  if(!(b instanceof FormData)||typeof b.entries!=='function')return b
  const out=new FormData()
  for(const [k,v] of b.entries())out.append(k,v)
  return out
 }
 let r
 for(let attempt=0;attempt<2;attempt++){
  try{
   r=await fetch(url,{...init,body:init?.body?cloneBody(init.body):undefined,headers:{...(init?.headers||{}),...accessHdr()}})
   if(isGet&&r.status>=500&&attempt===0){await new Promise(ok=>setTimeout(ok,900));continue}
   break
  }catch{
   if(attempt===0){await new Promise(ok=>setTimeout(ok,isGet?1000:400));continue}
   throw Error(isGet?'Network interruption while checking job status. Please try again.':'Upload connection was interrupted or timed out. Ensure the file is under 3.5 MB and try again.')
  }
 }
 const v=await r.json().catch(()=>({}))
 if(r.status===401){clearSessionCode();showSuiteAccess('Enter your access code once to unlock for 30 minutes.','Invalid access code.',retry);return null}
 if(locked&&code&&!getSessionCode()){saveSessionCode(code);$('pass').value=''}
 if(!r.ok)throw Error(v.error||(r.status===413?'File is too large. Choose a file under 3.5 MB.':'Request failed ('+r.status+').'))
 return v
}
async function checkUploadFile(file,exts=null,minBytes=16,maxBytes=3500000){
 if(file.size>maxBytes)return 'This file is '+(file.size/1048576).toFixed(1)+' MB. Choose a file up to 3.5 MB.'
 if(file.size<minBytes)return 'This file appears to be empty or too small.'
 if(exts){
  const ext=(file.name||'').split('.').pop()?.toLowerCase()||''
  if(!exts.includes(ext))return 'Unsupported file format. Choose '+exts.map(e=>e.toUpperCase()).join(', ')+'.'
 }
 try{await file.slice(0,1).arrayBuffer()}catch{return 'Could not read that file from your device. Save it locally and choose it again.'}
 return ''
}
async function pollUntil(fn,onTick,maxTries=60){
 let netErrs=0
 for(let i=0;i<maxTries;i++){
  try{
   const res=await fn()
   netErrs=0
   if(!res)return null
   if(onTick(res))return res
  }catch(e){
   if(!/Network interruption/i.test(e.message)||++netErrs>=3)throw e
  }
  await new Promise(r=>setTimeout(r,2000))
 }
 throw Error('Job is still running. Check again in a moment.')
}

function createProgress(statusId){
 let box=null,dot=null,txt=null,pctEl=null,timeEl=null,fill=null
 let timer=null,started=0,pct=0,capPct=92,lines=[],lineIdx=0,tickCount=0,active=false
 function mount(){
  if(box||typeof document.createElement!=='function')return
  const st=$(statusId)
  if(!st||!st.parentElement)return
  box=document.createElement('div')
  box.className='live-progress'
  box.hidden=true
  box.setAttribute('aria-live','polite')
  const row=document.createElement('div')
  row.className='lp-row'
  const main=document.createElement('div')
  main.className='lp-main'
  dot=document.createElement('span')
  dot.className='lp-dot'
  dot.setAttribute('aria-hidden','true')
  txt=document.createElement('span')
  txt.className='lp-text'
  main.append(dot,txt)
  const meta=document.createElement('div')
  meta.className='lp-meta'
  pctEl=document.createElement('span')
  pctEl.className='lp-pct'
  timeEl=document.createElement('span')
  timeEl.className='lp-time'
  meta.append(pctEl,timeEl)
  row.append(main,meta)
  const track=document.createElement('div')
  track.className='lp-track'
  fill=document.createElement('div')
  fill.className='lp-fill'
  track.append(fill)
  box.append(row,track)
  st.insertAdjacentElement('afterend',box)
 }
 function fmtTime(sec){
  if(sec<60)return sec+'s'
  const m=Math.floor(sec/60),s=sec%60
  return m+'m '+(s<10?'0':'')+s+'s'
 }
 function showText(msg){
  const st=$(statusId)
  if(st)st.textContent=msg
  if(!txt)return
  if(txt.textContent===msg)return
  txt.classList.add('swap')
  setTimeout(()=>{if(txt){txt.textContent=msg;txt.classList.remove('swap')}},140)
 }
 function syncBar(){
  if(fill)fill.style.width=Math.round(pct)+'%'
  if(pctEl)pctEl.textContent=Math.round(pct)+'%'
  if(timeEl)timeEl.textContent=fmtTime(Math.max(0,Math.floor((Date.now()-started)/1000)))
 }
 function stopTimer(){if(timer){clearInterval(timer);timer=null}}
 return{
  start(msg,p=12,sub=[],cap=0){
   mount()
   stopTimer()
   active=true
   started=Date.now()
   pct=Math.max(4,Math.min(96,p))
   capPct=Math.min(95,Math.max(cap||pct+14,pct+12))
   lines=[msg,...sub.filter(Boolean)]
   lineIdx=0;tickCount=0
   const st=$(statusId)
   if(st){st.textContent=msg;if(box)st.hidden=true}
   if(box){
    box.className='live-progress is-running'
    box.hidden=false
    txt.textContent=msg
    syncBar()
   }
   timer=setInterval(()=>{
    if(!active)return
    tickCount++
    if(pct<capPct)pct=Math.min(capPct,pct+Math.max(0.5,(capPct-pct)*0.12))
    if(tickCount%3===0&&lines.length>1){
     lineIdx=(lineIdx+1)%lines.length
     showText(lines[lineIdx])
    }
    syncBar()
   },1000)
  },
  stage(msg,p,sub=[],cap=0){
   if(!active){this.start(msg,p,sub);return}
   pct=Math.max(pct,Math.min(96,p))
   capPct=Math.max(cap||pct+14,pct)
   capPct=Math.min(95,capPct)
   const nextLines=[msg,...sub.filter(Boolean)]
   if(nextLines.join('|')!==lines.join('|')){
    lines=nextLines;lineIdx=0;tickCount=0
    showText(msg)
   }
   syncBar()
  },
  done(msg){
   stopTimer();active=false;pct=100
   const st=$(statusId)
   if(st){st.textContent=msg;st.hidden=Boolean(box)}
   if(box){
    box.className='live-progress is-done'
    box.hidden=false
    showText(msg)
    syncBar()
   }
  },
  fail(msg){
   stopTimer();active=false
   const st=$(statusId)
   if(st){st.textContent=msg;st.hidden=Boolean(box)}
   if(box){
    box.className='live-progress is-error'
    box.hidden=false
    if(fill)fill.style.width=Math.max(12,Math.round(pct))+'%'
    showText(msg)
   }
  },
  idle(msg){
   stopTimer();active=false
   if(box)box.hidden=true
   const st=$(statusId)
   if(st){st.hidden=false;st.textContent=msg}
  }
 }
}
const docAiProg=createProgress('docAiStatus')
const docTrProg=createProgress('docTrStatus')
const dubTracker=createProgress('dubStatus')
const agentProg=createProgress('agentStatus')
const pickLabel=id=>{const el=$(id);return el?.options?.[el.selectedIndex]?.textContent?.split('·')?.[0]?.trim()||'Target language'}
async function saveSuiteHistory({kind,lang,sourceText='',targetText='',voiceLabel='',audioBlob=null,urgent=false}){
 if(!targetText)return
 try{
  if(typeof localStorage==='undefined')return
  const id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5)
  const list=JSON.parse(localStorage.getItem('suno-saved-msgs')||'[]')
  const items=Array.isArray(list)?list:[]
  const hasAud=Boolean(audioBlob)
  const sig=kind+'|'+(hasAud?'aud':'txt')+'|'+lang+'|'+targetText
  if(items[0]?.sig!==sig){
   items.unshift({id,ts:Date.now(),kind,lang,sourceText,targetText,...(voiceLabel?{voiceLabel}:{}),category:urgent?'urgent':'',hasAudio:hasAud,sig})
   localStorage.setItem('suno-saved-msgs',JSON.stringify(items.slice(0,50)))
   if(audioBlob&&typeof indexedDB!=='undefined'){
    const buf=await audioBlob.arrayBuffer().catch(()=>null)
    if(buf){
     const open=indexedDB.open('suno-history-audio',1)
     open.onupgradeneeded=()=>open.result.createObjectStore('audio')
     open.onsuccess=()=>{
      const db=open.result,tx=db.transaction('audio','readwrite')
      tx.objectStore('audio').put({bytes:buf,type:audioBlob.type||'audio/mpeg'},id)
      tx.oncomplete=()=>db.close()
      tx.onabort=()=>db.close()
     }
    }
   }
  }
 }catch{}
}

// Saved My Voices loader for Document AI & Voice Agent
const suiteVoices=new Map()
function populateVoiceSelect(id,includeOwn=true){
 const sel=$(id)
 if(!sel||typeof document.createElement!=='function')return
 const prev=sel.value
 sel.textContent=''
 const addOpt=(parent,val,txt)=>{const o=document.createElement('option');o.value=val;o.textContent=txt;parent.append(o)}
 const gOwn=document.createElement('optgroup')
 gOwn.label=suiteVoices.size?'My voice':''
 for(const [key,item] of suiteVoices)addOpt(gOwn,'profile:'+key,item.label)
 if(includeOwn)addOpt(gOwn,'own',suiteVoices.size?'Clone another voice':'Clone your own voice')
 sel.append(gOwn)
 const gSarvam=document.createElement('optgroup')
 gSarvam.label='Sarvam AI voices'
 addOpt(gSarvam,id==='agentSpeaker'?'shubh':'standard','Shubh (Default)')
 for(const [sid,sname] of [['priya','Priya (Female)'],['ritu','Ritu (Female)'],['ishita','Ishita (Female)'],['kabir','Kabir (Male)'],['anand','Anand (Male)']]){
  addOpt(gSarvam,id==='agentSpeaker'?sid:'sarvam:'+sid,sname)
 }
 sel.append(gSarvam)
 const firstOwn=suiteVoices.size?'profile:'+suiteVoices.keys().next().value:''
 if(prev&&prev!=='own'&&[...sel.options].some(o=>o.value===prev))sel.value=prev
 else if(firstOwn)sel.value=firstOwn
 else sel.value=id==='agentSpeaker'?'shubh':'standard'
 sel.classList.toggle('voice-own',sel.value.startsWith('profile:'))
 if(typeof syncSunoSelect==='function')syncSunoSelect(sel)
 sel.onchange=()=>{
  if(sel.value==='own'){location.assign('/my-voice');return}
  sel.classList.toggle('voice-own',sel.value.startsWith('profile:'))
  if(typeof syncSunoSelect==='function')syncSunoSelect(sel)
 }
}
function loadSavedSuiteVoices(){
 if(typeof indexedDB==='undefined'||typeof document.createElement!=='function')return
 if(!$('docAiVoice')&&!$('agentSpeaker'))return
 try{
  const open=indexedDB.open('suno-private-voice',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('samples')
  open.onerror=()=>{populateVoiceSelect('docAiVoice');populateVoiceSelect('agentSpeaker')}
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('samples','readonly'),store=tx.objectStore('samples')
   const kr=store.getAllKeys(),vr=store.getAll()
   tx.oncomplete=()=>{
    db.close()
    const raw=[]
    for(let i=0;i<(kr.result||[]).length;i++){
     const v=vr.result[i],k=String(kr.result[i])
     const b=v instanceof Blob?v:(v?.bytes?new Blob([v.bytes],{type:v.type||'audio/wav'}):null)
     if(b)raw.push({key:k,label:k==='me'?'My voice':k,blob:b})
    }
    for(const item of raw)suiteVoices.set(item.key,item)
    populateVoiceSelect('docAiVoice')
    populateVoiceSelect('agentSpeaker')
   }
   tx.onabort=()=>{db.close();populateVoiceSelect('docAiVoice');populateVoiceSelect('agentSpeaker')}
  }
 }catch{populateVoiceSelect('docAiVoice');populateVoiceSelect('agentSpeaker')}
}
loadSavedSuiteVoices()

// 1. Document AI -> Text -> Voice
let sampleImgFile=null
let docAiUrl=null
if($('docAiGo')){
$('sampleDocImg').onclick=()=>{
 const c=document.createElement('canvas')
 c.width=840;c.height=360
 const ctx=c.getContext('2d')
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,840,360)
 ctx.strokeStyle='#294694';ctx.lineWidth=4;ctx.strokeRect(18,18,804,324)
 ctx.fillStyle='#191f34';ctx.font='bold 30px Georgia, serif'
 ctx.fillText('GREENWOOD PUBLIC SCHOOL NOTICE',48,80)
 ctx.font='22px Arial, sans-serif'
 ctx.fillText('Parent-Teacher Meeting is on Saturday at 10:00 AM',48,145)
 ctx.fillText('in Room 4. Please bring your child progress card',48,190)
 ctx.fillText('and submit signed consent forms before Friday.',48,235)
 c.toBlob(b=>{
  sampleImgFile=new File([b],'school-notice.png',{type:'image/png'})
  try{const dt=new DataTransfer();dt.items.add(sampleImgFile);$('docAiFile').files=dt.files}catch{}
  docAiProg.idle('Sample notice image loaded (school-notice.png). Tap Extract & Create audio.')
 },'image/png')
}
if($('docAiGo'))$('docAiFile').onchange=()=>{sampleImgFile=null}
}
if($('docAiGo')){
$('docAiGo').onclick=async()=>{
 const file=$('docAiFile').files[0]||sampleImgFile
 if(!file){docAiProg.idle('Choose a PDF/image or load the sample notice.');return}
 const voiceVal=$('docAiVoice')?.value||'standard'
 if(voiceVal==='own'){location.assign('/my-voice');return}
 const ownProf=voiceVal.startsWith('profile:')?suiteVoices.get(voiceVal.slice(8)):null
 if($('docAiDst').value==='as'&&!ownProf){docAiProg.idle('Assamese speech requires a My voice sample. Choose a saved voice or pick another language.');return}
 const fileErr=await checkUploadFile(file,['pdf','png','jpg','jpeg'],64)
 if(fileErr){docAiProg.idle(fileErr);return}
 if(!live){
  if($('docAiCat')){$('docAiCat').textContent='';$('docAiCat').hidden=true}
  $('docAiRaw').textContent='Greenwood Public School Notice: Parent-Teacher Meeting is on Saturday at 10:00 AM in Room 4.'
  $('docAiTrans').textContent='గ్రీన్‌వుడ్ పాఠశాల ప్రకటన: శనివారం ఉదయం 10 గంటలకు రూమ్ 4లో తల్లిదండ్రుల సమావేశం ఉంది.'
  $('docAiOut').hidden=false
  docAiProg.idle('Sample preview ready. Connect a Sarvam API key for live Document AI parsing.')
  return
 }
 if(requireUnlocked('Enter your access code to continue.',()=>$('docAiGo').click()))return
 $('docAiGo').disabled=true
 $('docAiOut').hidden=true
 $('docAiPlayer').hidden=true
 if($('docAiCat')){$('docAiCat').textContent='';$('docAiCat').hidden=true}
 docAiProg.start('Uploading '+file.name+' to Document AI…',14,['Sending file securely…','Preparing document pages…'],30)
 try{
  const fd=new FormData();fd.set('file',file,file.name);fd.set('language',$('docAiSrc').value)
  const job=await apiJson('/api/doc-parse',{method:'POST',body:fd},()=>$('docAiGo').click())
  if(!job){docAiProg.idle('Enter your access code to continue.');return}
  docAiProg.stage('Scanning pages & detecting text blocks…',34,['Running Sarvam Vision OCR…','Reading headings, lines & tables…','Cleaning extracted text…'],68)
  const done=await pollUntil(
   ()=>apiJson('/api/doc-parse?jobId='+encodeURIComponent(job.jobId),{method:'GET'},()=>$('docAiGo').click()),
   r=>{
    if(r.status==='failed'||r.status==='rejected')throw Error(r.error||'Could not parse document.')
    if(r.status==='completed'||r.status==='partially_completed')return true
    if(r.status==='running'||r.status==='processing')docAiProg.stage('Reading document text & tables…',52,['Extracting readable paragraphs…','Preserving column & line order…'],72)
    return false
   }
  )
  if(!done)return
  const rawExtracted=(done.text||'').replace(/\r\n?/g,'\n').trim()
  if(!rawExtracted)throw Error('No readable text found in document.')
  const speakText=rawExtracted.replace(/\s+/g,' ').slice(0,480).trim()
  $('docAiRaw').textContent=rawExtracted.slice(0,1500)
  $('docAiOut').hidden=false
  const dstName=pickLabel('docAiDst')
  docAiProg.stage('Detecting urgency & generating '+dstName+' voice…',78,['Analyzing notice urgency with Sarvam Prism…','Translating notice into '+dstName+'…',ownProf?'Speaking in '+ownProf.label+' voice…':'Synthesizing clear natural speech…'],95)
  const [cls,spk]=await Promise.all([
   apiJson('/api/classify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:speakText})},null).catch(()=>null),
   (()=>{
    const s=new FormData()
    s.set('text',speakText);s.set('language',$('docAiDst').value);s.set('source','auto')
    if(ownProf){s.set('sample',ownProf.blob,'sample.wav');s.set('consent','yes')}
    else if(voiceVal.startsWith('sarvam:'))s.set('speaker',voiceVal.slice(7))
    return apiJson('/api/speak',{method:'POST',body:s},()=>$('docAiGo').click())
   })()
  ])
  if(cls?.category){
   $('docAiCat').textContent=cls.urgent?'Urgent · '+cls.category:cls.category
   $('docAiCat').className='prism-badge '+(cls.urgent?'urgent':cls.category)
   $('docAiCat').hidden=false
  }
  if(!spk)return
  $('docAiTrans').textContent=spk.translated
  let docAiBlob=null
  if(spk.audio){
   docAiBlob=new Blob([Uint8Array.from(atob(spk.audio),c=>c.charCodeAt(0))],{type:'audio/mpeg'})
   if(docAiUrl)URL.revokeObjectURL(docAiUrl)
   docAiUrl=URL.createObjectURL(docAiBlob)
   $('docAiAudio').src=$('docAiSave').href=docAiUrl
   $('docAiPlayer').hidden=false
  }
  const docVoiceLbl=ownProf?ownProf.label:(voiceVal.startsWith('sarvam:')?voiceVal.slice(7,8).toUpperCase()+voiceVal.slice(8):'Shubh')
  saveSuiteHistory({kind:'doc-ai',lang:$('docAiDst').value,sourceText:speakText,targetText:spk.translated,voiceLabel:docAiBlob?docVoiceLbl:'',audioBlob:docAiBlob,urgent:Boolean(cls?.urgent)})
  docAiProg.done('Notice extracted, classified, and spoken.')
 }catch(e){docAiProg.fail(e.message)}finally{$('docAiGo').disabled=false}
}
}

// 2. Document Translation
let sampleTxtFile=null
if($('docTrGo')){
$('sampleDocTxt').onclick=()=>{
 sampleTxtFile=new File(['Parent Teacher Meeting Notice\nDate: Saturday 10:00 AM\nRoom: 4\nPlease bring the student progress report.'],'school-circular.txt',{type:'text/plain'})
 try{const dt=new DataTransfer();dt.items.add(sampleTxtFile);$('docTrFile').files=dt.files}catch{}
 docTrProg.idle('Sample circular loaded (school-circular.txt). Tap Translate document.')
}
$('docTrFile').onchange=()=>{sampleTxtFile=null}
$('docTrGo').onclick=async()=>{
 const file=$('docTrFile').files[0]||sampleTxtFile
 if(!file){docTrProg.idle('Choose a PDF, DOCX, or TXT file first.');return}
 if($('docTrSrc').value===$('docTrDst').value){docTrProg.idle('Choose a different target language to translate into.');return}
 const fileErr=await checkUploadFile(file,['pdf','docx','txt','md','html'],16)
 if(fileErr){docTrProg.idle(fileErr);return}
 if(!live){docTrProg.idle('Connect a Sarvam API key to translate full documents.');return}
 if(requireUnlocked('Enter your access code to continue.',()=>$('docTrGo').click()))return
 $('docTrGo').disabled=true;$('docTrOut').hidden=true
 const srcName=pickLabel('docTrSrc'),dstName=pickLabel('docTrDst')
 docTrProg.start('Uploading '+file.name+'…',12,['Connecting to Sarvam Document Translation…','Validating document format…'],28)
 try{
  const fd=new FormData();fd.set('file',file,file.name);fd.set('sourceLang',$('docTrSrc').value);fd.set('targetLang',$('docTrDst').value)
  const job=await apiJson('/api/doc-translate',{method:'POST',body:fd},()=>$('docTrGo').click())
  if(!job){docTrProg.idle('Enter your access code to continue.');return}
  docTrProg.stage('Analyzing pages & preserving layout…',30,['Inspecting headings, margins & tables…','Preparing '+srcName+' to '+dstName+' pipeline…'],52)
  let expId=''
  const done=await pollUntil(
   ()=>apiJson('/api/doc-translate?jobId='+encodeURIComponent(job.jobId)+'&lang='+encodeURIComponent(job.targetLang)+(expId?'&exportId='+encodeURIComponent(expId):''),{method:'GET'},()=>$('docTrGo').click()),
   r=>{
    if(r.exportId)expId=r.exportId
    if(r.status==='failed')throw Error(r.error||'Translation failed.')
    if(r.downloadUrl)return true
    if(r.status==='completed'||r.status==='partially_completed'){
     docTrProg.stage('Finalizing downloadable '+dstName+' file…',82,['Formatting translated pages cleanly…','Packaging output file for download…'],95)
    }else if(r.status==='running'||r.status==='in_progress'){
     docTrProg.stage('Translating '+srcName+' to '+dstName+'…',50,['Translating sentences while keeping layout intact…','Applying natural '+dstName+' phrasing…'],78)
    }
    return false
   },65
  )
  if(!done)return
  $('docTrDownload').href=done.downloadUrl
  if($('docTrMsg'))$('docTrMsg').textContent='Translated to '+dstName+' with original layout preserved.'
  $('docTrOut').hidden=false
  docTrProg.done('Translated '+dstName+' document ready.')
 }catch(e){docTrProg.fail(e.message)}finally{$('docTrGo').disabled=false}
}
}

// 3. Dubbing
if($('dubGo')){
$('dubGo').onclick=async()=>{
 const file=$('dubFile').files[0]
 if(!file){dubTracker.idle('Choose an MP4, WebM, MOV, MP3, or WAV clip up to 3.5 MB.');return}
 if($('dubSrc').value===$('dubDst').value){dubTracker.idle('Choose a different target language to dub into.');return}
 const fileErr=await checkUploadFile(file,['mp4','webm','mov','mp3','wav','m4a'],64)
 if(fileErr){dubTracker.idle(fileErr);return}
 if(!live){dubTracker.idle('Connect a Sarvam API key to dub videos.');return}
 if(requireUnlocked('Enter your access code to continue.',()=>$('dubGo').click()))return
 $('dubGo').disabled=true;$('dubOut').hidden=true;$('dubProg').hidden=true;$('dubProg').value=5
 const dstName=pickLabel('dubDst')
 dubTracker.start('Uploading clip to Sarvam Dubbing…',10,['Sending media securely…','Detecting audio & speech tracks…'],24)
 try{
  const fd=new FormData();fd.set('file',file,file.name);fd.set('sourceLang',$('dubSrc').value);fd.set('targetLang',$('dubDst').value)
  const job=await apiJson('/api/dub',{method:'POST',body:fd},()=>$('dubGo').click())
  if(!job){dubTracker.idle('Enter your access code to continue.');return}
  dubTracker.stage('Analyzing speakers & dialogue…',22,['Separating speech & background sound…','Transcribing original spoken lines…'],45)
  const done=await pollUntil(
   ()=>apiJson('/api/dub?jobId='+encodeURIComponent(job.jobId),{method:'GET'},()=>$('dubGo').click()),
   r=>{
    if(r.status==='failed')throw Error(r.error||'Dubbing failed.')
    if((r.status==='completed'||r.status==='partial_failure')&&r.exports?.length)return true
    const p=r.status==='completed'||r.status==='partial_failure'?92:Math.max(18,Math.min(96,Number(r.progress||18)))
    $('dubProg').value=p
    const label=r.status==='completed'||r.status==='partial_failure'?'Finalizing dubbed '+dstName+' exports…':(r.status==='queued'||r.status==='pending'?'Queued for '+dstName+' voice dubbing…':'Dubbing into '+dstName+'…')
    dubTracker.stage(label,p,['Translating dialogue with timing alignment…','Rendering natural '+dstName+' voice tracks…','Preparing video, audio & SRT exports…'],Math.min(96,p+10))
    return false
   },75
  )
  if(!done)return
  $('dubLinks').textContent=''
  for(const ex of done.exports||[]){
   const a=document.createElement('a')
   a.className='pill dark';a.href=ex.url;a.target='_blank';a.rel='noopener noreferrer'
   a.textContent='Download '+ex.type.toUpperCase()+' ('+ex.lang+')'
   $('dubLinks').append(a)
  }
  $('dubOut').hidden=!$('dubLinks').children.length
  dubTracker.done('Dubbing complete. Video, audio & subtitles ready.')
 }catch(e){dubTracker.fail(e.message)}finally{$('dubGo').disabled=false}
}
}

// 4. Voice Agent
const agentHistory=[]
let agentUrl=null,agentMedia=null,agentRec=false,agentTimer=null
function addAgentLine(who,text){
 const box=$('agentLog')
 if(!box)return
 const div=document.createElement('div')
 div.className='agent-msg '+(who==='user'?'user':'bot')
 const tag=document.createElement('small')
 tag.textContent=who==='user'?'You':'Suno Assistant'
 const p=document.createElement('p')
 p.dir='auto';p.textContent=text
 div.append(tag,p)
 box.append(div)
 box.hidden=false
 box.scrollTop=box.scrollHeight
}
async function askAgent({wav=null,text=''}){
 if(!live){
  const q=text||'Sample voice call query'
  addAgentLine('user',q)
  addAgentLine('bot','(Preview) Connect a Sarvam API key for live spoken answers in '+$('agentLang').options[$('agentLang').selectedIndex].textContent+'.')
  agentProg.idle('Connect a Sarvam API key for live Voice Agent audio.')
  return
 }
 if(requireUnlocked('Enter your access code to continue.',()=>askAgent({wav,text})))return
 const voiceVal=$('agentSpeaker')?.value||'shubh'
 if(voiceVal==='own'){location.assign('/my-voice');return}
 const ownProf=voiceVal.startsWith('profile:')?suiteVoices.get(voiceVal.slice(8)):null
 if($('agentLang').value==='as'&&!ownProf){agentProg.idle('Assamese voice requires a My voice sample. Choose a saved voice or pick another language.');return}
 $('agentSend').disabled=true;$('agentMic').disabled=true
 $('agentAudio').pause?.();$('agentAudio').hidden=true
 const langLabel=pickLabel('agentLang')
 agentProg.start(wav?'Listening & transcribing speech…':'Understanding your question…',22,['Thinking with Sarvam 105B…',ownProf?'Speaking in '+ownProf.label+' voice…':'Synthesizing '+langLabel+' voice via WebSocket…'],92)
 try{
  const fd=new FormData()
  if(wav)fd.set('audio',wav,'call.wav')
  else fd.set('text',text)
  fd.set('language',$('agentLang').value)
  fd.set('speaker',ownProf?'shubh':voiceVal)
  if(ownProf){fd.set('sample',ownProf.blob,'sample.wav');fd.set('consent','yes')}
  fd.set('stream','ws')
  fd.set('history',JSON.stringify(agentHistory.slice(-4)))
  const res=await apiJson('/api/agent',{method:'POST',body:fd},()=>askAgent({wav,text}))
  if(!res){agentProg.idle('');return}
  addAgentLine('user',res.userText)
  addAgentLine('bot',res.replyText)
  agentHistory.push({role:'user',content:res.userText},{role:'assistant',content:res.replyText})
  let agBlob=null
  if(res.audio){
   agBlob=new Blob([Uint8Array.from(atob(res.audio),c=>c.charCodeAt(0))],{type:'audio/mpeg'})
   if(agentUrl)URL.revokeObjectURL(agentUrl)
   agentUrl=URL.createObjectURL(agBlob)
   $('agentAudio').src=agentUrl;$('agentAudio').hidden=false
   $('agentAudio').play?.()?.catch(()=>{})
  }
  const agVoiceLbl=ownProf?ownProf.label:(voiceVal?voiceVal[0].toUpperCase()+voiceVal.slice(1):'Shubh')
  saveSuiteHistory({kind:'agent',lang:$('agentLang').value,sourceText:res.userText,targetText:res.replyText,voiceLabel:agBlob?agVoiceLbl:'',audioBlob:agBlob})
  $('agentText').value=''
  agentProg.done(!res.audio?'Reply shown above (text language).':res.transport==='clone'?'Reply spoken in your cloned voice.':res.transport==='ws'?'Reply spoken via Sarvam Realtime WebSocket.':'Reply spoken.')
 }catch(e){agentProg.fail(e.message)}finally{$('agentSend').disabled=false;$('agentMic').disabled=false}
}
if($('agentSend')){
$('agentSend').onclick=()=>{const t=$('agentText').value.trim();if(!t){$('agentText').focus();return};askAgent({text:t})}
$('agentText').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('agentSend').click()}}
document.querySelectorAll('.agent-prompts button').forEach(b=>b.onclick=()=>{if(!$('agentSend').disabled)askAgent({text:b.dataset.q})})
function resetAgentMicUi(){
 clearInterval(agentTimer);agentRec=false
 $('agentMic')?.classList?.toggle('dark',false)
 $('agentMic')?.classList?.toggle('mic',true)
 if($('agentMicLabel')||$('agentMic'))($('agentMicLabel')||$('agentMic')).textContent='Talk (15s)'
 if($('agentSend'))$('agentSend').disabled=false
}
$('agentMic').onclick=async()=>{
 if(agentRec){
  const rec=agentMedia;agentMedia=null
  resetAgentMicUi()
  if(rec){
   try{const wav=await rec.stop();if(wav)await askAgent({wav})}
   catch(e){agentProg.idle(e?.message==='silent'?'No microphone sound detected. Check your mic and speak near it.':'Speak for at least 1 second.')}
  }
  return
 }
 if(requireUnlocked('Enter your access code to continue.',()=>$('agentMic').click()))return
 const AC=typeof AudioContext==='function'?AudioContext:(typeof webkitAudioContext==='function'?webkitAudioContext:null)
 const recCtx=AC?new AC():null
 recCtx?.resume?.().catch?.(()=>{})
 let stream
 try{
  stream=await openMic(()=>{agentProg.idle('Allow microphone access to talk.')})
  let left=15
  agentMedia=startAudioRecorder(stream,{ctx:recCtx,minSec:1,maxSec:15,sampleRate:16000})
  agentRec=true
  $('agentSend').disabled=true
  $('agentMic').classList.toggle('mic',false)
  $('agentMic').classList.toggle('dark',true)
  ($('agentMicLabel')||$('agentMic')).textContent='Stop (15s)'
  agentProg.idle('Talking… tap Stop when done.')
  agentTimer=setInterval(()=>{left--;($('agentMicLabel')||$('agentMic')).textContent=left>0?'Stop ('+left+'s)':'Stopping…';if(left<=0&&agentRec)$('agentMic').click()},1000)
 }catch(e){
  resetAgentMicUi()
  stream?.getTracks().forEach(t=>t.stop())
  recCtx?.close?.().catch?.(()=>{})
  agentProg.idle(typeof micErrorMessage==='function'?micErrorMessage(e):'Microphone unavailable.')
 }
}
addEventListener('pagehide',()=>{if(agentRec&&agentMedia){const rec=agentMedia;agentMedia=null;resetAgentMicUi();rec.stop(true).catch(()=>{})}})
}
