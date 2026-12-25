import {mkdirSync,copyFileSync,writeFileSync,existsSync} from 'node:fs'
mkdirSync('dist/server',{recursive:true})
mkdirSync('dist/.openai',{recursive:true})
copyFileSync('server/app.js','dist/server/index.js')
if(existsSync('.openai/hosting.json'))copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
else writeFileSync('dist/.openai/hosting.json','{}')
await import('./bundle.mjs')
