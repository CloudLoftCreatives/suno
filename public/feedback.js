$('lang').value=getPref('lang-speak')||getPref('lang-type')||getPref('lang')||'te'
if(typeof syncSunoSelect==='function')syncSunoSelect($('lang'))
function payload(){
 return {language:$('lang').value,outcome:$('outcome').value,comments:$('comments').value.trim()}
}
$('downloadFeedback').onclick=()=>{
 if(!$('review').reportValidity())return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(payload(),null,2)],{type:'application/json'}))
 a.download='suno-feedback-'+Date.now()+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 $('thanks').textContent='Downloaded a private copy.'
}
$('review').onsubmit=async e=>{
 e.preventDefault()
 const data=payload()
 if(!data.comments){$('comments').focus();return}
 $('submitFeedback').disabled=true
 $('thanks').textContent='Sending feedback…'
 try{
  const r=await fetch('/api/feedback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)})
  const result=await r.json().catch(()=>({}))
  if(!r.ok)throw Error(result.error||'Could not submit feedback.')
  $('thanks').textContent='Thank you. Keep this reference for your records: '+result.id
  if($('comments').value.trim()===data.comments)$('comments').value=''
 }catch(e){$('thanks').textContent='Could not confirm delivery. Download a copy or try later.'}
 finally{$('submitFeedback').disabled=false}
}
