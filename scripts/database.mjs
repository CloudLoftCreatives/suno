import {DatabaseSync} from 'node:sqlite'
import {readFileSync,mkdirSync} from 'node:fs'
const SCHEMA_URL=new URL('../drizzle/0000_suno.sql',import.meta.url)
export function database(target=false){
 const path=target===true?':memory:':typeof target==='string'?target:'.suno/private.sqlite'
 if(path==='.suno/private.sqlite')mkdirSync('.suno',{recursive:true,mode:0o700})
 const db=new DatabaseSync(path)
 db.exec(readFileSync(SCHEMA_URL,'utf8'))
 return {prepare(sql){
  const stmt=db.prepare(sql)
  return {bind:(...values)=>({run:()=>stmt.run(...values),first:()=>stmt.get(...values)})}
 },feedback:()=>db.prepare('SELECT * FROM feedback ORDER BY created DESC').all(),close:()=>db.close()}
}
