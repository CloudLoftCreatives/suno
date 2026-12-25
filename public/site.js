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

function startLiveMonitor(stream,opts={}){
 const wave=opts.wave,prog=opts.progress,cap=opts.caption,dur=opts.duration||25
 let raf=0,ctx,recog,stopped=false
 const bars=[]
 if(wave&&typeof document.createElement==='function'){
  if(!wave.children.length)for(let i=0;i<20;i++){const b=document.createElement('span');wave.append(b)}
  for(const b of wave.children)bars.push(b)
  wave.hidden=false
 }
 if(cap){cap.textContent='';cap.hidden=true}
 if(prog){prog.max=dur*10;prog.value=0;prog.hidden=false}
 let analyser,bins
 const AC=typeof AudioContext==='function'?AudioContext:(typeof webkitAudioContext==='function'?webkitAudioContext:null)
 if(AC&&stream){
  try{
   ctx=new AC()
   analyser=ctx.createAnalyser()
   analyser.fftSize=64
   ctx.createMediaStreamSource(stream).connect(analyser)
   bins=new Uint8Array(analyser.frequencyBinCount)
  }catch{}
 }
 const SR=typeof SpeechRecognition==='function'?SpeechRecognition:(typeof webkitSpeechRecognition==='function'?webkitSpeechRecognition:null)
 if(SR&&cap){
  try{
   recog=new SR()
   recog.continuous=true
   recog.interimResults=true
   if(opts.speechLang)recog.lang=opts.speechLang
   let finalTxt=''
   recog.onresult=e=>{
    let interim=''
    for(let i=e.resultIndex;i<e.results.length;i++){
     const txt=e.results[i][0]?.transcript||''
     if(e.results[i].isFinal)finalTxt+=(finalTxt?' ':'')+txt.trim()
     else interim+=txt
    }
    const line=(finalTxt+(interim?(finalTxt?' ':'')+interim:'')).trim()
    if(line){cap.textContent=line;cap.hidden=false}
   }
   recog.onerror=()=>{}
   recog.start()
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
   try{recog?.stop()}catch{}
   ctx?.close?.().catch?.(()=>{})
   if(wave){wave.hidden=true;for(const b of bars){b.style.height='8px';b.style.opacity='.55'}}
   if(prog)prog.hidden=true
  }
 }
}
