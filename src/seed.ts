import type { State } from './domain.ts'
export const INITIAL_WEEK='2027-01-04'
export function seed(): State{
 return {
 version:1,
 members:[
 {id:'m1',name:'Lea Hoffmann',role:'Product Design',initials:'LH',capacity:32,rate:95,color:'#e6d9fc'},
 {id:'m2',name:'Jonas Weber',role:'Frontend',initials:'JW',capacity:40,rate:90,color:'#cce1fc'},
 {id:'m3',name:'Mina Keller',role:'Fullstack',initials:'MK',capacity:40,rate:100,color:'#ccebe0'},
 {id:'m4',name:'David Roth',role:'Engineering',initials:'DR',capacity:32,rate:105,color:'#f4dbc5'},
 {id:'m5',name:'Sara Neumann',role:'QA & Accessibility',initials:'SN',capacity:24,rate:80,color:'#ffe7a9'},
 {id:'m6',name:'Nico Baumann',role:'Web Development',initials:'NB',capacity:32,rate:85,color:'#dbe3eb'}
 ],
 projects:[
 {id:'p1',name:'Aurora Portal',client:'Aurora Partners',budget:18000,status:'Aktiv',color:'#b8d5fa',deadline:'2027-02-12'},
 {id:'p2',name:'Atlas Commerce',client:'Atlas Retail',budget:14500,status:'Aktiv',color:'#b4e6d9',deadline:'2027-02-26'},
 {id:'p3',name:'Fieldwork CMS',client:'Fieldwork Studio',budget:9200,status:'Aktiv',color:'#f4ceb2',deadline:'2027-01-29'},
 {id:'p4',name:'Lumen Analytics',client:'Lumen Labs',budget:12000,status:'Geplant',color:'#d9ccf9',deadline:'2027-03-05'}
 ],
 allocations:[
 ['m1','p1',20],['m1','p2',12],['m2','p1',28],['m2','p3',18],['m3','p2',26],['m3','p1',12],
 ['m4','p1',16],['m4','p4',12],['m5','p3',14],['m5','p2',8],['m6','p3',20],['m6','p4',4]
 ].flatMap(([memberId,projectId,hours],i)=>[{id:'a'+i,memberId:String(memberId),projectId:String(projectId),week:INITIAL_WEEK,hours:Number(hours)},{id:'b'+i,memberId:String(memberId),projectId:String(projectId),week:'2027-01-11',hours:Math.max(4,Number(hours)-4)}]),
 entries:[
 {id:'e1',memberId:'m2',projectId:'p1',date:'2027-01-04',hours:6,description:'Dashboard-Komponenten und Routing'},
 {id:'e2',memberId:'m1',projectId:'p1',date:'2027-01-04',hours:5,description:'Design-Review und Prototyp'},
 {id:'e3',memberId:'m3',projectId:'p2',date:'2027-01-05',hours:7,description:'Produkt-API und Datenmodell'},
 {id:'e4',memberId:'m6',projectId:'p3',date:'2027-01-05',hours:6,description:'Template-Integration'},
 {id:'e5',memberId:'m5',projectId:'p3',date:'2027-01-05',hours:4,description:'Tastatur- und Kontrastprüfung'},
 {id:'e6',memberId:'m4',projectId:'p1',date:'2027-01-06',hours:6,description:'API-Berechtigungen und Tests'},
 {id:'e7',memberId:'m2',projectId:'p1',date:'2026-12-21',hours:8,description:'Projektgrundlagen'},
 {id:'e8',memberId:'m3',projectId:'p2',date:'2026-12-22',hours:8,description:'Technische Konzeption'},
 {id:'e9',memberId:'m6',projectId:'p3',date:'2026-12-23',hours:8,description:'CMS-Inventar'}
 ]
 }
}
