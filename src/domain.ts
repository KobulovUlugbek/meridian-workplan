export type Member = { id: string; name: string; role: string; initials: string; capacity: number; rate: number; color: string }
export type Project = { id: string; name: string; client: string; budget: number; status: 'Aktiv' | 'Geplant' | 'Abgeschlossen'; color: string; deadline: string }
export type Allocation = { id: string; memberId: string; projectId: string; week: string; hours: number }
export type Entry = { id: string; memberId: string; projectId: string; date: string; hours: number; description: string }
export type State = { version: number; members: Member[]; projects: Project[]; allocations: Allocation[]; entries: Entry[] }
export type Command =
 | { kind: 'allocate'; memberId: string; projectId: string; week: string; hours: number }
 | { kind: 'removeAllocation'; id: string }
 | { kind: 'log'; memberId: string; projectId: string; date: string; hours: number; description: string }
 | { kind: 'removeEntry'; id: string }
 | { kind: 'project'; name: string; client: string; budget: number; deadline: string }
 | { kind: 'status'; id: string; status: Project['status'] }

export const weekStart = (date: string) => {
 const d = new Date(date+'T12:00:00Z')
 if (!Number.isFinite(d.getTime())) throw new Error('Ungültiges Datum.')
 d.setUTCDate(d.getUTCDate() - ((d.getUTCDay()+6)%7))
 return d.toISOString().slice(0,10)
}
export const addDays = (date: string, days: number) => {
 const d = new Date(date+'T12:00:00Z')
 d.setUTCDate(d.getUTCDate()+days)
 return d.toISOString().slice(0,10)
}
export const isDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s+'T12:00:00Z')) && new Date(s+'T12:00:00Z').toISOString().slice(0,10) === s
export const money = (n: number) => new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n)
export const number = (n: number) => new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(n)
export const fmtDate = (s: string) => new Intl.DateTimeFormat('de-DE',{day:'2-digit',month:'short',timeZone:'UTC'}).format(new Date(s+'T12:00:00Z'))
export const weekLabel = (s: string) => fmtDate(s)+' – '+fmtDate(addDays(s,4))
export const memberLoad = (s: State, memberId: string, week: string) => s.allocations.filter(a=>a.memberId===memberId && a.week===week).reduce((sum,a)=>sum+a.hours,0)
export const weekTotals = (s: State, week: string) => {
 const capacity = s.members.reduce((sum,m)=>sum+m.capacity,0)
 const planned = s.allocations.filter(a=>a.week===week).reduce((sum,a)=>sum+a.hours,0)
 const actual = s.entries.filter(e=>weekStart(e.date)===week).reduce((sum,e)=>sum+e.hours,0)
 const overloaded = s.members.filter(m=>memberLoad(s,m.id,week)>m.capacity).length
 return {capacity,planned,actual,overloaded,utilization:capacity?Math.round(planned/capacity*100):0}
}
export const projectMetrics = (s: State, id: string) => {
 const project = s.projects.find(p=>p.id===id)
 if(!project) throw new Error('Projekt nicht gefunden.')
 const rate = (memberId: string) => s.members.find(m=>m.id===memberId)?.rate ?? 0
 const actualHours = s.entries.filter(e=>e.projectId===id).reduce((sum,e)=>sum+e.hours,0)
 const cost = s.entries.filter(e=>e.projectId===id).reduce((sum,e)=>sum+e.hours*rate(e.memberId),0)
 const plannedCost = s.allocations.filter(a=>a.projectId===id).reduce((sum,a)=>sum+a.hours*rate(a.memberId),0)
 return {actualHours,cost,plannedCost,remaining:project.budget-cost,consumed:Math.round(cost/project.budget*100),plannedPercent:Math.round(plannedCost/project.budget*100)}
}
const text = (value: unknown, max=120) => {if(typeof value!=='string'||!value.trim()||value.trim().length>max)throw new Error('Bitte gültigen Text eingeben.');return value.trim()}
const hours = (value: unknown, max=60) => {if(typeof value!=='number'||!Number.isFinite(value)||value<=0||value>max||Math.round(value*4)!==value*4)throw new Error('Stunden müssen in 0,25-h-Schritten angegeben werden.');return value}
export function applyCommand(state: State, command: Command, newId:()=>string=()=>crypto.randomUUID()): State {
 if (!command || typeof command!=='object') throw new Error('Ungültige Änderung.')
 const s=structuredClone(state)
 const member=(id: string)=>{const m=s.members.find(x=>x.id===id);if(!m)throw new Error('Person nicht gefunden.');return m}
 const project=(id: string)=>{const p=s.projects.find(x=>x.id===id);if(!p)throw new Error('Projekt nicht gefunden.');return p}
 switch(command.kind){
 case 'allocate':{
  member(command.memberId);const p=project(command.projectId)
  if(p.status==='Abgeschlossen')throw new Error('Abgeschlossene Projekte können nicht neu geplant werden.')
  if(!isDate(command.week)||weekStart(command.week)!==command.week)throw new Error('Bitte einen Wochenbeginn (Montag) angeben.')
  const h=hours(command.hours)
  const existing=s.allocations.find(a=>a.memberId===command.memberId&&a.projectId===command.projectId&&a.week===command.week)
  if(existing)existing.hours=h
  else s.allocations.push({id:newId(),memberId:command.memberId,projectId:command.projectId,week:command.week,hours:h})
  break
 }
 case 'removeAllocation': {
  if(!s.allocations.some(a=>a.id===command.id))throw new Error('Planung nicht gefunden.')
  s.allocations=s.allocations.filter(a=>a.id!==command.id);break
 }
 case 'log':{
  member(command.memberId);project(command.projectId)
  if(!isDate(command.date))throw new Error('Ungültiges Datum.')
  const h=hours(command.hours,24)
  const daily=s.entries.filter(e=>e.memberId===command.memberId&&e.date===command.date).reduce((sum,e)=>sum+e.hours,0)
  if(daily+h>24)throw new Error('Pro Person sind höchstens 24 Stunden pro Tag möglich.')
  s.entries.push({id:newId(),memberId:command.memberId,projectId:command.projectId,date:command.date,hours:h,description:text(command.description,400)});break
 }
 case 'removeEntry':{
  if(!s.entries.some(e=>e.id===command.id))throw new Error('Zeitbuchung nicht gefunden.')
  s.entries=s.entries.filter(e=>e.id!==command.id);break
 }
 case 'project':{
  const name=text(command.name),client=text(command.client)
  if(typeof command.budget!=='number'||!Number.isFinite(command.budget)||command.budget<100||command.budget>10000000)throw new Error('Budget muss zwischen 100 und 10.000.000 € liegen.')
  if(!isDate(command.deadline))throw new Error('Bitte gültigen Termin angeben.')
  if(s.projects.some(p=>p.name.toLowerCase()===name.toLowerCase()))throw new Error('Projektname ist bereits vorhanden.')
  const colors=['#d7e8ff','#b9e8dd','#f8dec8','#dfd8ff','#f4e3a8']
  s.projects.push({id:newId(),name,client,budget:Math.round(command.budget*100)/100,deadline:command.deadline,status:'Geplant',color:colors[s.projects.length%colors.length]});break
 }
 case 'status':{
  if(!['Aktiv','Geplant','Abgeschlossen'].includes(command.status))throw new Error('Ungültiger Status.')
  project(command.id).status=command.status;break
 }
 default: throw new Error('Unbekannte Änderung.')
 }
 s.version+=1;return s
}
const quote = (v: string|number) => '"'+String(v).replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"'
export function entriesCsv(s: State) {
 return [['Datum','Person','Projekt','Stunden','Beschreibung'],...s.entries.map(e=>[e.date,s.members.find(m=>m.id===e.memberId)?.name??'',s.projects.find(p=>p.id===e.projectId)?.name??'',e.hours,e.description])].map(r=>r.map(quote).join(';')).join('\r\n')
}
