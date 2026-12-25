import http from 'node:http'
import {gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import app from '../dist/server/index.js'
import {database} from './database.mjs'
const DB=database(process.env.SUNO_TEST==='yes'||process.env.SUNO_DB_PATH||false)
const port=Number(process.env.PORT||4173)
const prod=process.env.NODE_ENV==='production'||!!process.env.HOST
const hostBind=process.env.HOST||(prod?'0.0.0.0':'127.0.0.1')
const origin=process.env.PUBLIC_ORIGIN||'http://localhost:'+port
const school=readFileSync('public/school.html','utf8').replaceAll('src="/widget.js"', 'src="'+origin+'/widget.js"').replaceAll('href="/docs"', 'href="'+origin+'/docs"').replaceAll('href="/developers"', 'href="'+origin+'/developers"').replaceAll('href="/"', 'href="'+origin+'/"')
const listen=(p,handler)=>http.createServer(handler).listen(p,hostBind,()=>console.log(prod?'Listening on '+hostBind+':'+p:'http://localhost:'+p))
if(!prod){
 listen(port+1,(_,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','SAMEORIGIN');res.end(school)})
}
listen(port,async(req,res)=>{
 try{
 const host=req.headers.host
 const allowed=prod?(process.env.PUBLIC_ORIGIN?[new URL(process.env.PUBLIC_ORIGIN).host]:[host]):['localhost:'+port,'127.0.0.1:'+port]
 if(!host||!allowed.includes(host)){res.writeHead(403);return res.end()}
 const proto=req.headers['x-forwarded-proto']?.split(',')[0]?.trim()||(prod&&process.env.PUBLIC_ORIGIN?.startsWith('https://')?'https':'http')
 const parts=[]
 let size=0
 for await(const part of req){
  if((size+=part.length)>4000000){res.writeHead(413);return res.end()}
  parts.push(part)
 }
 const request=new Request(proto+'://'+host+req.url,{method:req.method,headers:req.headers,body:parts.length?Buffer.concat(parts):undefined})
 const response=await app.fetch(request,{DB,LOCAL_RUNNER:!prod,SARVAM_API_KEY:process.env.SARVAM_API_KEY,SUNO_ACCESS_CODE:process.env.SUNO_ACCESS_CODE})
 const headers=Object.fromEntries(response.headers)
 let bytes=Buffer.from(await response.arrayBuffer())
 if(!req.url.startsWith('/api/')&&bytes.length>1024&&!headers['content-type']?.startsWith('image/')){
  headers.vary='Accept-Encoding'
  if(/\bgzip\b/.test(req.headers['accept-encoding']||'')){
   bytes=gzipSync(bytes,{level:4})
   headers['content-encoding']='gzip'
  }
 }
 res.writeHead(response.status,headers)
 res.end(bytes)
 }catch{res.writeHead(400);res.end('Bad request')}
})
