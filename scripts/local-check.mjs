import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import http from 'node:http'
// Exercise the local adapters in process, without opening network ports.
const routes={}
const create=http.createServer
http.createServer=handler=>({listen:port=>routes[port]=handler})
process.env.SUNO_TEST='yes'
process.env.PORT='4173'
delete process.env.SARVAM_API_KEY
await import('./server.mjs')
http.createServer=create
for(const [port,url,expected] of [[4173,'/','Your words'],[4173,'/playground','id="make"'],[4174,'/','http://localhost:4173/widget.js'],[4173,'/api/status','"live":false']]){
 let result='',compressed=false
 await routes[port]({headers:{host:'localhost:'+port,'accept-encoding':'gzip'},url,method:'GET',async *[Symbol.asyncIterator](){}},{setHeader(){},writeHead(status,h){assert.equal(status,200);compressed=h['content-encoding']==='gzip'},end(data){result=String(compressed?gunzipSync(data):data)}})
 assert(result.includes(expected))
 if(port===4173&&!url.startsWith('/api'))assert(compressed)
}
console.log('Local studio, compressed content and independent school adapter passed.')
