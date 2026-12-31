import {applyCommand,type State,type Command} from './domain'
import {seed} from './seed'
const KEY='meridian-workplan-v1'
const api=import.meta.env.VITE_API_URL
export const apiMode=Boolean(api)
function readLocal():State{
 try{const value=JSON.parse(localStorage.getItem(KEY)??'null');if(value&&Number.isInteger(value.version)&&Array.isArray(value.members)&&Array.isArray(value.projects)&&Array.isArray(value.allocations)&&Array.isArray(value.entries))return value}catch{}
 return seed()
}
async function request(path:string,options:RequestInit={}):Promise<State>{
 const response=await fetch(api+path,{...options,headers:{'Content-Type':'application/json',...options.headers}})
 const data=await response.json()
 if(!response.ok)throw new Error(data.error||'Server nicht erreichbar.')
 return data
}
export async function load():Promise<State>{return api?request('/state'):readLocal()}
export async function change(s:State,command:Command):Promise<State>{
 if(api)return request('/commands',{method:'POST',body:JSON.stringify({version:s.version,command})})
 const current=readLocal()
 if(current.version!==s.version)throw new Error('Daten wurden geändert. Bitte neu laden.')
 const updated=applyCommand(current,command)
 localStorage.setItem(KEY,JSON.stringify(updated));return updated
}
export function reset(){if(!api)localStorage.removeItem(KEY)}
