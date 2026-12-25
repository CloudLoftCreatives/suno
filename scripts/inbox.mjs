import {database} from './database.mjs'
const db=database()
console.log(JSON.stringify(db.feedback(),null,2))
db.close()
