const notes=[["Amma, tinnava?", "মা, খেয়েছ?", "Mom, have you eaten?", "મા, જમી લીધું?", "माँ, खाना खा लिया?", "ಅಮ್ಮ, ಊಟ ಆಯ್ತಾ?", "അമ്മേ, കഴിച്ചോ?", "आई, जेवलीस का?", "ମାଆ, ଖାଇଲୁ କି?", "ਮਾਂ, ਰੋਟੀ ਖਾ ਲਈ?", "அம்மா, சாப்பிட்டீங்களா?", "అమ్మా, తిన్నావా?", "মা, খালা নে?", "आइ, जाबाय नामा?", "मां, रुट्टी खादी?", "موج، توہہٕ چھُو کھٮ۪وٚمُت؟", "आवय, जेवलीं काय?", "माय, भोजन कयलहुँ?", "ꯏꯃꯥ, ꯆꯥꯛ ꯆꯥꯔꯕ꯭ꯔꯥ?", "आमा, खाना खानुभयो?", "अम्ब, भोजनं कृतवती वा?", "ᱟᱭᱳ, ᱡᱚᱢ ᱠᱮᱫᱟᱢ ᱥᱮ?", "امڙ، ماني کاڌي اٿئي؟", "امی، کھانا کھا لیا؟"], ["I’ve arrived.", "আমি পৌঁছে গেছি।", "I’ve arrived.", "હું પહોંચી ગયો છું.", "मैं पहुँच गया हूँ।", "ನಾನು ತಲುಪಿದ್ದೇನೆ.", "ഞാൻ എത്തി.", "मी पोहोचलो आहे.", "ମୁଁ ପହଞ୍ଚିଗଲି।", "ਮੈਂ ਪਹੁੰਚ ਗਿਆ ਹਾਂ।", "நான் வந்துவிட்டேன்.", "నేను చేరుకున్నాను.", "মই আহি পালোঁ।", "आं सौफैबाय।", "मैं पुज्जी गेआं।", "بہٕ ووتُس۔", "हांव पावलां.", "हम पहुँचि गेलहुँ।", "ꯑꯩ ꯌꯧꯔꯦ꯫", "म आइपुगेँ।", "अहम् आगतः।", "ᱤᱧ ᱥᱮᱴᱮᱨ ᱮᱱᱟᱧ᱾", "مان پهچي ويس.", "میں پہنچ گیا ہوں۔"], ["Happy birthday!", "শুভ জন্মদিন!", "Happy birthday!", "જન્મદિવસની શુભકામનાઓ!", "जन्मदिन मुबारक हो!", "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು!", "ജന്മദിനാശംസകൾ!", "वाढदिवसाच्या शुभेच्छा!", "ଜନ୍ମଦିନର ଶୁଭେଚ୍ଛା!", "ਜਨਮਦਿਨ ਮੁਬਾਰਕ!", "பிறந்தநாள் வாழ்த்துகள்!", "పుట్టినరోజు శుభాకాంక్షలు!", "জন্মদিনৰ শুভেচ্ছা!", "जोनोम साननि साबायखर!", "जन्मदिन दियां बधाइयां!", "وۄنۍ دۄہ مُبارک!", "जल्मदिसाचीं परबीं!", "जन्मदिनक शुभकामना!", "ꯄꯣꯛꯄ ꯅꯨꯃꯤꯠꯀꯤ ꯌꯥꯏꯐ ꯄꯥꯎꯖꯦꯜ!", "जन्मदिनको शुभकामना!", "जन्मदिनस्य शुभाशयाः!", "ᱡᱟᱱᱟᱢ ᱢᱟᱦᱟᱸ ᱨᱮᱱᱟᱜ ᱥᱟᱨᱦᱟᱣ!", "جنم ڏينهن مبارڪ!", "سالگرہ مبارک!"], ["Saturday at 10 am", "শনিবার সকাল ১০টা", "Saturday at 10 am", "શનિવારે સવારે ૧૦ વાગ્યે", "शनिवार सुबह १० बजे", "ಶನಿವಾರ ಬೆಳಿಗ್ಗೆ ೧೦ ಗಂಟೆಗೆ", "ശനിയാഴ്ച രാവിലെ 10 മണിക്ക്", "शनिवारी सकाळी १० वाजता", "ଶନିବାର ସକାଳ ୧୦ଟାରେ", "ਸ਼ਨੀਵਾਰ ਸਵੇਰੇ ੧੦ ਵਜੇ", "சனிக்கிழமை காலை 10 மணிக்கு", "శనివారం ఉదయం 10 గంటలకు", "শনিবাৰে পুৱা ১০ বজাত", "सुनिबार फुंनि १० रिंगा", "शनिवार बड्डलै १० बजे", "بٹوار صُبح ۱۰ بجے", "शेनवारा सकाळीं १० वरांचेर", "शनिदिन भोरे १० बजे", "ꯊꯥꯡꯖ ꯑꯌꯨꯛ ꯄꯨꯡ ꯱꯰", "शनिबार बिहान १० बजे", "शनिवासरे प्रातः दशवादने", "ᱥᱩᱱᱩᱢ ᱢᱟᱦᱟᱸ ᱥᱮᱛᱟᱜ ᱑᱐ ᱴᱟᱲᱟᱝ", "ڇنڇر صبح ۱۰ وڳي", "ہفتے کی صبح ۱۰ بجے"]]
let live=false,epoch=0,mp3,pending
const langIndex={"bn": 1, "en": 2, "gu": 3, "hi": 4, "kn": 5, "ml": 6, "mr": 7, "od": 8, "pa": 9, "ta": 10, "te": 11, "as": 12, "brx": 13, "doi": 14, "ks": 15, "kok": 16, "mai": 17, "mni": 18, "ne": 19, "sa": 20, "sat": 21, "sd": 22, "ur": 23}
const requested=params.get('lang')||getPref('lang')
$('lang').value=Object.hasOwn(langIndex,requested)?requested:'te'
function choose(){
 const v=$('voice'),i=langIndex[$('lang').value]
 v.options[0].disabled=i>11
 v.options[1].disabled=i>12
 v.selectedIndex=i>12?2:i===12?(clip?1:2):clip&&v.selectedIndex===1?1:0
 refresh()
}
$('copyText').onclick=async()=>{try{await navigator.clipboard.writeText($('spoken').textContent);$('copyText').textContent='Copied ✓';setTimeout(()=>{$('copyText').textContent='Copy translation'},2000);$('note').textContent='Translation copied. Paste it anywhere, including WhatsApp.'}catch{$('note').textContent='Select the translation above to copy it.'}}

const threadUrls=[]
function addTurn(kind,sourceText,targetText,pipeline,audioBlob){
 if(typeof document.createElement!=='function'||typeof $('threadList')?.append!=='function')return
 const item=document.createElement('div')
 item.className='turn '+kind
 const meta=document.createElement('small')
 meta.textContent=(kind==='voice-in'?'Voice -> Text':'Text -> Voice')+(pipeline?' · Sarvam: '+pipeline:'')
 const src=document.createElement('p')
 src.className='turn-src';src.dir='auto';src.textContent=sourceText
 const dst=document.createElement('p')
 dst.className='turn-dst';dst.dir='auto';dst.textContent=targetText
 item.append(meta,src,dst)
 if(audioBlob){
  const u=URL.createObjectURL(audioBlob);threadUrls.push(u)
  const au=document.createElement('audio');au.controls=true;au.src=u
  item.append(au)
 }
 $('threadList').prepend(item)
 $('thread').hidden=false
}
$('clearThread').onclick=()=>{
 while(threadUrls.length)URL.revokeObjectURL(threadUrls.pop())
 $('threadList').textContent=''
 $('thread').hidden=true
}
function showTranslation(text,lang,label='Ready to share',pipeline=''){
 $('resultLabel').textContent=label
 if(pipeline){$('pipelineTag').textContent='Sarvam: '+pipeline;$('pipelineTag').hidden=false}
 else{$('pipelineTag').textContent='';$('pipelineTag').hidden=true}
 $('spoken').textContent=text
 $('spoken').lang=lang==='od'?'or':lang
 $('waText').href='https://wa.me/?text='+encodeURIComponent(text)
 $('result').hidden=false
 $('result').focus()
}

function refresh(){
 pending?.abort();$('cancel').hidden=true;$('shareTip').hidden=true;epoch++;$('make').disabled=false;$('make').textContent=live?($('voice').selectedIndex===2?'Translate text':'Create voice message ▶'):'Preview translation'
 $('manageVoice').hidden=$('voice').selectedIndex!==1
 $('resultLabel').textContent='Ready to share'
 $('result').hidden=$('player').hidden=true;$('audio').pause();$('audio').removeAttribute('src')
 if(mp3)URL.revokeObjectURL(mp3)
 $('share').onclick=null;$('save').removeAttribute('href')
 $('count').textContent=$('msg').value.length+' / 500'
 $('note').textContent=live?'Ready · Type your message or tap 🎙 Speak (25s) to convert voice into text.':'Preview the built-in family examples below. Connect a Sarvam API key for custom translations and live voice.'
 document.querySelectorAll('[data-msg]').forEach(b=>{let state=notes[b.dataset.msg][0]===$('msg').value;b.classList.toggle('chosen',state);b.setAttribute('aria-pressed',state)})
}
function input(str){$('msg').value=str.slice(0,500);refresh()}
input(params.get('example')==='amma'?'Amma ela unnav':notes[0][0])
const hash=new URLSearchParams(location.hash.slice(1))
const fromWidget=hash.get('text')
if(fromWidget){input(fromWidget);history.replaceState(null,'',location.pathname+location.search)}
fetch('/api/status').then(r=>r.json()).then(v=>{
 $('access').hidden=!v.locked;live=v.live
 if(live){
  refresh()
  if(fromWidget){
   if(!v.locked)$('make').click()
   else $('note').textContent='Notice loaded. Enter your access code above and press Create voice message ▶.'
  }
 }else if(fromWidget||params.get('example')==='amma')$('make').click()
}).catch(()=>{$('note').textContent='Unable to connect. You can still preview the suggested messages.'})
document.querySelectorAll('[data-msg]').forEach(b=>b.onclick=()=>{$('format').value='auto';document.querySelector('.advanced summary').textContent='Input language · Automatic';input(notes[b.dataset.msg][0])})

$('msg').oninput=refresh;$('lang').onchange=()=>{storePref('lang',$('lang').value);choose()}
$('clear').onclick=()=>{if(sttUrl)URL.revokeObjectURL(sttUrl);sttUrl=null;$('sttPreview').pause();$('sttPreview').removeAttribute('src');$('sttPreview').hidden=true;input('');$('msg').focus()}
$('make').onclick=async()=>{
 let msg=$('msg').value.trim(),lang=$('lang').value,own=$('voice').selectedIndex===1
 if(!msg){$('msg').focus();$('note').textContent='Type a message first.';return}
 if(live&&!$('access').hidden&&!$('pass').value.trim()){$('pass').focus();$('note').textContent='Enter your access code.';return}
 if(live&&own&&!clip){$('modal').showModal();return}
 const clean=msg.toLowerCase().replace(/[?.!]+$/,'')
 const row=notes.find(r=>r.includes(msg)||r.some(x=>x.toLowerCase().replace(/[?.!]+$/,'')===clean))
 const sample=({
 'amma ela unnav':{te:'అమ్మా, ఎలా ఉన్నావు?',hi:'माँ, कैसी हो?',en:'Mom, how are you?'},
 'amma, dinner chesava':{te:'అమ్మా, రాత్రి భోజనం చేశావా?',hi:'माँ, रात का खाना खा लिया?',en:'Mom, did you have dinner?'}
 })[clean]?.[lang]
 if(!live){
 if(!row&&!sample){$('note').textContent='Custom translation requires a connected Sarvam API key. Tap one of the 4 example tabs above to preview.';return}
 showTranslation(sample||row[langIndex[lang]],lang)
 $('note').textContent='Built-in preview ready. Connect a Sarvam API key to generate spoken MP3 audio.';return}
 const seq=++epoch
 $('make').disabled=true;$('note').textContent='Preparing your translation and voice message…'
 const data=new FormData();data.set('text',msg);data.set('source',$('format').value);data.set('language',lang)
 if($('voice').selectedIndex===2)data.set('mode','text')
 if(own&&!$('consent').checked){$('modal').showModal();$('make').disabled=false;return}
 if(own){data.set('sample',clip,'sample.wav');data.set('consent','yes')}
 try{
 pending=new AbortController();$('cancel').hidden=false;const r=await fetch('/api/speak',{method:'POST',headers:$('access').hidden?{}:{'x-suno-code':$('pass').value.trim()},body:data,signal:pending.signal}),v=await r.json()
 if(seq!==epoch)return
 if(r.status===401){$('pass').value='';$('pass').focus()}
 if(!r.ok)throw Error(v.error||'Please try again.')
 if(!v.audio){showTranslation(v.translated,lang,'Ready to share',r.headers?.get('x-suno-pipeline')||'');addTurn('text-out',msg,v.translated,r.headers?.get('x-suno-pipeline'));$('note').textContent='Translation ready. Check names and numbers before sharing on WhatsApp.';return}
 const file=new File([Uint8Array.from(atob(v.audio),a=>a.charCodeAt(0))],'suno-ai-voice.mp3',{type:'audio/mpeg'})
 if(mp3)URL.revokeObjectURL(mp3)
 mp3=URL.createObjectURL(file)
 $('audio').src=$('save').href=mp3;$('audio').playbackRate=Number($('rate').value)
 const pipe=r.headers?.get('x-suno-pipeline')||''
 showTranslation(v.translated,lang,'Ready to share',pipe);$('player').hidden=false;$('audio').play().catch(()=>{})
 addTurn('text-out',msg,v.translated,pipe,file)
 $('shareTip').hidden=false;$('share').hidden=false
 $('share').onclick=async()=>{
  if(navigator.canShare?.({files:[file]})){
   try{await navigator.share({files:[file],title:'Suno AI voice message'});return}
   catch(e){if(e.name==='AbortError')return}
  }
  $('save').click()
  $('note').textContent='MP3 downloaded. Attach suno-ai-voice.mp3 in your WhatsApp chat (direct file push to WhatsApp requires a mobile share sheet or WhatsApp Business API).'
 }
 $('note').textContent='AI voice ready · Check names and numbers, then share to WhatsApp or download MP3.'
 }catch(e){if(seq===epoch)$('note').textContent=e.message}finally{if(seq===epoch){$('make').disabled=false;$('cancel').hidden=true}}
}
$('rate').onchange=()=>$('audio').playbackRate=Number($('rate').value)

$('voice').onchange=()=>{refresh();if($('voice').selectedIndex===1&&!clip)$('modal').showModal()}
$('manageVoice').onclick=()=>$('modal').showModal()
$('modal').querySelector('.close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{stop();if(!clip&&$('voice').selectedIndex===1)choose()}

$('format').onchange=()=>{
 const sum=document.querySelector('.advanced summary')
 if(sum)sum.textContent='Input language · '+$('format').selectedOptions[0].textContent.split(' · ')[0]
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
 if(live&&!$('access').hidden&&!$('pass').value.trim()){$('pass').focus();$('note').textContent='Enter your access code above first.';return}
 $('sttRecord').disabled=true;$('note').textContent='Allow microphone access to record your voice message.'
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
    if(!live){$('note').textContent='Voice recorded. Connect a Sarvam API key to convert voice into text.';return}
    $('note').textContent='Transcribing and translating your voice message…'
    const outLang=$('lang').value
    const fd=new FormData();fd.set('audio',wav,'voice.wav');fd.set('language',outLang)
    const r=await fetch('/api/transcribe',{method:'POST',headers:$('access').hidden?{}:{'x-suno-code':$('pass').value.trim()},body:fd})
    const v=await r.json()
    if(r.status===401){$('pass').value='';$('pass').focus()}
    if(!r.ok)throw Error(v.error||'Could not transcribe voice message.')
    input(v.transcript)
    const pipe=r.headers?.get('x-suno-pipeline')||''
    const label=v.detected&&v.detected!=='unknown'?'Heard ('+v.detected+') · Translated':'Voice message translated'
    showTranslation(v.translated,outLang,label,pipe)
    addTurn('voice-in',v.transcript,v.translated,pipe)
    $('note').textContent='Voice converted to text above and translated below. Press Create voice message ▶ if you also want spoken audio.'
   }catch(e){
    $('note').textContent=e.message==='short'?'Recording was too short. Speak for at least 1 second.':(e.message||'Could not read recording. Please try again.')
   }finally{$('sttRecord').disabled=false}
  }
  $('sttStop').hidden=false;$('sttProgress').value=0;$('sttProgress').hidden=false
  sttMedia.start();$('note').textContent='Recording · 25s left (tap Stop & convert when done)'
  sttTimer=setInterval(()=>{
   elapsed++;$('sttProgress').value=elapsed
   const left=25-elapsed
   $('note').textContent=left>0?'Recording · '+left+'s left':'Finishing recording…'
   if(left<=0)stopStt()
  },1000)
 }catch{
  stopStt();stream?.getTracks().forEach(t=>t.stop());$('sttRecord').disabled=false
  $('note').textContent='Microphone unavailable. Allow microphone access and try again.'
 }
}
$('sttStop').onclick=stopStt
addEventListener('pagehide',stopStt)
