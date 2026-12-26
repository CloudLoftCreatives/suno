import {readFileSync,appendFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pages,sitemap,termsXml} from './pages.mjs'
let output='\nconst assets=new Map()\n'
function add(path,body,type){
 const etag='"'+createHash('sha256').update(body).digest('hex').slice(0,20)+'"'
 if(!path.endsWith('.xml')&&!path.endsWith('.txt')&&type!=='text/html; charset=utf-8')versions.set(path,etag.slice(1,-1))
 const source=typeof body==='string'?JSON.stringify(body):'Uint8Array.from(atob("'+body.toString('base64')+'"),c=>c.charCodeAt(0))'
 output+='assets.set('+JSON.stringify(path)+',['+source+','+JSON.stringify(type)+','+JSON.stringify(etag)+'])\n'
}
const versions=new Map()
add('/sitemap.xml',sitemap,'application/xml; charset=utf-8')
add('/terms.xml',termsXml,'application/xml; charset=utf-8')
add('/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: __BASE__/sitemap.xml\n','text/plain; charset=utf-8')
add('/suno2026indexnow89f3c1a2d4e6b7c8.txt','suno2026indexnow89f3c1a2d4e6b7c8','text/plain; charset=utf-8')
for(const file of ['site.js','i18n.js','app.js','style.css','voice.js','suite.js','languages.js','feedback.js','snippet.js','widget.js','site.webmanifest','favicon.svg','favicon.ico','icon-48.png','icon-192.png','icon-512.png','apple-touch-icon.png','family.webp','suno-preview.jpg']){
 const ext=file.split('.').pop()
 const binary=['webp','png','ico','jpg'].includes(ext)
 add('/'+file,readFileSync('public/'+file,binary?null:'utf8'),{js:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',png:'image/png',ico:'image/x-icon',jpg:'image/jpeg',webmanifest:'application/manifest+json; charset=utf-8'}[ext])
}
for(const l of ['en','hi','te','ta','kn','ml','bn','mr','gu','pa','od']){
 const f='samples/guide-'+l+'.mp3'
 add('/'+f,readFileSync('public/'+f),'audio/mpeg')
}
for(const l of ['bn','gu','hi','kn','ml','mr','od','pa','ta','te','as','brx','doi','ks','kok','mai','mni','ne','sa','sat','sd','ur']){
 const f='public/i18n/'+l+'.json'
 if(existsSync(f))add('/i18n/'+l+'.json',readFileSync(f,'utf8'),'application/json; charset=utf-8')
}
for(const [path,html] of Object.entries(pages)){
 let content=html.replace(/(href|src)="(\/[^"]+\.(?:js|css|webp|svg|png|ico|jpg))"/g,(match,attr,file)=>versions.has(file)?attr+'="'+file+'?v='+versions.get(file)+'"':match)
 if(versions.has('/suno-preview.jpg'))content=content.replaceAll('__BASE__/suno-preview.jpg','__BASE__/suno-preview.jpg?v='+versions.get('/suno-preview.jpg'))
 add(path,content,'text/html; charset=utf-8')
}
appendFileSync('dist/server/index.js',output)
