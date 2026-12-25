import {readFileSync} from 'node:fs'
const view=name=>readFileSync('views/'+name+'.html','utf8').trim()
const titles={
 home:['Home','Your words, their language.','Uniting India by removing language barriers. Speak or write in your language and be heard in 23 Indian languages + English.'],
 playground:['Send message','Send a message','Removing language barriers across 23 Indian languages + English. Speak or type, listen and share.'],
 'my-voice':['My voice','A voice they know','Record a 12-second sample in your regional language to unlock personal speech in 12 voice languages.'],
 suite:['AI Suite','Sarvam AI Suite','Read photo and PDF notices aloud, translate documents preserving layout, dub short videos, and talk to a multilingual voice agent.'],
 languages:['Languages','23 text & 12 voice languages','Browse all 23 supported languages (22 Indian languages + English) and 12 AI voice languages.'],
 families:['Use cases','Speak across every state','Uniting India by removing language barriers for families, elders, clinics, schools, and communities.'],
 developers:['Developers','Embed Suno on any website','Add a 1-line Listen button for 23 text and 12 voice languages, or connect the WhatsApp Business API.'],
 docs:['Integration guide','Listen with Suno','Embed a language and speech shortcut on your website with a single script.'],
 demo:['School demo','School notices','Try the Listen with Suno widget on a sample school website.'],
 help:['Help centre','How can we help?','Answers about language support, audio playback, voice recording and sharing.'],
 feedback:['Feedback','How did it go?','Tell the demo organiser what worked and what needs attention.'],
 terms:['Terms of use','Terms of use','Please read these guidelines before sharing AI-generated speech.'],
 privacy:['Privacy and consent','Your voice, your choice','See how Suno handles messages, recordings, storage and sharing.'],
 sitemap:['Site map','Explore Suno','Every page, in one place.'],
 '404':['Page not found','We lost that page','The address may have changed. Try the links below.']
}
const groups={'Product':['home','playground','my-voice','suite','languages'],'Explore':['families','developers','docs','demo'],'Support':['help','feedback','privacy','terms','sitemap']}
const url=name=>name==='home'?'/':'/'+name
const link=(name,current,cls='')=>`<a href="${url(name)}" class="${cls}"${name===current?' aria-current="page"':''}>${titles[name][0]}</a>`
const list=(current,map=false)=>Object.entries(groups).map(([key,items])=>`<div><small>${key}</small>${items.map(k=>link(k,current)+(map?'<p>'+titles[k][2]+'</p>':'')).join('')}</div>`).join('')
const scripts={home:['i18n','app','voice'],playground:['i18n','app','voice'],suite:['suite'],'my-voice':['i18n','voice'],feedback:['feedback'],docs:['snippet'],developers:['snippet'],languages:['languages']}
function render(name){
 const [label,heading,desc]=titles[name],home=name==='home'
 const body=name==='sitemap'?'<div class="map">'+list(name,true)+'</div>':name==='404'?'<div class="pair"><a class="pill dark" href="/">Go home</a>'+link('sitemap',name,'pill')+'</div>':view(name)
 const title=home?'Suno · Uniting India by removing language barriers':label+' · Suno'
 const path=url(name)
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#fffaf7">
<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="canonical" href="__BASE__${path}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="__BASE__/family.webp"><meta property="og:url" content="__BASE__${path}"><meta property="og:type" content="website">
<link rel="stylesheet" href="/style.css">${home?'<link rel="preload" href="/family.webp" as="image">':''}
</head><body class="page-${name}"><a class="skip" href="#main">Skip to content</a>
${home?'<div class="announcement"><span>✦</span>Uniting India · Removing language barriers across 23 languages <a href="/languages">Explore all →</a><span>✦</span></div>':''}
<header><div class="bar">${view('logo')}
<nav id="nav" aria-label="Main">${['families','languages','suite','developers','docs','help'].map(k=>link(k,name)).join('')}${link('playground',name,'mobile')}${link('my-voice',name,'mobile')}${link('demo',name,'mobile')}${link('feedback',name,'mobile')}${link('sitemap',name,'mobile')}</nav>
<div class="actions">${link('my-voice',name,'pill')}<a href="/playground" class="pill dark"${name==='playground'?' aria-current="page"':''}>Send message</a><button id="menu" aria-label="Toggle menu" aria-controls="nav" aria-expanded="false">☰</button></div></div></header>
<main id="main">${home?body.replace('__STUDIO__',view('playground')):`<section class="wrap content"><div class="intro"><small><a href="/">Suno</a> &nbsp; / &nbsp; ${label}</small><h1>${heading}</h1><p>${desc}</p></div>${['docs','privacy','help','terms'].includes(name)?'<div class="prose">'+body+'</div>':body}</section>`}</main>
<footer><div class="foot"><div>${view('logo')}<p>Uniting India by removing language barriers.</p><button class="pill" id="textSize" aria-pressed="false">Larger text</button></div>${list(name)}</div><div class="legal">© 2026 Suno <span>Powered by Sarvam AI</span></div></footer>
${(home||name==='playground')?view('recorder'):''}
<script src="/site.js"></script>${(scripts[name]||[]).map(x=>'<script src="/'+x+'.js"></script>').join('')}</body></html>`
}
export const pages=Object.fromEntries(Object.keys(titles).filter(k=>k!=='demo').map(k=>[url(k),render(k)]))
pages['/demo']=readFileSync('public/school.html','utf8').replace('<title>','<link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="canonical" href="__BASE__/demo"><title>')
export const sitemap='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+Object.keys(pages).filter(p=>p!=='/404').map(p=>'<url><loc>__BASE__'+p+'</loc></url>').join('')+'</urlset>'
