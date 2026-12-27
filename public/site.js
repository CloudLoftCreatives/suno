const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)
const storePref=(key,value)=>{try{localStorage.setItem('suno-'+key,value)}catch{}}
const getPref=key=>{try{return localStorage.getItem('suno-'+key)}catch{return null}}
const oldRoutes={studio:'playground',families:'families',developers:'developers',languages:'languages',faq:'help',privacy:'privacy',feedback:'feedback'}
if(location.pathname==='/'){
 const key=location.hash.slice(1)
 if(Object.hasOwn(oldRoutes,key))location.replace('/'+oldRoutes[key])
 if(key.startsWith('text='))location.replace('/playground#'+key)
}
function toggleMenu(open){
 $('nav').classList.toggle('open',open)
 $('menu').setAttribute('aria-expanded',String(open))
 $('menu').textContent=open?'×':'☰'
}
$('menu').onclick=()=>toggleMenu(!$('nav').classList.contains('open'))
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('nav').classList.contains('open')){toggleMenu(false);$('menu').focus()}
})
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggleMenu(false)})
function setSize(large){
 document.body.classList.toggle('large',large)
 for(const button of [$('textSize'),$('large')].filter(Boolean)){
  button.textContent=large?'Normal text':'Larger text'
  button.setAttribute('aria-pressed',String(large))
  button.onclick=()=>{storePref('large',String(!large));setSize(!large)}
 }
}
setSize(getPref('large')==='true')
if($('reset'))$('reset').onclick=()=>{
 storePref('lang','');storePref('large','false');setSize(false)
 $('resetStatus').textContent='Preferences cleared. Your voice recordings were left unchanged.'
}
function sticky(){document.querySelector('header').classList.toggle('solid',scrollY>25)}
addEventListener('scroll',sticky,{passive:true});sticky()
if($('togglePass')&&$('pass'))$('togglePass').onclick=()=>{
 const inp=$('pass'),btn=$('togglePass')
 const show=inp.type==='password'
 inp.type=show?'text':'password'
 btn.setAttribute('aria-label',show?'Hide access code':'Show access code')
 btn.setAttribute('aria-pressed',String(show))
 btn.title=show?'Hide':'Show'
 const eOn=btn.querySelector('.ico-eye'),eOff=btn.querySelector('.ico-eye-off')
 if(eOn&&eOff){eOn.hidden=show;eOff.hidden=!show}else btn.textContent=show?'Hide':'Show'
 try{inp.focus({preventScroll:true})}catch{inp.focus?.()}
}
if($('pastePass')&&$('pass'))$('pastePass').onclick=async()=>{
 const inp=$('pass'),btn=$('pastePass')
 const focusInp=()=>{try{inp.focus({preventScroll:true})}catch{inp.focus?.()}}
 const setOk=ok=>{
  btn.classList?.toggle?.('is-ok',ok)
  const pIco=btn.querySelector('.ico-paste'),kIco=btn.querySelector('.ico-ok')
  if(pIco&&kIco){pIco.hidden=ok;kIco.hidden=!ok}else btn.textContent=ok?'✓':'Paste'
 }
 try{
  if(!navigator.clipboard?.readText)throw Error('no-clip')
  const txt=(await navigator.clipboard.readText()).trim()
  if(!txt){
   if($('accessErr')){$('accessErr').textContent='Clipboard is empty. Copy your access code first.';$('accessErr').hidden=false}
   focusInp();return
  }
  inp.value=txt.slice(0,128)
  inp.oninput?.()
  if($('accessErr')){$('accessErr').textContent='';$('accessErr').hidden=true}
  setOk(true)
  setTimeout(()=>setOk(false),1400)
  focusInp()
 }catch{
  if($('accessErr')){$('accessErr').textContent='Tap inside the box and choose Paste.';$('accessErr').hidden=false}
  focusInp()
 }
}

function startLiveMonitor(stream,opts={}){
 const wave=opts.wave,prog=opts.progress,cap=opts.caption,dur=opts.duration||25
 let raf=0,ctx=opts.ctx||null,ownCtx=!ctx&&!opts.analyser,stopped=false
 const bars=[]
 if(wave&&typeof document.createElement==='function'){
  if(!wave.children.length)for(let i=0;i<20;i++){const b=document.createElement('span');wave.append(b)}
  for(const b of wave.children)bars.push(b)
  wave.hidden=false
 }
 if(cap){cap.textContent='';cap.hidden=true}
 if(prog){prog.max=dur*10;prog.value=0;prog.hidden=false}
 let analyser=opts.analyser||null,bins,src
 const AC=typeof AudioContext==='function'?AudioContext:(typeof webkitAudioContext==='function'?webkitAudioContext:null)
 if(analyser){
  try{
   analyser.fftSize=64
   bins=new Uint8Array(analyser.frequencyBinCount)
  }catch{}
 }else if((ctx||AC)&&stream){
  try{
   if(!ctx)ctx=new AC()
   ctx.resume?.().catch?.(()=>{})
   analyser=ctx.createAnalyser()
   analyser.fftSize=64
   src=ctx.createMediaStreamSource(stream)
   src.connect(analyser)
   bins=new Uint8Array(analyser.frequencyBinCount)
  }catch{}
 }
 const t0=typeof performance!=='undefined'?performance.now():Date.now()
 const step=()=>{
  if(stopped)return
  const now=typeof performance!=='undefined'?performance.now():Date.now()
  const sec=Math.min(dur,(now-t0)/1000)
  if(prog)prog.value=Math.round(sec*10)
  let avg=0
  if(analyser&&bins&&bars.length){
   analyser.getByteFrequencyData(bins)
   const mid=bars.length/2
   for(let i=0;i<bars.length;i++){
    const dist=Math.abs(i-mid+0.5)
    const idx=Math.min(bins.length-1,Math.floor(dist*1.4)+1)
    const v=bins[idx]||0
    avg+=v
    const h=Math.max(6,Math.min(40,6+Math.round((v/255)*34)))
    bars[i].style.height=h+'px'
    bars[i].style.opacity=v>18?'1':'0.45'
   }
   avg/=bars.length
  }
  opts.onTick?.(sec,avg)
  if(typeof requestAnimationFrame==='function'&&sec<dur)raf=requestAnimationFrame(step)
 }
 if(typeof requestAnimationFrame==='function')raf=requestAnimationFrame(step)
 return {
  stop(){
   if(stopped)return
   stopped=true
   if(raf&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(raf)
   try{src?.disconnect()}catch{}
   if(ownCtx)ctx?.close?.().catch?.(()=>{})
   if(wave){wave.hidden=true;for(const b of bars){b.style.height='8px';b.style.opacity='.55'}}
   if(prog)prog.hidden=true
  }
 }
}

/** Return a clear, user-facing explanation when microphone access or capture fails. */
function micErrorMessage(err){
 const n=err?.name||''
 if(n==='NotAllowedError'||n==='PermissionDeniedError'||n==='SecurityError')return 'Microphone permission is blocked. Allow Microphone access in your browser bar and tap Record again.'
 if(n==='NotFoundError'||n==='DevicesNotFoundError')return 'No microphone detected. Connect a mic or check your system Sound input settings.'
 if(n==='NotReadableError'||n==='TrackStartError'||n==='AbortError')return 'Microphone is busy in another app or tab. Close it and tap Record again.'
 return 'Microphone unavailable. Allow microphone access and tap Record your message.'
}

/** Acquire microphone access without flashing a prompt notice when already permitted. */
async function openMic(onWait){
 if(!navigator.mediaDevices?.getUserMedia)throw new DOMException('Microphone unsupported','NotFoundError')
 let perm=null
 try{perm=await navigator.permissions?.query?.({name:'microphone'})}catch{}
 if(perm?.state==='denied')throw new DOMException('Microphone permission denied','NotAllowedError')
 const timer=perm?.state!=='granted'&&typeof setTimeout==='function'?setTimeout(()=>onWait?.(),250):null
 try{
  return await navigator.mediaDevices.getUserMedia({audio:true})
 }finally{
  if(timer!==null&&typeof clearTimeout==='function')clearTimeout(timer)
 }
}

function resampleMono(samples,srcRate,dstRate){
 if(!srcRate||srcRate===dstRate)return samples
 const len=Math.max(1,Math.round(samples.length*dstRate/srcRate))
 const out=new Float32Array(len),ratio=samples.length/len
 for(let i=0;i<len;i++){
  const pos=i*ratio,i0=Math.floor(pos),i1=Math.min(samples.length-1,i0+1),f=pos-i0
  out[i]=samples[i0]*(1-f)+samples[i1]*f
 }
 return out
}

function pcmToWav(samples,sampleRate){
 const bytes=new ArrayBuffer(44+samples.length*2),view=new DataView(bytes)
 const tag=(at,s)=>[...s].forEach((x,i)=>view.setUint8(at+i,x.charCodeAt()))
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [at,n] of [[4,bytes.byteLength-8],[16,16],[24,sampleRate],[28,sampleRate*2],[40,bytes.byteLength-44]])view.setUint32(at,n,true)
 for(const [at,n] of [[20,1],[22,1],[32,2],[34,16]])view.setUint16(at,n,true)
 for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,32767*Math.max(-1,Math.min(1,samples[i])),true)
 return new Blob([bytes],{type:'audio/wav'})
}

/** Check for silent microphone capture and gently boost quiet spoken audio for clearer STT/cloning. */
function finalizeMonoPcm(samples){
 let peak=0
 for(let i=0;i<samples.length;i++){const a=Math.abs(samples[i]);if(a>peak)peak=a}
 if(peak<0.00025)return null
 if(peak<0.25){
  const gain=Math.min(12,0.7/peak)
  const out=new Float32Array(samples.length)
  for(let i=0;i<samples.length;i++)out[i]=Math.max(-1,Math.min(1,samples[i]*gain))
  return out
 }
 return samples
}

/** Record mono PCM via shared Web Audio API source with automatic MediaRecorder safety fallback. */
function startAudioRecorder(stream,{ctx=null,minSec=1,maxSec=25,sampleRate=16000}={}){
 const AC=typeof AudioContext==='function'?AudioContext:(typeof webkitAudioContext==='function'?webkitAudioContext:null)
 const ac=ctx||(AC?new AC():null)
 const tStart=Date.now()
 let finished=false
 if(ac&&typeof ac.createScriptProcessor==='function'){
  ac.resume?.().catch?.(()=>{})
  const srcRate=ac.sampleRate||48000,maxSamples=Math.floor(srcRate*maxSec)
  const chunks=[],mrParts=[]
  let total=0,analyser=null,mr=null
  const src=ac.createMediaStreamSource(stream)
  try{analyser=ac.createAnalyser();analyser.fftSize=64;src.connect(analyser)}catch{}
  const proc=ac.createScriptProcessor(4096,1,1)
  const mute=ac.createGain();mute.gain.value=0
  proc.onaudioprocess=e=>{
   if(finished||total>=maxSamples)return
   const ch=e.inputBuffer.getChannelData(0)
   const take=Math.min(ch.length,maxSamples-total)
   if(take>0){chunks.push(ch.slice(0,take));total+=take}
  }
  src.connect(proc);proc.connect(mute);mute.connect(ac.destination)
  if(typeof MediaRecorder==='function'){
   try{mr=new MediaRecorder(stream);mr.ondataavailable=e=>{if(e.data?.size)mrParts.push(e.data)};mr.start()}catch{mr=null}
  }
  const stopBackup=()=>new Promise(res=>{
   if(!mr||mr.state!=='recording')return res()
   mr.onstop=()=>res()
   try{mr.stop()}catch{res()}
  })
  return {
   analyser,
   async stop(cancelled=false){
    if(finished)return null
    finished=true
    try{proc.disconnect();src.disconnect();mute.disconnect()}catch{}
    await stopBackup()
    stream.getTracks().forEach(t=>t.stop())
    const wallSec=(Date.now()-tStart)/1000
    const durSec=total>0?total/srcRate:wallSec
    await ac.close?.().catch?.(()=>{})
    if(cancelled)return null
    if(durSec<minSec)throw Error('short')
    if(total>0){
     const merged=new Float32Array(total)
     let off=0
     for(const c of chunks){merged.set(c,off);off+=c.length}
     const clean=finalizeMonoPcm(resampleMono(merged,srcRate,sampleRate))
     if(clean)return pcmToWav(clean,sampleRate)
    }
    if(mrParts.length){
     const mime=mrParts[0]?.type||mr?.mimeType||'audio/webm'
     return await encodeMonoWav(new Blob(mrParts,{type:mime}),{minSec,maxSec,sampleRate})
    }
    throw Error('silent')
   }
  }
 }
 if(ac)ac.close?.().catch?.(()=>{})
 const parts=[]
 const mr=new MediaRecorder(stream)
 mr.ondataavailable=e=>{if(e.data?.size)parts.push(e.data)}
 mr.start()
 return {
  analyser:null,
  stop:(cancelled=false)=>new Promise((resolve,reject)=>{
   if(finished)return resolve(null)
   finished=true
   mr.onstop=async()=>{
    stream.getTracks().forEach(t=>t.stop())
    if(cancelled)return resolve(null)
    try{
     const mime=parts[0]?.type||mr.mimeType||'audio/webm'
     resolve(await encodeMonoWav(new Blob(parts,{type:mime}),{minSec,maxSec,sampleRate}))
    }catch(e){reject(e)}
   }
   if(mr.state==='recording')mr.stop()
   else{stream.getTracks().forEach(t=>t.stop());reject(Error('short'))}
  })
 }
}

/** Downsample and encode any recorded audio Blob as mono 16-bit PCM WAV. */
async function encodeMonoWav(blob,{minSec=1,maxSec=25,sampleRate=16000}={}){
 const ctx=new AudioContext()
 let decoded
 try{decoded=await ctx.decodeAudioData(await blob.arrayBuffer())}finally{await ctx.close()}
 if(decoded.duration<minSec)throw Error('short')
 const maxDur=Math.min(decoded.duration,maxSec)
 let buf=decoded
 if(typeof OfflineAudioContext==='function'&&decoded.sampleRate!==sampleRate){
  const off=new OfflineAudioContext(1,Math.ceil(maxDur*sampleRate),sampleRate)
  const src=off.createBufferSource()
  src.buffer=decoded
  src.connect(off.destination)
  src.start(0,0,maxDur)
  buf=await off.startRendering()
 }
 const sRate=buf.sampleRate
 const raw=buf.getChannelData(0).slice(0,Math.floor(sRate*maxSec))
 const clean=finalizeMonoPcm(raw)
 if(!clean)throw Error('silent')
 return pcmToWav(clean,sRate)
}

/** Close any open custom Suno dropdown menus and optionally refocus the active trigger. */
function closeSunoMenus(focusBtn=false){
 document.querySelectorAll('.suno-select.open').forEach(w=>{
  w.classList.remove('open','drop-up','drop-right')
  const m=w.querySelector('.suno-menu'),b=w.querySelector('.suno-trigger')
  if(m)m.hidden=true
  if(b){
   b.setAttribute('aria-expanded','false')
   if(focusBtn)b.focus()
  }
 })
}

function syncSunoSelect(sel){
 if(!sel||typeof document.createElement!=='function'||sel.hidden)return
 if(!sel.dataset.sunoInit){
  sel.dataset.sunoInit='1'
  const wrap=document.createElement('div')
  wrap.className='suno-select'
  if(sel.id)wrap.dataset.for=sel.id
  sel.parentNode.insertBefore(wrap,sel)
  const btn=document.createElement('button')
  btn.type='button'
  btn.className='suno-trigger'
  btn.setAttribute('aria-haspopup','listbox')
  btn.setAttribute('aria-expanded','false')
  const txt=document.createElement('span')
  txt.className='suno-val'
  const chev=document.createElementNS('http://www.w3.org/2000/svg','svg')
  chev.setAttribute('viewBox','0 0 14 9')
  chev.setAttribute('aria-hidden','true')
  chev.setAttribute('class','suno-chev')
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  path.setAttribute('d','M1 1.5L7 7.5L13 1.5')
  path.setAttribute('fill','none')
  path.setAttribute('stroke','currentColor')
  path.setAttribute('stroke-width','1.7')
  path.setAttribute('stroke-linecap','round')
  chev.append(path)
  btn.append(txt,chev)
  const menu=document.createElement('div')
  menu.className='suno-menu'
  menu.setAttribute('role','listbox')
  menu.hidden=true
  wrap.append(sel,btn,menu)
  sel.classList.add('suno-native')
  sel.tabIndex=-1
  sel.setAttribute('aria-hidden','true')
  const close=()=>closeSunoMenus(false)
  btn.onclick=e=>{
   e.stopPropagation()
   const willOpen=menu.hidden
   close()
   if(!willOpen)return
   syncSunoSelect(sel)
   menu.hidden=false
   wrap.classList.remove('drop-up','drop-right')
   wrap.classList.add('open')
   btn.setAttribute('aria-expanded','true')
   const r=btn.getBoundingClientRect()
   const spaceBelow=window.innerHeight-r.bottom,spaceAbove=r.top
   const goUp=spaceBelow<240&&spaceAbove>spaceBelow
   if(goUp)wrap.classList.add('drop-up')
   menu.style.maxHeight=Math.max(130,Math.min(300,(goUp?spaceAbove:spaceBelow)-14))+'px'
   const mr=menu.getBoundingClientRect()
   if(mr.right>window.innerWidth-12&&r.right>180)wrap.classList.add('drop-right')
   menu.querySelector('.suno-opt.selected')?.scrollIntoView?.({block:'nearest'})
  }
  btn.onkeydown=e=>{if(e.key==='Escape')close()}
  sel.addEventListener('change',()=>syncSunoSelect(sel))
  wrap._suno={btn,txt,menu,close}
 }
 const {btn,txt,menu,close}=sel.parentNode._suno||{}
 if(!btn||!menu)return
 const cur=sel.options[sel.selectedIndex]
 txt.textContent=cur?cur.textContent:''
 btn.className='suno-trigger'+(sel.classList.contains('voice-own')?' voice-own':'')
 menu.textContent=''
 const addItems=(parent,container)=>{
  for(const node of parent.children||[]){
   if(node.tagName==='OPTGROUP'){
    if(node.hidden||![...node.children].some(c=>!c.hidden))continue
    if(node.label){
     const lbl=document.createElement('div')
     lbl.className='suno-group'
     lbl.textContent=node.label
     container.append(lbl)
    }
    addItems(node,container)
   }else if(node.tagName==='OPTION'&&!node.hidden){
    const opt=document.createElement('button')
    opt.type='button'
    opt.setAttribute('role','option')
    const isSel=node.index===sel.selectedIndex
    const isProfile=node.value?.startsWith('profile:')
    const isAdd=node.value==='own'
    opt.className='suno-opt'+(isSel?' selected':'')+(isProfile?' own':isAdd?' own-add':'')
    opt.setAttribute('aria-selected',String(isSel))
    opt.disabled=node.disabled
    if(isProfile){
     const nameSpan=document.createElement('span')
     nameSpan.className='suno-opt-name'
     nameSpan.textContent=node.textContent
     const tagSpan=document.createElement('span')
     tagSpan.className='suno-tag'
     tagSpan.textContent=(typeof tr==='function'&&tr('myVoice'))||'My voice'
     opt.append(nameSpan,tagSpan)
    }else if(isAdd){
     const ns='http://www.w3.org/2000/svg'
     const ico=document.createElementNS(ns,'svg')
     ico.setAttribute('viewBox','0 0 24 24');ico.setAttribute('fill','none');ico.setAttribute('stroke','currentColor');ico.setAttribute('stroke-width','2');ico.setAttribute('stroke-linecap','round');ico.setAttribute('stroke-linejoin','round');ico.setAttribute('aria-hidden','true');ico.setAttribute('class','suno-add-ico')
     const p=document.createElementNS(ns,'path');p.setAttribute('d','M12 5v14M5 12h14')
     ico.append(p)
     const lbl=document.createElement('span')
     lbl.textContent=node.textContent
     opt.append(ico,lbl)
    }else{
     opt.textContent=node.textContent
    }
    opt.onclick=e=>{
     e.stopPropagation()
     if(node.disabled)return
     sel.selectedIndex=node.index
     if(typeof sel.dispatchEvent==='function')sel.dispatchEvent(new Event('change'))
     else sel.onchange?.()
     close()
     btn.focus()
    }
    container.append(opt)
   }
  }
 }
 addItems(sel,menu)
}
 if(typeof document.addEventListener==='function'){
 document.addEventListener('click',e=>{
  if(!e.target?.closest?.('.suno-select'))closeSunoMenus(false)
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeSunoMenus(true)
 })
 addEventListener('orientationchange',()=>closeSunoMenus(false))
 addEventListener('resize',()=>{if(document.querySelector?.('.suno-select.open'))closeSunoMenus(false)})
 document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('select').forEach(s=>{if(!s.hidden)syncSunoSelect(s)})
 })
}

function fmtAudioTime(sec){
 if(!Number.isFinite(sec)||sec<0)return '0:00'
 const t=Math.round(sec),m=Math.floor(t/60),s=t%60
 return m+':'+String(s).padStart(2,'0')
}

/** Upgrade a native <audio> element with a fluid Suno waveform scrubber player inside hostEl. */
function mountAudioPlayer(audioEl,hostEl){
 if(!audioEl||!hostEl||typeof document.createElement!=='function')return null
 if(audioEl.dataset.sunoAp)return null
 audioEl.dataset.sunoAp='1'
 audioEl.controls=false
 audioEl.classList?.add?.('sr-audio')
 const wrap=document.createElement('div')
 wrap.className='suno-ap'
 const playBtn=document.createElement('button')
 playBtn.type='button'
 playBtn.className='ap-play'
 playBtn.setAttribute('aria-label','Play voice message')
 const svgNs='http://www.w3.org/2000/svg'
 const mkSvg=(paths,hidden=false)=>{
  const s=document.createElementNS(svgNs,'svg')
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true')
  if(hidden)s.hidden=true
  for(const [tag,attrs] of paths){
   const n=document.createElementNS(svgNs,tag)
   for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v)
   s.append(n)
  }
  return s
 }
 const icoPlay=mkSvg([['path',{d:'M7 5.5v13l11-6.5-11-6.5Z',fill:'currentColor'}]],false)
 icoPlay.setAttribute('class','ap-ico-play')
 const icoPause=mkSvg([['rect',{x:'6.5',y:'5',width:'4',height:'14',rx:'1.3',fill:'currentColor'}],['rect',{x:'13.5',y:'5',width:'4',height:'14',rx:'1.3',fill:'currentColor'}]],true)
 icoPause.setAttribute('class','ap-ico-pause')
 playBtn.append(icoPlay,icoPause)

 const track=document.createElement('div')
 track.className='ap-track'
 const barsEl=document.createElement('div')
 barsEl.className='ap-bars'
 barsEl.setAttribute('aria-hidden','true')
 const heights=[.34,.58,.86,.48,.96,.7,.42,.82,1,.64,.44,.9,.74,.5,.88,.62,.38,.78,.56,.42,.72,.38]
 const bars=heights.map(h=>{
  const b=document.createElement('span')
  b.className='ap-bar'
  b.style.height=Math.round(h*100)+'%'
  barsEl.append(b)
  return b
 })
 const range=document.createElement('input')
 range.type='range';range.className='ap-range';range.min='0';range.max='1000';range.value='0'
 range.setAttribute('aria-label','Seek audio playback')
 track.append(barsEl,range)

 const timeEl=document.createElement('span')
 timeEl.className='ap-time'
 timeEl.textContent='0:00'

 wrap.append(playBtn,track,timeEl)
 hostEl.textContent=''
 hostEl.append(wrap)

 const sync=()=>{
  const dur=Number.isFinite(audioEl.duration)&&audioEl.duration>0?audioEl.duration:0
  const cur=Number.isFinite(audioEl.currentTime)?audioEl.currentTime:0
  const ratio=dur?Math.max(0,Math.min(1,cur/dur)):0
  const playing=!audioEl.paused&&!audioEl.ended
  wrap.classList.toggle('playing',playing)
  icoPlay.hidden=playing
  icoPause.hidden=!playing
  playBtn.setAttribute('aria-label',playing?'Pause':'Play voice message')
  range.value=String(Math.round(ratio*1000))
  const activeIdx=Math.floor(ratio*bars.length)
  bars.forEach((b,i)=>{
   b.classList.toggle('lit',dur>0&&(playing||cur>0.05)&&i/bars.length<=ratio)
   b.classList.toggle('now',playing&&i===activeIdx)
  })
  timeEl.textContent=playing||cur>0.05?(fmtAudioTime(cur)+(dur?' / '+fmtAudioTime(dur):'')):(dur?fmtAudioTime(dur):'0:00')
 }

 playBtn.onclick=()=>{
  if(!audioEl.src)return
  if(audioEl.paused){
   document.querySelectorAll('audio').forEach(a=>{if(a!==audioEl&&!a.paused)a.pause()})
   audioEl.play?.().catch(()=>{})
  }else{
   audioEl.pause()
  }
 }
 range.oninput=()=>{
  const dur=Number.isFinite(audioEl.duration)&&audioEl.duration>0?audioEl.duration:0
  if(dur)audioEl.currentTime=(Number(range.value)/1000)*dur
  sync()
 }
 ['play','pause','ended','timeupdate','loadedmetadata','durationchange','emptied'].forEach(ev=>{
  audioEl.addEventListener(ev,sync)
 })
 sync()
 return {sync}
}
