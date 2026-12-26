import {readFileSync} from 'node:fs'
const view=name=>readFileSync('views/'+name+'.html','utf8').trim()
const titles={
 home:['Home','Your words, their language.','Speak or text a message in your language and let anyone hear it as an audio note in any language, even in your own voice.'],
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
const scripts={home:['i18n','app','voice'],playground:['i18n','app','voice'],suite:['suite'],'document-ai':['suite'],'document-translation':['suite'],'video-dubbing':['suite'],'voice-agent':['suite'],'my-voice':['i18n','voice'],feedback:['feedback'],docs:['snippet'],developers:['snippet'],languages:['languages']}
const seoPriority=p=>p==='/'?'1.0':['/playground','/my-voice','/suite','/document-ai','/document-translation','/video-dubbing','/voice-agent','/languages'].includes(p)?'0.9':p.startsWith('/languages/')||['/families','/developers','/docs'].includes(p)?'0.8':['/help','/feedback','/sitemap'].includes(p)?'0.6':'0.4'
function seoSchema(name,label,desc,path,extraLang){
 if(name==='404')return ''
 const app={
  '@context':'https://schema.org',
  '@type':'SoftwareApplication',
  name:name==='home'?'Suno Voice Translator':label+' · Suno',
  applicationCategory:'UtilitiesApplication',
  operatingSystem:'Any',
  url:'__BASE__'+path,
  description:desc,
  inLanguage:extraLang?[extraLang]:['en','hi','te','ta','kn','ml','bn','mr','gu','pa','or','as'],
  offers:{'@type':'Offer',price:'0',priceCurrency:'INR'}
 }
 const itemListElement=[{'@type':'ListItem',position:1,name:'Suno',item:'__BASE__/'}]
 if(extraLang){
  itemListElement.push({'@type':'ListItem',position:2,name:'Languages',item:'__BASE__/languages'},{'@type':'ListItem',position:3,name:label,item:'__BASE__'+path})
 }else if(suiteNames.has(name)&&name!=='suite'){
  itemListElement.push({'@type':'ListItem',position:2,name:'AI Suite',item:'__BASE__/suite'},{'@type':'ListItem',position:3,name:label,item:'__BASE__'+path})
 }else if(name!=='home'){
  itemListElement.push({'@type':'ListItem',position:2,name:label,item:'__BASE__'+path})
 }
 const crumbs={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement}
 return `<script type="application/ld+json">${JSON.stringify(app)}<\/script><script type="application/ld+json">${JSON.stringify(crumbs)}<\/script>`
}
function render(name){
 const [label,heading,desc]=titles[name],home=name==='home'
 const langMap=name==='sitemap'?'<div class="lang-map"><small>Dedicated Language SEO Pages (23)</small><div class="pair">'+langMeta.map(([,slug,lName,nat])=>`<a class="pill" href="/languages/${slug}">${lName} · ${nat}</a>`).join('')+'</div></div>':''
 const body=name==='sitemap'?'<div class="map">'+list(name,true)+'</div>'+langMap:name==='404'?'<div class="pair"><a class="pill dark" href="/">Go home</a>'+link('sitemap',name,'pill')+'</div>':view(name)
 const title=home?'Suno · Uniting India by removing language barriers':label+' · Suno'
 const path=url(name)
 const robots=name==='404'?'noindex, follow':'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="${robots}"><meta name="theme-color" content="#fffaf7">
<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="canonical" href="__BASE__${path}"><link rel="sitemap" type="application/xml" title="Sitemap" href="__BASE__/sitemap.xml"><meta property="og:site_name" content="Suno"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="__BASE__/family.webp"><meta property="og:url" content="__BASE__${path}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="__BASE__/family.webp">${seoSchema(name,label,desc,path)}
<link rel="stylesheet" href="/style.css">${home?'<link rel="preload" href="/family.webp" as="image">':''}
</head><body class="page-${name}"><a class="skip" href="#main">Skip to content</a>
${home?'<div class="announcement"><span>✦</span>Uniting India · Removing language barriers across 23 languages <a href="/languages">Explore all →</a><span>✦</span></div>':''}
<header><div class="bar">${view('logo')}
<nav id="nav" aria-label="Main">${['families','languages','suite','developers','docs','help'].map(k=>link(k,name)).join('')}${link('playground',name,'mobile')}${link('my-voice',name,'mobile')}${link('feedback',name,'mobile')}${link('sitemap',name,'mobile')}</nav>
<div class="actions">${link('my-voice',name,'pill')}<a href="/playground" class="pill dark"${name==='playground'?' aria-current="page"':''}>Send message</a><button id="menu" aria-label="Toggle menu" aria-controls="nav" aria-expanded="false">☰</button></div></div></header>
<main id="main">${home?body.replace('__STUDIO__',view('playground')):`<section class="wrap content"><div class="intro"><small><a href="/">Suno</a>${suiteNames.has(name)&&name!=='suite'?' &nbsp; / &nbsp; <a href="/suite">AI Suite</a>':''} &nbsp; / &nbsp; ${label}</small><h1>${heading}</h1><p>${desc}</p></div>${['docs','privacy','help','terms'].includes(name)?'<div class="prose">'+body+'</div>':body}</section>`}</main>
<footer><div class="foot"><div>${view('logo')}<p>Uniting India by removing language barriers.</p><button class="pill" id="textSize" aria-pressed="false">Larger text</button></div>${list(name)}</div><div class="legal">© 2026 Suno <span>Powered by Sarvam AI</span></div></footer>
${(home||name==='playground')?view('recorder'):''}${suiteNames.has(name)?view('access'):''}
<script src="/site.js"></script>${(scripts[name]||[]).map(x=>'<script src="/'+x+'.js"></script>').join('')}</body></html>`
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
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>${title}</title><meta name="description" content="${desc}"><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"><meta name="theme-color" content="#fffaf7">
<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="canonical" href="__BASE__${path}"><link rel="sitemap" type="application/xml" title="Sitemap" href="__BASE__/sitemap.xml"><meta property="og:site_name" content="Suno"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="__BASE__/family.webp"><meta property="og:url" content="__BASE__${path}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="__BASE__/family.webp">${seoSchema('lang-'+code,name+' ('+native+')',desc,path,code)}
<link rel="stylesheet" href="/style.css">
</head><body class="page-language-detail"><a class="skip" href="#main">Skip to content</a>
<header><div class="bar">${view('logo')}
<nav id="nav" aria-label="Main">${['families','languages','suite','developers','docs','help'].map(k=>link(k,'languages')).join('')}${link('playground','languages','mobile')}${link('my-voice','languages','mobile')}${link('feedback','languages','mobile')}${link('sitemap','languages','mobile')}</nav>
<div class="actions">${link('my-voice','languages','pill')}<a href="/playground" class="pill dark">Send message</a><button id="menu" aria-label="Toggle menu" aria-controls="nav" aria-expanded="false">☰</button></div></div></header>
<main id="main"><section class="wrap content"><div class="intro"><small><a href="/">Suno</a> &nbsp; / &nbsp; <a href="/languages">Languages</a> &nbsp; / &nbsp; ${name}</small><h1>${name} (${native}) Translator</h1><p>${desc}</p></div>${body}</section></main>
<footer><div class="foot"><div>${view('logo')}<p>Uniting India by removing language barriers.</p><button class="pill" id="textSize" aria-pressed="false">Larger text</button></div>${list('languages')}</div><div class="legal">© 2026 Suno <span>Powered by Sarvam AI</span></div></footer>
<script src="/site.js"></script></body></html>`
}
export const pages={
 ...Object.fromEntries(Object.keys(titles).map(k=>[url(k),render(k)])),
 ...Object.fromEntries(langMeta.map(l=>['/languages/'+l[1],renderLang(l)]))
}
export const sitemap='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).filter(p=>p!=='/404').map(p=>'<url><loc>__BASE__'+p+'</loc><lastmod>__TODAY__</lastmod><changefreq>'+(seoPriority(p)==='1.0'||seoPriority(p)==='0.9'?'weekly':'monthly')+'</changefreq><priority>'+seoPriority(p)+'</priority></url>').join('')+'</urlset>'
