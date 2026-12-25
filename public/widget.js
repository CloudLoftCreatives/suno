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
  const text=(el?.innerText??el?.textContent??'').trim()
  if(!text||text.length>500){
   button.textContent='Select 1–500 visible characters'
   if(typeof setTimeout==='function')setTimeout(()=>{button.textContent=label},3000)
   return
  }
  const url=new URL('/playground',mount.src)
  if(/^[a-z]{2,3}$/.test(mount.dataset.lang||''))url.searchParams.set('lang',mount.dataset.lang)
  url.hash=new URLSearchParams({text}).toString()
  button.textContent=label
  if(typeof document.body?.append==='function'){
   const link=document.createElement('a')
   link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';link.style.display='none'
   document.body.append(link);link.click();link.remove()
  }else{
   window.open(url.href,'_blank','noopener,noreferrer')
  }
 }
 mount.after(button)
})()
