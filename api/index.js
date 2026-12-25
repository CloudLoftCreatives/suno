import {gzipSync} from 'node:zlib'
import {DatabaseSync} from 'node:sqlite'
import app from '../dist/server/index.js'

const SCHEMA=`CREATE TABLE IF NOT EXISTS feedback (id TEXT PRIMARY KEY NOT NULL, created INTEGER NOT NULL, language TEXT NOT NULL, outcome TEXT NOT NULL, comments TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS quotas (id TEXT PRIMARY KEY NOT NULL, slot INTEGER NOT NULL, hits INTEGER NOT NULL);`

let cachedDB
function getDB(){
 if(cachedDB)return cachedDB
 const db=new DatabaseSync('/tmp/suno.sqlite')
 db.exec(SCHEMA)
 cachedDB={
  prepare(sql){
   const stmt=db.prepare(sql)
   return {bind:(...values)=>({run:()=>stmt.run(...values),first:()=>stmt.get(...values)})}
  }
 }
 return cachedDB
}

export default async function handler(req,res){
 try{
  const host=req.headers['x-forwarded-host']?.split(',')[0]?.trim()||req.headers.host
  if(!host){res.statusCode=400;return res.end('Bad request')}
  const proto=req.headers['x-forwarded-proto']?.split(',')[0]?.trim()||'https'
  const parts=[]
  let size=0
  for await(const part of req){
   if((size+=part.length)>4000000){res.statusCode=413;return res.end('Payload too large')}
   parts.push(part)
  }
  const url=proto+'://'+host+(req.url||'/')
  const hasBody=!['GET','HEAD'].includes(req.method||'GET')&&parts.length>0
  const request=new Request(url,{method:req.method,headers:req.headers,body:hasBody?Buffer.concat(parts):undefined})
  const env={
   DB:getDB(),
   LOCAL_RUNNER:false,
   SUNO_OPEN_DEMO:process.env.SUNO_OPEN_DEMO,
   SARVAM_API_KEY:process.env.SARVAM_API_KEY,
   SUNO_ACCESS_CODE:process.env.SUNO_ACCESS_CODE
  }
  const response=await app.fetch(request,env)
  const headers=Object.fromEntries(response.headers)
  let bytes=Buffer.from(await response.arrayBuffer())
  if(!(req.url||'').startsWith('/api/')&&bytes.length>1024&&!headers['content-type']?.startsWith('image/')){
   headers.vary='Accept-Encoding'
   if(/\bgzip\b/.test(req.headers['accept-encoding']||'')){
    bytes=gzipSync(bytes,{level:4})
    headers['content-encoding']='gzip'
   }
  }
  res.writeHead(response.status,headers)
  res.end(bytes)
 }catch{
  res.statusCode=400
  res.end('Bad request')
 }
}
