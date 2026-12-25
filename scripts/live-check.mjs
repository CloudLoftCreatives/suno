import {database} from './database.mjs'
const DB=database(true)
// Deliberate opt-in only. This sends example text to Sarvam and uses account credits.
import app from '../dist/server/index.js'
import assert from 'node:assert/strict'
if(!process.env.SARVAM_API_KEY)throw Error('Set SARVAM_API_KEY in .env first.')
const origin='https://example.test'
for(const [source,text,language] of [['roman-te','Amma ela unnav','te'],['english','When will you be home?','hi'],['mixed','Amma, dinner chesava?','en']]){
 const body=new FormData()
 for(const [k,v] of Object.entries({source,text,language}))body.set(k,v)
 const r=await app.fetch(new Request(origin+'/api/speak',{method:'POST',headers:{origin},body}),{DB,LOCAL_RUNNER:true,SARVAM_API_KEY:process.env.SARVAM_API_KEY})
 const result=await r.json()
 assert.ok(r.ok,result.error)
 assert.ok(result.translated&&Buffer.from(result.audio,'base64').length>100)
 console.log(source,language,result.translated,'Audio returned')
}
