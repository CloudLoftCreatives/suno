import {readFileSync} from 'node:fs'
const view=name=>readFileSync('views/'+name+'.html','utf8').trim()
const titles={
 home:['Home','Your language. Your voice. A billion connections.','Speak or type in your language. Anyone across India can hear it in theirs, even in your own voice.'],
 playground:['Send message','Send a message','Type or speak a message, pick any language, and hear it spoken in a standard voice or your own cloned voice.'],
 'my-voice':['My voice','A voice they know','Record a 12-second voice sample once. Any text you write or message you speak converts into an audio note in your own voice across 12 languages.'],
 suite:['AI Suite','Sarvam AI Suite','Read photo and PDF notices aloud, translate documents preserving layout, dub short videos, and talk to a multilingual voice agent.'],
 'document-ai':['Document AI','Photo & PDF notices to voice','Upload a school circular, clinic prescription, or paper photo (PDF, PNG, JPG). Suno reads it with Sarvam Vision, tags urgency, and creates spoken audio.'],
 'document-translation':['Document Translation','Translate PDF & DOCX preserving layout','Translate school circulars, forms, and office PDFs across 12 Indian languages while keeping original layout, tables, and formatting intact.'],
 'video-dubbing':['Video Dubbing','Dub short video & audio clips','Dub family clips, explainers, and announcements into 12 Indian languages with natural cloned voice timing and SRT subtitles.'],
 'voice-agent':['Voice Agent','Multilingual call & chat assistant','Talk or type in any Indian language. Suno Assistant listens, thinks with Sarvam 105B, and replies aloud in a natural voice over Realtime WebSocket.'],
 languages:['Languages','23 text & 12 voice languages','Browse all 23 supported languages (22 Indian languages + English) and 12 AI voice languages.'],
 families:['Use cases','Speak across every state','Uniting India by removing language barriers for families, elders, clinics, schools, and communities.'],
 developers:['Developers','Embed Suno on any website','Add a 1-line Listen button for 23 text and 12 voice languages, or connect the WhatsApp Business API.'],
 docs:['Integration guide','Listen with Suno','Embed a language and speech shortcut on your website with a single script.'],
 help:['Help centre','How can we help?','Answers about language support, audio playback, voice recording and sharing.'],
 feedback:['Feedback','How did it go?','Tell the demo organiser what worked and what needs attention.'],
 terms:['Terms of use','Terms of use','Please read these guidelines before sharing AI-generated speech.'],
 privacy:['Privacy and consent','Your voice, your choice','See how Suno handles messages, recordings, storage and sharing.'],
 sitemap:['Site map','Explore Suno','Every page, in one place.'],
 '404':['Page not found','We lost that page','The address may have changed. Try the links below.']
}
const suiteNames=new Set(['suite','document-ai','document-translation','video-dubbing','voice-agent'])
const langMeta=[
 ['bn','bengali','Bengali','বাংলা',true,true,'West Bengal & Tripura'],
 ['en','english','English','English',true,true,'Pan-India'],
 ['gu','gujarati','Gujarati','ગુજરાતી',true,true,'Gujarat'],
 ['hi','hindi','Hindi','हिन्दी',true,true,'North & Central India'],
 ['kn','kannada','Kannada','ಕನ್ನಡ',true,true,'Karnataka'],
 ['ml','malayalam','Malayalam','മലയാളം',true,true,'Kerala & Lakshadweep'],
 ['mr','marathi','Marathi','मराठी',true,true,'Maharashtra & Goa'],
 ['od','odia','Odia','ଓଡ଼ିଆ',true,true,'Odisha'],
 ['pa','punjabi','Punjabi','ਪੰਜਾਬੀ',true,true,'Punjab & Chandigarh'],
 ['ta','tamil','Tamil','தமிழ்',true,true,'Tamil Nadu & Puducherry'],
 ['te','telugu','Telugu','తెలుగు',true,true,'Andhra Pradesh & Telangana'],
 ['as','assamese','Assamese','অসমীয়া',false,true,'Assam'],
 ['brx','bodo','Bodo','बड़ो',false,false,'Assam & Northeast India'],
 ['doi','dogri','Dogri','डोगरी',false,false,'Jammu & Kashmir'],
 ['ks','kashmiri','Kashmiri','کٲشُر',false,false,'Jammu & Kashmir'],
 ['kok','konkani','Konkani','कोंकणी',false,false,'Goa & Konkan Coast'],
 ['mai','maithili','Maithili','मैथिली',false,false,'Bihar & Jharkhand'],
 ['mni','manipuri','Manipuri','ꯃꯤꯇꯩꯂꯣꯟ',false,false,'Manipur'],
 ['ne','nepali','Nepali','नेपाली',false,false,'Sikkim, West Bengal & Northeast'],
 ['sa','sanskrit','Sanskrit','संस्कृतम्',false,false,'Pan-India Classical'],
 ['sat','santali','Santali','ᱥᱟᱱᱛᱟᱲᱤ',false,false,'Jharkhand, Odisha & West Bengal'],
 ['sd','sindhi','Sindhi','سنڌي',false,false,'Gujarat & Maharashtra'],
 ['ur','urdu','Urdu','اردو',false,false,'Pan-India']
]
const groups={'Product':['home','playground','my-voice','suite','languages'],'AI Suite':['document-ai','document-translation','video-dubbing','voice-agent','families'],'Resources':['developers','docs','help','feedback','privacy','terms','sitemap']}
const url=name=>name==='home'?'/':'/'+name
const link=(name,current,cls='')=>`<a href="${url(name)}" class="${cls}"${name===current?' aria-current="page"':''}>${titles[name][0]}</a>`
const list=(current,map=false)=>Object.entries(groups).map(([key,items])=>`<div><small>${key}</small>${items.map(k=>link(k,current)+(map?'<p>'+titles[k][2]+'</p>':'')).join('')}</div>`).join('')
const scripts={home:['app','voice'],playground:['app','voice'],suite:['suite'],'document-ai':['suite'],'document-translation':['suite'],'video-dubbing':['suite'],'voice-agent':['suite'],'my-voice':['voice'],feedback:['feedback'],docs:['snippet'],developers:['snippet'],languages:['languages']}
const seoPriority=p=>p==='/'?'1.0':['/playground','/my-voice','/suite','/document-ai','/document-translation','/video-dubbing','/voice-agent','/languages'].includes(p)?'0.9':p.startsWith('/languages/')||['/families','/developers','/docs'].includes(p)?'0.8':['/help','/feedback','/sitemap'].includes(p)?'0.6':'0.4'
const headIcons=`<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/icon-48.png"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">`
function seoSchema(name,label,desc,path,extraLang){
 if(name==='404')return ''
 const graph=[]
 if(name==='home'){
  graph.push({
   '@type':'Organization',
   '@id':'__BASE__/#org',
   name:'Suno',
   url:'__BASE__/',
   logo:{'@type':'ImageObject',url:'__BASE__/icon-512.png',width:512,height:512},
   sameAs:['https://github.com/CloudLoftCreatives/suno']
  },{
   '@type':'WebSite',
   '@id':'__BASE__/#site',
   url:'__BASE__/',
   name:'Suno',
   alternateName:['Suno Voice Translator','Suno · Uniting India by Removing Language Barriers'],
   publisher:{'@id':'__BASE__/#org'},
   inLanguage:'en-IN',
   potentialAction:{
    '@type':'SearchAction',
    target:{'@type':'EntryPoint',urlTemplate:'__BASE__/languages?q={search_term_string}'},
    'query-input':'required name=search_term_string'
   }
  })
 }
 graph.push({
  '@type':'SoftwareApplication',
  name:name==='home'?'Suno Voice Translator':label+' · Suno',
  applicationCategory:'UtilitiesApplication',
  operatingSystem:'Web Browser, Android, iOS',
  url:'__BASE__'+path,
  description:desc,
  image:'__BASE__/suno-preview.jpg',
  featureList:'23 Indian languages, 12-second personal voice cloning, Document AI OCR, Layout-preserving PDF translation, Video dubbing, Multilingual Voice Agent',
  inLanguage:extraLang?[extraLang]:['en','hi','te','ta','kn','ml','bn','mr','gu','pa','or','as'],
  offers:{'@type':'Offer',price:'0',priceCurrency:'INR'}
 })
 const itemListElement=[{'@type':'ListItem',position:1,name:'Suno',item:'__BASE__/'}]
 if(extraLang){
  itemListElement.push({'@type':'ListItem',position:2,name:'Languages',item:'__BASE__/languages'},{'@type':'ListItem',position:3,name:label,item:'__BASE__'+path})
 }else if(suiteNames.has(name)&&name!=='suite'){
  itemListElement.push({'@type':'ListItem',position:2,name:'AI Suite',item:'__BASE__/suite'},{'@type':'ListItem',position:3,name:label,item:'__BASE__'+path})
 }else if(name!=='home'){
  itemListElement.push({'@type':'ListItem',position:2,name:label,item:'__BASE__'+path})
 }
 graph.push({'@type':'BreadcrumbList',itemListElement})
 if(name==='home'||name==='help'){
  graph.push({
   '@type':'FAQPage',
   mainEntity:[
    {'@type':'Question',name:'How many Indian languages does Suno support?',acceptedAnswer:{'@type':'Answer',text:'Suno supports 23 languages for text translation (22 scheduled Indian languages plus English), 11 languages for standard Sarvam Bulbul v3 speech, and 12 languages for 12-second personal voice cloning.'}},
    {'@type':'Question',name:'Can I translate typed messages into my own voice?',acceptedAnswer:{'@type':'Answer',text:'Yes. Record a 12-second voice sample once on /my-voice, then type or speak any message in Send a message and Suno translates it and speaks it in your own cloned voice.'}},
    {'@type':'Question',name:'Does Suno preserve formatting when translating school PDFs?',acceptedAnswer:{'@type':'Answer',text:'Yes. Sarvam Document Translation on /document-translation translates PDF, DOCX, and text circulars while keeping headings, tables, and page layout intact.'}}
   ]
  })
 }
 return `<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}<\/script>`
}
const hreflangs=path=>`<link rel="alternate" hreflang="x-default" href="__BASE__${path}"><link rel="alternate" hreflang="en-IN" href="__BASE__${path}">`
function metaHead({title,desc,path,robots,preloadHome=false,schemaHtml=''}){
 return `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="${robots}"><meta name="googlebot" content="${robots}"><meta name="application-name" content="Suno"><meta name="author" content="Suno"><meta name="theme-color" content="#171e36">
${headIcons}<link rel="canonical" href="__BASE__${path}">${hreflangs(path)}<link rel="sitemap" type="application/xml" title="Sitemap" href="__BASE__/sitemap.xml"><meta property="og:site_name" content="Suno"><meta property="og:locale" content="en_IN"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="__BASE__/suno-preview.jpg"><meta property="og:image:secure_url" content="__BASE__/suno-preview.jpg"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Suno connecting families across Indian languages"><meta property="og:url" content="__BASE__${path}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="__BASE__/suno-preview.jpg"><meta name="twitter:image:alt" content="Suno connecting families across Indian languages">${schemaHtml}
<link rel="stylesheet" href="/style.css">${preloadHome?'<link rel="preload" href="/family.webp" as="image">':''}`
}
const footLangControl=`<div class="foot-lang-pick"><label for="uiLang" class="ui-lang-lbl"><svg class="ico ui-lang-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></svg><span data-i18n="uiLang">Display language</span></label><select id="uiLang">${langMeta.map(([c,,n,nat])=>`<option value="${c}">${c==='en'?'English':nat+' · '+n}</option>`).join('')}</select></div>`
function render(name){
 const [label,heading,desc]=titles[name],home=name==='home'
 const langMap=name==='sitemap'?'<div class="lang-map"><small>Dedicated Language SEO Pages (23)</small><div class="pair">'+langMeta.map(([,slug,lName,nat])=>`<a class="pill" href="/languages/${slug}">${lName} · ${nat}</a>`).join('')+'</div></div>':''
 const body=name==='sitemap'?'<div class="map">'+list(name,true)+'</div>'+langMap:name==='404'?'<div class="pair"><a class="pill dark" href="/">Go home</a>'+link('sitemap',name,'pill')+'</div>':view(name)
 const title=home?'Suno · Uniting India by removing language barriers':label+' · Suno'
 const path=url(name)
 const robots=name==='404'?'noindex, follow':'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
 return `<!doctype html>
<html lang="en"><head>${metaHead({title,desc,path,robots,preloadHome:home,schemaHtml:seoSchema(name,label,desc,path)})}
</head><body class="page-${name}"><a class="skip" href="#main">Skip to content</a>
${home?'<div class="announcement"><span>✦</span>Uniting India · Removing language barriers across 23 languages <a href="/languages">Explore all →</a><span>✦</span></div>':''}
<header><div class="bar">${view('logo')}
<nav id="nav" aria-label="Main">${['families','languages','suite','developers','docs','help'].map(k=>link(k,name)).join('')}${link('playground',name,'mobile')}${link('my-voice',name,'mobile')}${link('feedback',name,'mobile')}${link('sitemap',name,'mobile')}</nav>
<div class="actions">${link('my-voice',name,'pill')}<a href="/playground" class="pill dark"${name==='playground'?' aria-current="page"':''}>Send message</a><button id="menu" aria-label="Toggle menu" aria-controls="nav" aria-expanded="false">☰</button></div></div></header>
<main id="main">${home?body.replace('__STUDIO__',view('playground')):`<section class="wrap content"><div class="intro"><small><a href="/">Suno</a>${suiteNames.has(name)&&name!=='suite'?' &nbsp; / &nbsp; <a href="/suite">AI Suite</a>':''} &nbsp; / &nbsp; ${label}</small><h1>${heading}</h1><p>${desc}</p></div>${['docs','privacy','help','terms'].includes(name)?'<div class="prose">'+body+'</div>':body}</section>`}</main>
<footer><div class="foot"><div>${view('logo')}<p>Uniting India by removing language barriers.</p><div class="foot-tools"><button class="pill" id="textSize" aria-pressed="false">Larger text</button>${footLangControl}</div></div>${list(name)}</div><div class="legal">© 2026 Suno <span>Powered by Sarvam AI</span></div></footer>
${(home||name==='playground')?view('recorder'):''}${suiteNames.has(name)?view('access'):''}
<script src="/site.js" defer></script><script src="/i18n.js" defer></script>${(scripts[name]||[]).map(x=>'<script src="/'+x+'.js" defer></script>').join('')}</body></html>`
}
function renderLang([code,slug,name,native,stdVoice,ownVoice,region]){
 const path='/languages/'+slug
 const title=name+' ('+native+') Voice & Text Translator · Suno'
 const desc='Speak, type, or translate notices into '+name+' ('+native+') using Suno. Supports '+(ownVoice?'My Voice cloning & ':'')+(stdVoice?'Bulbul v3 natural speech and ':'')+'Sarvam 23-language translation for '+region+'.'
 const caps=stdVoice?'Standard Bulbul v3 Voice · Personal 12s Voice Cloning · Native Text Translation':ownVoice?'Personal 12s Voice Cloning · Native Text Translation':'Native Script Text Translation · AI Voice Agents Input'
 const body=`<div class="cards policy-cards">
<article><small>Native Script</small><h3 lang="${code}" dir="auto">${native}</h3><p>${name} (${region}) with native script accuracy powered by Sarvam Translate &amp; 105B.</p></article>
<article><small>Voice &amp; Audio</small><h3>${stdVoice?'Standard + My Voice':ownVoice?'My Voice Cloning':'Text Output'}</h3><p>${ownVoice?'Convert any text or spoken message into a natural '+name+' audio note in your own cloned voice.':name+' supports fast native script translation ready to copy and share anywhere.'}</p></article>
<article><small>Availability</small><h3>23-Language Network</h3><p>${caps}.</p></article>
</div>
<div class="suite-nav-strip"><small>Start in ${name}</small><div class="pair"><a class="pill dark" href="/playground?lang=${code}">Open ${name} in Send a message ▶</a>${ownVoice?'<a class="pill" href="/my-voice?lang='+code+'">Clone voice for '+name+'</a>':''}<a class="pill" href="/document-ai">Read notices in ${name}</a><a class="pill" href="/document-translation">Translate PDFs to ${name}</a><a class="pill" href="/voice-agent">Voice Agent (${name})</a><a class="pill" href="/languages">All 23 languages</a></div></div>`
 return `<!doctype html>
<html lang="en"><head>${metaHead({title,desc,path,robots:'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',schemaHtml:seoSchema('lang-'+code,name+' ('+native+')',desc,path,code)})}
</head><body class="page-language-detail"><a class="skip" href="#main">Skip to content</a>
<header><div class="bar">${view('logo')}
<nav id="nav" aria-label="Main">${['families','languages','suite','developers','docs','help'].map(k=>link(k,'languages')).join('')}${link('playground','languages','mobile')}${link('my-voice','languages','mobile')}${link('feedback','languages','mobile')}${link('sitemap','languages','mobile')}</nav>
<div class="actions">${link('my-voice','languages','pill')}<a href="/playground" class="pill dark">Send message</a><button id="menu" aria-label="Toggle menu" aria-controls="nav" aria-expanded="false">☰</button></div></div></header>
<main id="main"><section class="wrap content"><div class="intro"><small><a href="/">Suno</a> &nbsp; / &nbsp; <a href="/languages">Languages</a> &nbsp; / &nbsp; ${name}</small><h1>${name} (${native}) Translator</h1><p>${desc}</p></div>${body}</section></main>
<footer><div class="foot"><div>${view('logo')}<p>Uniting India by removing language barriers.</p><div class="foot-tools"><button class="pill" id="textSize" aria-pressed="false">Larger text</button>${footLangControl}</div></div>${list('languages')}</div><div class="legal">© 2026 Suno <span>Powered by Sarvam AI</span></div></footer>
<script src="/site.js" defer></script><script src="/i18n.js" defer></script></body></html>`
}
export const pages={
 ...Object.fromEntries(Object.keys(titles).map(k=>[url(k),render(k)])),
 ...Object.fromEntries(langMeta.map(l=>['/languages/'+l[1],renderLang(l)]))
}
export const termsXml=`<?xml version="1.0" encoding="UTF-8"?><terms url="__BASE__/terms" updated="__TODAY__" project="Suno" attribution="Independent community project powered by Sarvam AI APIs"><rule id="consent">Personal 12-second voice cloning requires explicit consent and processes only the user's own voice or a consented sample stored locally in browser IndexedDB.</rule><rule id="no-impersonation">Impersonating any person, public figure, Sarvam moderator, admin, or organisation is strictly prohibited.</rule><rule id="no-nsfw-abuse">NSFW, sexually explicit, hateful, harassing, bullying, abusive, toxic, or unlawful content is strictly prohibited across all inputs and outputs.</rule><rule id="no-spam">Spamming, unsolicited bulk or direct messages, third-party advertisements, and unauthorized server promotions are strictly prohibited.</rule><rule id="ai-disclosure">Users must disclose that shared translations or audio notes are AI-generated and verify critical names, numbers, or medical/legal details.</rule><rule id="safeguards">Rate limits (12 requests/min, 150/day), same-origin checks, and optional demo access codes protect shared API credits and abuse prevention.</rule><reference name="HTML Terms">__BASE__/terms</reference><reference name="Privacy Policy">__BASE__/privacy</reference><reference name="Sitemap">__BASE__/sitemap.xml</reference></terms>`
export const sitemap='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'+Object.keys(pages).filter(p=>p!=='/404').map(p=>'<url><loc>__BASE__'+p+'</loc><lastmod>__TODAY__</lastmod><changefreq>'+(seoPriority(p)==='1.0'||seoPriority(p)==='0.9'?'weekly':'monthly')+'</changefreq><priority>'+seoPriority(p)+'</priority>'+(p==='/'?'<image:image><image:loc>__BASE__/suno-preview.jpg</image:loc><image:title>Suno Multilingual Indian Voice Platform</image:title></image:image>':'')+'</url>').join('')+'</urlset>'
