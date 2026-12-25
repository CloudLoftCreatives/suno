const origin=location.origin
if(location.pathname==='/docs'){
 $('code').textContent=$('code').textContent.replace('https://your-suno-host.example',origin)
}else{
 const update=()=>{
  const lang=$('preset').value
  const attr=lang?' data-lang="'+lang+'"':''
  $('embed').dataset.lang=lang
  $('code').textContent='<p id="notice">The parent teacher meeting is on Saturday at 10 am in Room 4.</p>\n<script src="'+origin+'/widget.js"\n  data-target="#notice"'+attr+'><\/script>'
 }
 $('preset').onchange=update
 update()
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('code').textContent);$('copy').textContent='Copied ✓'}
 catch{const range=document.createRange();range.selectNodeContents($('code'));getSelection().removeAllRanges();getSelection().addRange(range);$('copy').textContent='Selected · copy manually'}
 setTimeout(()=>$('copy').textContent='Copy snippet',2500)
}
