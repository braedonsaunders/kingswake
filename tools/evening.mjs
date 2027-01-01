import {existsSync,readFileSync,statSync} from 'node:fs'
import {join} from 'node:path'

const [folder,choice]=process.argv.slice(2)
if(!folder||process.argv.length>4){
 console.error('Usage: node tools/evening.mjs <data folder> [game]')
 process.exit(1)
}
const clean=s=>String(s).replace(/[\p{Cc}\p{Cf}\u2028\u2029]/gu,' ')
const print=s=>console.log(clean(s))
const stamp=t=>new Date(t).toISOString().slice(0,19).replace('T',' ')+' UTC'
const duration=ms=>{
 const seconds=Math.round(ms/1000),minutes=Math.floor(seconds/60)
 return (minutes>=60?Math.floor(minutes/60)+'h ':'')+(minutes?minutes%60+'m ':'')+seconds%60+'s'
}
function detail(r){
 if(r.kind==='death')return 'Died · '+r.cause
 if(r.kind==='reply')return r.action+' → '+r.text
 if(r.kind==='repeat')return 'Three presses · '+r.text
 if(r.kind==='frame'){
  const times=r.stall?'Stood still for '+r.stall+' ms':
   'Frames in ms · median '+r.median+' · p95 '+r.p95+' · p99 '+r.p99+(r.longest?' · longest '+r.longest+' · '+r.over+' over 120 ms':'')
  return [times,r.quality,r.view].filter(Boolean).join(' · ')
 }
}
function where(r){
 return r.place+' ('+[r.x,r.y,r.z].join(', ')+') · '+r.when+' · '+(r.step||'No tracked step')
}
function read(){
 if(!statSync(folder).isDirectory())throw Error()
 const index=join(folder,'games','index.json')
 const games=[{id:'main',name:'Lake Nipissing'}]
 if(existsSync(index))for(const {id,name,deleted} of JSON.parse(readFileSync(index,'utf8')).games){
  if(/^[a-f0-9-]{36}$/.test(id))games.push({id,name,deleted})
 }
 const list=choice?games.filter(g=>g.id===choice||g.name.toLowerCase()===choice.toLowerCase()):games
 if(!list.length)throw Error()
 for(const g of list){
  g.title=g.name+' ('+g.id+')'+(g.deleted?' · deleted':'')
  const file=join(g.id==='main'?folder:join(folder,'games',g.id),'evening.jsonl')
  g.rows=[]
  if(!existsSync(file))continue
  if(statSync(file).size>200000)throw Error()
  for(const line of readFileSync(file,'utf8').split('\n'))if(line)g.rows.push(JSON.parse(line))
 }
 const notes=list.flatMap(g=>g.rows.filter(r=>r.kind==='note').map(r=>({...r,title:g.title})))
 print('Player notes')
 if(!notes.length)print('  None')
 for(const r of notes.sort((a,b)=>b.at-a.at)){
  print('  '+stamp(r.at)+' · '+r.title+' · '+r.who+' — '+r.text)
  print('    '+where(r)+' · '+r.view+(r.eye?.length?' · eye and angles '+r.eye.join(', '):'')+' · game time '+r.time)
 }
 for(const g of list){
  if(!choice&&!g.rows.length)continue
  print('');print(g.title)
  if(!g.rows.length)print('  No visits recorded yet.')
  const visits=g.rows.filter(r=>r.kind==='visit').sort((a,b)=>b.at-a.at)
  const longest=visits.reduce((best,r)=>r.ms>(best?.ms||0)?r:best,null)
  if(longest)print('  Longest tracked step · '+duration(longest.ms)+' · '+longest.who+' · '+longest.longest)
  for(const r of visits){
   print('  '+stamp(r.at)+' · '+r.who+' · '+duration(r.end-r.at)+(r.open?' · open at last check':r.interrupted?' · interrupted':''))
   if(r.longest&&r!==longest)print('    Longest · '+duration(r.ms)+' · '+r.longest)
  }
  for(const r of g.rows){
   const line=detail(r)
   if(line)print('  '+stamp(r.at)+' · '+r.who+' · '+line+' · '+where(r))
  }
 }
}
try{read()}catch{
 console.error('Could not read the report. Check the data folder and game name or id.')
 process.exitCode=1
}
