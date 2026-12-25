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
