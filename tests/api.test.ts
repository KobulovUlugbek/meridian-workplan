import {test} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {startServer} from '../server/index.ts'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import type {AddressInfo} from 'node:net'
test('SQLite persistence, version conflicts, bad input and origin rejection',async()=>{
 const folder=mkdtempSync(join(tmpdir(),'meridian-')),file=join(folder,'test.sqlite')
 let server=startServer({file,port:0});await once(server,'listening')
 let base='http://127.0.0.1:'+(server.address() as AddressInfo).port
 try{
  const result=await fetch(base+'/state');assert.equal(result.status,200);const s=await result.json();assert.equal(s.version,1)
  const send=(version:number,command:unknown)=>fetch(base+'/commands',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({version,command})})
  const command={kind:'allocate',memberId:'m2',projectId:'p1',week:'2027-01-04',hours:20}
  let response=await send(s.version,command);assert.equal(response.status,200);assert.equal((await response.json()).version,2)
  response=await send(1,command);assert.equal(response.status,409)
  response=await send(2,{...command,hours:-2});assert.equal(response.status,400)
  assert.equal((await fetch(base+'/state',{headers:{origin:'https://example.com'}})).status,403)
  assert.equal((await fetch(base+'/secret')).status,404)
  await new Promise<void>((resolve,reject)=>server.close(err=>err?reject(err):resolve()))
  server=startServer({file,port:0});await once(server,'listening')
  base='http://127.0.0.1:'+(server.address() as AddressInfo).port
  const persisted=await (await fetch(base+'/state')).json();assert.equal(persisted.version,2);assert.equal(persisted.allocations.find((a:{memberId:string;projectId:string;week:string})=>a.memberId==='m2'&&a.projectId==='p1'&&a.week==='2027-01-04').hours,20)
 }finally{await new Promise<void>(resolve=>server.close(()=>resolve()));rmSync(folder,{recursive:true,force:true})}
})
