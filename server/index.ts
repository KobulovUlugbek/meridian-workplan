import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { applyCommand, type State, type Command } from '../src/domain.ts'
import { seed } from '../src/seed.ts'

export function startServer({file='meridian.sqlite',port=8787,origin='http://127.0.0.1:5173'}={}){
 const db=new DatabaseSync(file)
 db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS workplan (id INTEGER PRIMARY KEY CHECK(id=1), version INTEGER NOT NULL, data TEXT NOT NULL);')
 db.prepare('INSERT OR IGNORE INTO workplan (id,version,data) VALUES (1,?,?)').run(1,JSON.stringify(seed()))
 const get=():State=>JSON.parse(String(db.prepare('SELECT data FROM workplan WHERE id=1').get()!.data))
 const server=createServer(async(req,res)=>{
  res.setHeader('Content-Type','application/json; charset=utf-8')
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  const respond=(code:number,data:unknown)=>{res.statusCode=code;res.end(JSON.stringify(data))}
  if(req.headers.origin&&req.headers.origin!==origin){respond(403,{error:'Origin nicht erlaubt.'});return}
  res.setHeader('Access-Control-Allow-Origin',origin)
  res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers','Content-Type')
  if(req.method==='OPTIONS'){res.statusCode=204;res.end();return}
  if(req.method==='GET'&&req.url==='/state'){respond(200,get());return}
  if(req.method==='POST'&&req.url==='/commands'){
   if(!req.headers['content-type']?.startsWith('application/json')){respond(415,{error:'JSON erforderlich.'});return}
   try{
    let raw=''
    for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>16000){respond(413,{error:'Anfrage zu groß.'});return}}
    const body=JSON.parse(raw) as {version:number;command:Command}
    const s=get()
    if(s.version!==body.version){respond(409,{error:'Daten wurden geändert. Bitte neu laden.'});return}
    const next=applyCommand(s,body.command)
    const result=db.prepare('UPDATE workplan SET version=?,data=? WHERE id=1 AND version=?').run(next.version,JSON.stringify(next),s.version)
    if(result.changes!==1){respond(409,{error:'Versionskonflikt. Bitte neu laden.'});return}
    respond(200,next)
   }catch(error){respond(400,{error:error instanceof Error?error.message:'Ungültige Anfrage.'})}
   return
  }
  respond(404,{error:'Route nicht gefunden.'})
 })
 server.on('close',()=>db.close())
 server.listen(port,'127.0.0.1')
 return server
}
if(import.meta.main)startServer({file:process.env.DB_FILE||'meridian.sqlite',port:Number(process.env.PORT||8787),origin:process.env.FRONTEND_ORIGIN||'http://127.0.0.1:5173'})
