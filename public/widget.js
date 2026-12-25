(()=>{
 const mount=document.currentScript
 const label='▶  Listen with Suno'
 const button=document.createElement('button')
 button.type='button'
 button.textContent=label
 button.style.cssText='background:linear-gradient(160deg,#303a5a,#171b2c);color:#fff;border:0;border-radius:999px;font:600 15px/1.2 system-ui,-apple-system,Arial,sans-serif;padding:12px 20px;cursor:pointer;box-shadow:0 3px 12px rgba(23,27,44,.18)'
 button.onclick=()=>{
  let el
  try{el=document.querySelector(mount.dataset.target||'article')}catch{}
  const text=el?.innerText?.trim()
  if(!text||text.length>500){
   button.textContent='Select 1–500 visible characters'
   if(typeof setTimeout==='function')setTimeout(()=>{button.textContent=label},3000)
   return
  }
  const url=new URL('/playground',mount.src)
  if(/^[a-z]{2,3}$/.test(mount.dataset.lang||''))url.searchParams.set('lang',mount.dataset.lang)
  url.hash=new URLSearchParams({text}).toString()
  button.textContent=label
  window.open(url.href,'_blank','noopener,noreferrer')
 }
 mount.after(button)
})()
