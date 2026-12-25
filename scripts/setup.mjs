import {copyFileSync,constants,chmodSync} from 'node:fs'
try{
 copyFileSync('.env.example','.env',constants.COPYFILE_EXCL)
 chmodSync('.env',0o600)
 console.log('Created local .env. Add SARVAM_API_KEY and restart to enable speech.')
}catch(e){if(e.code!=='EEXIST')throw e}
