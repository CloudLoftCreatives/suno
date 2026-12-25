let clip,media,timer,take
const standalone=location.pathname==='/my-voice'
const active=()=>standalone||$('modal').open
function stop(){$('endTake').hidden=true;$('elapsed').hidden=true;clearInterval(timer);if(media?.state==='recording')media.stop();media?.stream.getTracks().forEach(t=>t.stop())}
$('consent').onchange=()=>{$('loadVoice').disabled=$('record').disabled=!$('consent').checked;if(!$('consent').checked)$('remove').click()}
function resetClip(){$('persist').hidden=true;if(take)URL.revokeObjectURL(take);take=null;clip=null;$('sample').removeAttribute('src');$('sample').hidden=$('use').hidden=$('remove').hidden=true;if(!standalone)choose()}
$('remove').onclick=()=>{stop();resetClip();$('recStatus').textContent='Recording removed.'}
$('use').onclick=async()=>{if(standalone){
 if(!clip||!$('consent').checked)return
 try{await voiceStore('save',clip);location.assign('/playground?voice=saved')}catch{failed()}
 return
}$('voice').selectedIndex=1;$('modal').close();refresh();$('make').focus()}
async function toWav(blob){
 const ctx=new AudioContext();let b
 try{b=await ctx.decodeAudioData(await blob.arrayBuffer())}finally{await ctx.close()}
 if(b.duration<10)throw Error()
 const samples=b.getChannelData(0).slice(0,b.sampleRate*14),bytes=new ArrayBuffer(44+samples.length*2),view=new DataView(bytes)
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
 $('recStatus').textContent='Original recording · Stored in this tab only.'}catch{$('recStatus').textContent='Could not read the recording. Please try again.'}finally{$('record').disabled=!$('consent').checked;$('consent').disabled=false}}
 $('endTake').hidden=false;$('elapsed').value=0;$('elapsed').hidden=false;media.start();$('consent').disabled=true;$('recStatus').textContent='Recording · 12s'
 timer=setInterval(()=>{$('recStatus').textContent='Recording · '+(--left)+'s';$('elapsed').value=12-left;if(!left)stop()},1000)
 }catch{stop();stream?.getTracks().forEach(t=>t.stop());$('record').disabled=false;$('recStatus').textContent='Microphone unavailable. Allow access in a supported browser and try again.'}
}
function activateClip(blob){
 resetClip()
 clip=blob
 take=URL.createObjectURL(clip)
 $('sample').src=take
 for(const id of ['sample','remove','use','persist'])$(id).hidden=false
}
function voiceStore(action,blob){
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('suno-private-voice',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('samples')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('samples',action==='get'?'readonly':'readwrite')
   const table=tx.objectStore('samples')
   const request=action==='save'?table.put(blob,'me'):action==='delete'?table.delete('me'):table.get('me')
   tx.oncomplete=()=>{db.close();resolve(request.result)}
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
let storedClip,savedURL
function displaySaved(blob){
 if(savedURL)URL.revokeObjectURL(savedURL)
 storedClip=blob
 $('stored').hidden=!blob
 $('savedAudio').removeAttribute('src')
 if(blob)$('savedAudio').src=savedURL=URL.createObjectURL(blob)
}
const failed=()=>{$('recStatus').textContent='Device storage unavailable. Check browser permissions.'}
voiceStore('get').then(blob=>{
 displaySaved(blob)
 if(!standalone&&params.get('voice')==='saved'){
  if(langIndex[$('lang').value]>12){$('lang').value='te';choose()}
  $('modal').showModal()
  $('recStatus').textContent=blob?'Confirm consent, then load your saved voice.':'No sample found. Make a new recording.'
  history.replaceState(null,'','/playground')
 }
}).catch(failed)
$('persist').onclick=async()=>{
 if(!clip||!$('consent').checked)return
 const blob=clip
 try{await voiceStore('save',blob);displaySaved(blob);$('recStatus').textContent='Saved in this browser.'}catch{failed()}
}
$('loadVoice').onclick=()=>{
 if(!storedClip||!$('consent').checked||media?.state==='recording')return
 activateClip(storedClip)
 $('recStatus').textContent=standalone?'Saved voice loaded.':'Saved voice loaded. Select Use voice.'
}
$('forget').onclick=async()=>{
 try{await voiceStore('delete');displaySaved(null);resetClip();$('recStatus').textContent='Saved voice removed from this browser.'}catch{failed()}
}
$('modal').addEventListener('close',()=>{$('sample').pause();$('savedAudio').pause()})

addEventListener('pagehide',stop)
if(!standalone)choose()
$('endTake').onclick=stop
