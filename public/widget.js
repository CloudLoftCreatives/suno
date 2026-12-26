(()=>{
 const mount=document.currentScript||document.querySelector('script[src*="widget.js"][data-target]')
 if(!mount)return
 const label='▶  Listen with Suno'
 const button=document.createElement('button')
 button.type='button'
 button.textContent=label
 button.style.cssText='background:linear-gradient(160deg,#303a5a,#171b2c);color:#ffffff;border:0;border-radius:999px;font:600 15px/1.2 system-ui,-apple-system,Arial,sans-serif;padding:12px 20px;cursor:pointer;box-shadow:0 3px 12px rgba(23,27,44,.18);display:inline-flex;align-items:center;gap:6px'
 button.onclick=()=>{
  let el
  try{el=document.querySelector(mount.dataset.target||'article')}catch{}
  const raw=(el?.innerText??el?.textContent??'').replace(/\s+/g,' ').trim()
  if(!raw){
   button.textContent='No notice text found'
   if(typeof setTimeout==='function')setTimeout(()=>{button.textContent=label},3000)
   return
  }
  const text=raw.length>1000?(raw.slice(0,995).replace(/\s+\S*$/,'')||raw.slice(0,995)):raw
  const url=new URL('/playground',mount.src)
  if(/^[a-z]{2,3}$/.test(mount.dataset.lang||''))url.searchParams.set('lang',mount.dataset.lang)
  url.hash=new URLSearchParams({text}).toString()
  button.textContent=label
  const w=window.open(url.href,'_blank')
  if(w){try{w.opener=null}catch{}}
  else if(typeof location==='object'&&typeof location.assign==='function'){location.assign(url.href)}
 }
 mount.after(button)
})()
