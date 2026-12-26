function filter(){
 let count=0
 const term=$('search').value.trim().toLowerCase()
 document.querySelectorAll('.choices').forEach((group,i)=>{
  let hits=0
  for(const a of group.querySelectorAll('a')){
   a.hidden=i>=Number($('support').value)||!(a.textContent+' '+a.dataset.lang).toLowerCase().includes(term)
   if(!a.hidden)hits++
  }
  group.hidden=group.previousElementSibling.hidden=!hits
  count+=hits
 })
 $('found').textContent=count?count+(count===1?' language':' languages')+' · Choose one to open the studio.':'No match. Change the filter or try another spelling.'
}
const qp=new URLSearchParams(typeof location!=='undefined'?location.search:'').get('q')
if(qp&&$('search'))$('search').value=qp
$('search').oninput=$('support').onchange=filter
filter()
