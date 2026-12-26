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

function showSuiteAccess(reason,err='',resume=null){
 if(resume!==null)pendingFn=resume
 $('accessMsg').textContent=reason||'Enter your access code once to unlock for 30 minutes.'
 $('accessErr').textContent=err||''
 $('accessErr').hidden=!err
 $('access').showModal?.()
 $('pass').focus()
 $('pass').select?.()
}
function hideSuiteAccess(){$('accessErr').textContent='';$('accessErr').hidden=true;$('access').close?.()}
function requireUnlocked(reason,fn){
 if(!live){return false}
 if(locked&&!currentCode()){showSuiteAccess(reason,'',fn);return true}
 return false
}

$('togglePass').onclick=()=>{
 const isPw=$('pass').type==='password'
 $('pass').type=isPw?'text':'password'
 $('togglePass').textContent=isPw?'Hide':'Show'
 $('pass').focus()
}
function commitAccess(){
 if(!$('pass').value.trim()){$('accessErr').textContent='Please enter an access code.';$('accessErr').hidden=false;$('pass').focus();return}
 const fn=pendingFn;pendingFn=null;hideSuiteAccess()
 if(typeof fn==='function')fn()
}
$('accessSubmit').onclick=commitAccess
$('accessCancel').onclick=()=>{pendingFn=null;hideSuiteAccess()}
$('accessClose').onclick=()=>{pendingFn=null;hideSuiteAccess()}
$('access').addEventListener?.('click',e=>{if(e.target===$('access')){pendingFn=null;hideSuiteAccess()}})
$('pass').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();commitAccess()}}

fetch('/api/status').then(r=>r.json()).then(v=>{live=Boolean(v.live);locked=Boolean(v.locked)}).catch(()=>{})

const tabs=[['tabDocAi','panelDocAi'],['tabDocTr','panelDocTr'],['tabDub','panelDub'],['tabAgent','panelAgent']]
function openTab(tid){
 for(const [t,p] of tabs){
  const active=t===tid
  $(t).classList.toggle('chosen',active)
  $(t).setAttribute('aria-selected',String(active))
  $(p).hidden=!active
 }
}
for(const [t] of tabs)$(t).onclick=()=>openTab(t)
const tabParam=params.get('tool')
if(tabParam==='translate')openTab('tabDocTr')
else if(tabParam==='dub')openTab('tabDub')
else if(tabParam==='agent')openTab('tabAgent')

async function apiJson(url,init,retry){
 const code=locked?currentCode():''
 const isGet=!init?.method||init.method.toUpperCase()==='GET'
 let r
 for(let attempt=0;attempt<(isGet?2:1);attempt++){
  try{
   r=await fetch(url,{...init,headers:{...(init?.headers||{}),...accessHdr()}})
   break
  }catch{
   if(isGet&&attempt===0){await new Promise(ok=>setTimeout(ok,1200));continue}
   throw Error(isGet?'Network interruption while checking job status. Please try again.':'Upload connection was interrupted or timed out. Ensure the file is under 3.5 MB and try again.')
  }
 }
 const v=await r.json().catch(()=>({}))
 if(r.status===401){clearSessionCode();showSuiteAccess('Enter your access code once to unlock for 30 minutes.','Invalid access code.',retry);return null}
 if(locked&&code&&!getSessionCode())saveSessionCode(code)
 if(!r.ok)throw Error(v.error||(r.status===413?'File is too large. Choose a file under 3.5 MB.':'Request failed ('+r.status+').'))
 return v
}
async function checkUploadFile(file,maxBytes=3500000){
 if(file.size>maxBytes)return 'This file is '+(file.size/1048576).toFixed(1)+' MB. Choose a file up to 3.5 MB.'
 if(file.size<16)return 'This file appears to be empty.'
 try{await file.slice(0,1).arrayBuffer()}catch{return 'Could not read that file from your device. Save it locally and choose it again.'}
 return ''
}
async function pollUntil(fn,onTick,maxTries=30){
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
  await new Promise(r=>setTimeout(r,3000))
 }
 throw Error('Job is still running. Check again in a moment.')
}

// 1. Document AI -> Text -> Voice
let sampleImgFile=null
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
  $('docAiStatus').textContent='Sample notice image loaded. Tap Extract & Create audio.'
 },'image/png')
}
$('docAiFile').onchange=()=>{sampleImgFile=null}
let docAiUrl=null
$('docAiGo').onclick=async()=>{
 const file=$('docAiFile').files[0]||sampleImgFile
 if(!file){$('docAiStatus').textContent='Choose a PDF/image or load the sample notice.';return}
 const fileErr=await checkUploadFile(file)
 if(fileErr){$('docAiStatus').textContent=fileErr;return}
 if(!live){
  $('docAiRaw').textContent='Greenwood Public School Notice: Parent-Teacher Meeting is on Saturday at 10:00 AM in Room 4.'
  $('docAiTrans').textContent='గ్రీన్‌వుడ్ పాఠశాల ప్రకటన: శనివారం ఉదయం 10 గంటలకు రూమ్ 4లో తల్లిదండ్రుల సమావేశం ఉంది.'
  $('docAiOut').hidden=false
  $('docAiStatus').textContent='Sample preview ready. Connect a Sarvam API key for live Document AI parsing.'
  return
 }
 if(requireUnlocked('Enter your access code to continue.',()=>$('docAiGo').click()))return
 $('docAiGo').disabled=true
 $('docAiOut').hidden=true
 $('docAiPlayer').hidden=true
 $('docAiStatus').textContent='Uploading & parsing document…'
 try{
  const fd=new FormData();fd.set('file',file,file.name);fd.set('language',$('docAiSrc').value)
  const job=await apiJson('/api/doc-parse',{method:'POST',body:fd},()=>$('docAiGo').click())
  if(!job){$('docAiStatus').textContent='Enter your access code to continue.';return}
  const done=await pollUntil(
   ()=>apiJson('/api/doc-parse?jobId='+encodeURIComponent(job.jobId),{method:'GET'},()=>$('docAiGo').click()),
   r=>{
    if(r.status==='failed'||r.status==='rejected')throw Error(r.error||'Could not parse document.')
    if(r.status==='completed'||r.status==='partially_completed')return true
    $('docAiStatus').textContent='Document AI status: '+r.status+'…'
    return false
   }
  )
  if(!done)return
  const extracted=(done.text||'').trim().slice(0,500)
  if(!extracted)throw Error('No readable text found in document.')
  $('docAiRaw').textContent=extracted
  $('docAiOut').hidden=false
  $('docAiStatus').textContent='Classifying urgency & generating voice…'
  const [cls,spk]=await Promise.all([
   apiJson('/api/classify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:extracted})},null).catch(()=>null),
   (()=>{const s=new FormData();s.set('text',extracted);s.set('language',$('docAiDst').value);s.set('source','auto');return apiJson('/api/speak',{method:'POST',body:s},()=>$('docAiGo').click())})()
  ])
  if(cls?.category){
   $('docAiCat').textContent=cls.urgent?'Urgent · '+cls.category:cls.category
   $('docAiCat').className='prism-badge '+(cls.urgent?'urgent':cls.category)
   $('docAiCat').hidden=false
  }
  if(!spk)return
  $('docAiTrans').textContent=spk.translated
  if(spk.audio){
   const b=new Blob([Uint8Array.from(atob(spk.audio),c=>c.charCodeAt(0))],{type:'audio/mpeg'})
   if(docAiUrl)URL.revokeObjectURL(docAiUrl)
   docAiUrl=URL.createObjectURL(b)
   $('docAiAudio').src=$('docAiSave').href=docAiUrl
   $('docAiPlayer').hidden=false
  }
  $('docAiStatus').textContent='Notice extracted, classified, and spoken.'
 }catch(e){$('docAiStatus').textContent=e.message}finally{$('docAiGo').disabled=false}
}

// 2. Document Translation
let sampleTxtFile=null
$('sampleDocTxt').onclick=()=>{
 sampleTxtFile=new File(['Parent Teacher Meeting Notice\nDate: Saturday 10:00 AM\nRoom: 4\nPlease bring the student progress report.'],'school-circular.txt',{type:'text/plain'})
 $('docTrStatus').textContent='Sample circular loaded. Tap Translate document.'
}
$('docTrFile').onchange=()=>{sampleTxtFile=null}
$('docTrGo').onclick=async()=>{
 const file=$('docTrFile').files[0]||sampleTxtFile
 if(!file){$('docTrStatus').textContent='Choose a PDF, DOCX, or TXT file first.';return}
 const fileErr=await checkUploadFile(file)
 if(fileErr){$('docTrStatus').textContent=fileErr;return}
 if(!live){$('docTrStatus').textContent='Connect a Sarvam API key to translate full documents.';return}
 if(requireUnlocked('Enter your access code to continue.',()=>$('docTrGo').click()))return
 $('docTrGo').disabled=true;$('docTrOut').hidden=true
 $('docTrStatus').textContent='Starting document translation…'
 try{
  const fd=new FormData();fd.set('file',file,file.name);fd.set('sourceLang',$('docTrSrc').value);fd.set('targetLang',$('docTrDst').value)
  const job=await apiJson('/api/doc-translate',{method:'POST',body:fd},()=>$('docTrGo').click())
  if(!job){$('docTrStatus').textContent='Enter your access code to continue.';return}
  const done=await pollUntil(
   ()=>apiJson('/api/doc-translate?jobId='+encodeURIComponent(job.jobId)+'&lang='+encodeURIComponent(job.targetLang),{method:'GET'},()=>$('docTrGo').click()),
   r=>{
    if(r.status==='failed')throw Error(r.error||'Translation failed.')
    if(r.downloadUrl)return true
    $('docTrStatus').textContent='Status: '+r.status+(r.exportState?' ('+r.exportState+')':'')+'…'
    return false
   },40
  )
  if(!done)return
  $('docTrDownload').href=done.downloadUrl
  $('docTrOut').hidden=false
  $('docTrStatus').textContent='Document translated cleanly.'
 }catch(e){$('docTrStatus').textContent=e.message}finally{$('docTrGo').disabled=false}
}

// 3. Dubbing
$('dubGo').onclick=async()=>{
 const file=$('dubFile').files[0]
 if(!file){$('dubStatus').textContent='Choose an MP4, WebM, MOV, MP3, or WAV clip up to 3.5 MB.';return}
 const fileErr=await checkUploadFile(file)
 if(fileErr){$('dubStatus').textContent=fileErr;return}
 if(!live){$('dubStatus').textContent='Connect a Sarvam API key to dub videos.';return}
 if(requireUnlocked('Enter your access code to continue.',()=>$('dubGo').click()))return
 $('dubGo').disabled=true;$('dubOut').hidden=true;$('dubProg').hidden=false;$('dubProg').value=5
 $('dubStatus').textContent='Uploading media to Sarvam Dubbing…'
 try{
  const fd=new FormData();fd.set('file',file,file.name);fd.set('sourceLang',$('dubSrc').value);fd.set('targetLang',$('dubDst').value)
  const job=await apiJson('/api/dub',{method:'POST',body:fd},()=>$('dubGo').click())
  if(!job){$('dubStatus').textContent='Enter your access code to continue.';return}
  const done=await pollUntil(
   ()=>apiJson('/api/dub?jobId='+encodeURIComponent(job.jobId),{method:'GET'},()=>$('dubGo').click()),
   r=>{
    if(r.status==='failed')throw Error(r.error||'Dubbing failed.')
    $('dubProg').value=Math.max(10,Number(r.progress||10))
    $('dubStatus').textContent='Dubbing: '+r.status+(r.step?' · '+r.step:'')+' ('+$('dubProg').value+'%)'
    return r.status==='completed'||r.status==='partial_failure'
   },50
  )
  if(!done)return
  $('dubLinks').textContent=''
  for(const ex of done.exports||[]){
   const a=document.createElement('a')
   a.className='pill wa';a.href=ex.url;a.target='_blank';a.rel='noopener noreferrer'
   a.textContent='Download '+ex.type.toUpperCase()+' ('+ex.lang+')'
   $('dubLinks').append(a)
  }
  $('dubOut').hidden=!$('dubLinks').children.length
  $('dubStatus').textContent='Dubbing complete.'
 }catch(e){$('dubStatus').textContent=e.message}finally{$('dubGo').disabled=false}
}

// 4. Voice Agent
const agentHistory=[]
let agentUrl=null,agentMedia=null,agentRec=false,agentTimer=null
function addAgentLine(who,text){
 const box=$('agentLog')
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
  $('agentStatus').textContent='Connect a Sarvam API key for live Voice Agent audio.'
  return
 }
 if(requireUnlocked('Enter your access code to continue.',()=>askAgent({wav,text})))return
 $('agentSend').disabled=true;$('agentMic').disabled=true
 $('agentStatus').textContent='Listening & thinking…'
 try{
  const fd=new FormData()
  if(wav)fd.set('audio',wav,'call.wav')
  else fd.set('text',text)
  fd.set('language',$('agentLang').value)
  fd.set('speaker',$('agentSpeaker').value)
  fd.set('stream','ws')
  fd.set('history',JSON.stringify(agentHistory.slice(-4)))
  const res=await apiJson('/api/agent',{method:'POST',body:fd},()=>askAgent({wav,text}))
  if(!res)return
  addAgentLine('user',res.userText)
  addAgentLine('bot',res.replyText)
  agentHistory.push({role:'user',content:res.userText},{role:'assistant',content:res.replyText})
  if(res.audio){
   const b=new Blob([Uint8Array.from(atob(res.audio),c=>c.charCodeAt(0))],{type:'audio/mpeg'})
   if(agentUrl)URL.revokeObjectURL(agentUrl)
   agentUrl=URL.createObjectURL(b)
   $('agentAudio').src=agentUrl;$('agentAudio').hidden=false
   $('agentAudio').play?.()?.catch(()=>{})
  }
  $('agentText').value=''
  $('agentStatus').textContent=res.transport==='ws'?'Reply spoken via Sarvam Realtime WebSocket.':'Reply spoken.'
 }catch(e){$('agentStatus').textContent=e.message}finally{$('agentSend').disabled=false;$('agentMic').disabled=false}
}
$('agentSend').onclick=()=>{const t=$('agentText').value.trim();if(!t){$('agentText').focus();return};askAgent({text:t})}
$('agentText').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('agentSend').click()}}
document.querySelectorAll('.agent-prompts button').forEach(b=>b.onclick=()=>askAgent({text:b.dataset.q}))
$('agentMic').onclick=async()=>{
 if(agentRec){
  clearInterval(agentTimer);agentRec=false;$('agentMic').textContent='Talk (15s)'
  const rec=agentMedia;agentMedia=null
  if(rec){
   try{const wav=await rec.stop();if(wav)await askAgent({wav})}
   catch{$('agentStatus').textContent='Speak for at least 1 second.'}
  }
  return
 }
 if(requireUnlocked('Enter your access code to continue.',()=>$('agentMic').click()))return
 let stream
 try{
  stream=await openMic(()=>{$('agentStatus').textContent='Allow microphone access to talk.'})
  let left=15
  agentMedia=startAudioRecorder(stream,{minSec:1,maxSec:15,sampleRate:16000})
  agentRec=true;$('agentMic').textContent='Stop (15s)'
  $('agentStatus').textContent='Talking… tap Stop when done.'
  agentTimer=setInterval(()=>{left--;$('agentMic').textContent=left>0?'Stop ('+left+'s)':'Stopping…';if(left<=0&&agentRec)$('agentMic').click()},1000)
 }catch(e){stream?.getTracks().forEach(t=>t.stop());$('agentStatus').textContent=typeof micErrorMessage==='function'?micErrorMessage(e):'Microphone unavailable.'}
}
