// Splits settlement dialogue, jobs, finds, land-stop stories, echoes, and realm
// port prose out of the client startup bundle into content-hashed per-place JSON
// shards. Writers keep editing the source files; the server still reads them whole.
import {chartTables} from './chartTables.mjs'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const hashOf=text=>createHash('sha256').update(text).digest('base64url').slice(0,10)
const REGIONS=['farWest','west','middle','east','farEast']

export async function buildStreamData(rootDir=process.cwd()){
 const shards=new Map() // fileName -> json string
 const addShard=(prefix,id,obj)=>{
  const json=JSON.stringify(obj),h=hashOf(json)
  shards.set(`${prefix}.${id}.${h}.json`,json)
  return h
 }

 // 1. Settlements: five region files
 const settleSlim={}
 for(const region of REGIONS){
  const url=pathToFileURL(resolve(rootDir,'shared/settle',region+'.js')).href
  const mod=await import(url)
  const list=mod.default||[]
  settleSlim[region]=list.map(p=>{
   const lines={}
   for(const person of p.people||[])if(person.lines)lines[person.id]=person.lines
   const finds={}
   for(const f of p.finds||[])if(f.text)finds[f.id]=f.text
   const shard={text:p.text||'',lines,finds,jobs:p.jobs||[]}
   const h=addShard('s',p.id,shard)
   return {
    ...p,
    text:'',
    _h:h,
    people:(p.people||[]).map(({lines:_l,...rest})=>rest),
    finds:(p.finds||[]).map(({text:_t,...rest})=>({...rest,text:''})),
    jobs:(p.jobs||[]).map(j=>({id:j.id,giver:j.giver,title:j.title,kind:j.kind,_slim:1}))
   }
  })
 }

 // 2. Land places (keep compact tuple format; strip text/say/want into per-place shards)
 const landUrl=pathToFileURL(resolve(rootDir,'shared/landPlaces.js')).href
 const {landPlaces}=await import(landUrl)
 const landHashes={}
 const landRows=landPlaces.map(t=>{
  const p=t.people[0],a=t.action
  const h=addShard('l',t.id,{text:t.text||'',say:p?.say||'',want:p?.want||''})
  landHashes[t.id]=h
  const code=a.type==='bed'||a.type==='view'?a.type:a.type==='rumour'?'>'+a.target:a.type==='work'?Object.keys(a.need)[0]+'>'+Object.entries(a.give).map(([k,n])=>n>1?k+':'+n:k)[0]:Object.entries(a.give).map(([k,n])=>n>1?k+':'+n:k)[0]
  const row=[t.id,t.name,t.kind,t.model,t.year,t.lat,t.lon,t.x,t.z,t.y,t.yaw,t.road,t.along,t.distance,h,code,a.label]
  if(p)row.push(p.name,p.trade)
  return row
 })
 const landCode=`const rows=${JSON.stringify(landRows)}
function action(code,label){
 if(code==='bed'||code==='view')return {type:code,label}
 if(code.startsWith('>'))return {type:'rumour',label,target:code.slice(1)}
 const [a,b]=code.split('>'),[item,n]=(b||a).split(':')
 return {type:b?'work':'find',label,need:b?{[a]:1}:{},give:{[item]:Number(n||1)},once:!b}
}
export const landPlaces=rows.map(([id,name,kind,model,year,lat,lon,x,z,y,yaw,road,along,distance,_h,code,label,who,trade])=>({
 id,name,kind,model,invented:!!model,year,lat,lon,x,z,y,yaw,road,along,distance,text:'',_h,big:!!who,community:id==='carry',
 people:who?[{name:who,trade,say:'',want:''}]:[],action:action(code,label)
}))`

 // 3. Echoes
 const echoUrl=pathToFileURL(resolve(rootDir,'shared/echoes.js')).href
 const {echoes}=await import(echoUrl)
 const echoSlim=echoes.map(e=>{
  const h=addShard('e',e.id,{text:e.text||'',more:e.more||'',from:e.from||[]})
  const {text:_t,more:_m,from:_f,index:_i,x:_x,z:_z,y:_y,yaw:_yaw,sx:_sx,sz:_sz,sy:_sy,...rest}=e
  return {...rest,text:'',more:'',from:[],_h:h}
 })

 // 4. Realm prose per port
 const realmUrl=pathToFileURL(resolve(rootDir,'shared/realm.js')).href
 const realmMod=await import(realmUrl)
 const realmSrc=readFileSync(resolve(rootDir,'shared/realm.js'),'utf8')
 const realmHashes={}
 const slimTowns={},slimStories={},slimWitnesses={},slimFlotilla={},slimBridges={},slimTables={},slimResponses={}
 // Extract responses arrays directly via audienceLine with synthetic rule states
 const rules=['keel','march','light']
 for(const id of realmMod.ids){
  const t=realmMod.towns[id],s=realmMod.stories[id],w=realmMod.witnesses[id],f=realmMod.flotilla[id],b=realmMod.bridges[id],tb=realmMod.tables[id]
  const resp=rules.map(rule=>realmMod.audienceLine({realm:{rule},province:{encounters:{}}},id))
  const shard={
   town:{petition:t.petition,done:t.done,line:t.line},
   story:s?{opening:s.opening,reply:s.reply,options:s.options.map(o=>({label:o.label,answer:o.answer,home:o.home}))}:undefined,
   witness:w?{voice:w.voice,clue:w.clue,question:w.question,choices:w.choices,reading:w.reading}:undefined,
   flotilla:f?{voice:f.voice,legs:f.legs.map(l=>({label:l.label,detail:l.detail}))}:undefined,
   bridge:b?[b[1],b[2],b[3]]:undefined,
   table:tb?{scene:tb.scene,toasts:tb.toasts.map(x=>({label:x.label,line:x.line}))}:undefined,
   responses:resp
  }
  realmHashes[id]=addShard('r',id,shard)
  slimTowns[id]={...t,petition:'',done:'',line:''}
  if(s)slimStories[id]={name:s.name,to:s.to,role:s.role,token:s.token,opening:'',reply:'',options:s.options.map(o=>({label:'',side:o.side,answer:'',home:''}))}
  if(w)slimWitnesses[id]={name:w.name,place:w.place,relic:w.relic,voice:'',clue:'',question:'',choices:[],reading:''}
  if(f)slimFlotilla[id]={role:f.role,title:f.title,voice:'',legs:f.legs.map(l=>({to:l.to,label:'',cost:l.cost,credit:l.credit,detail:''}))}
  if(b)slimBridges[id]=[b[0],'','','']
  if(tb)slimTables[id]={guests:tb.guests,name:tb.name,scene:'',toasts:tb.toasts.map(x=>({label:'',line:'',gift:x.gift}))}
  slimResponses[id]=['','','']
 }

 return {
  shards,settleSlim,landRows,landCode,landHashes,echoSlim,
  realmSlim:{realmHashes,slimTowns,slimStories,slimWitnesses,slimFlotilla,slimBridges,slimTables,slimResponses,realmSrc}
 }
}

// Replace a top-level `export const <name>={` or `const <name>={` block balanced by braces.
function replaceObjectBlock(src,decl,json){
 const idx=src.indexOf(decl)
 if(idx<0)throw Error('streamPlugin: missing '+decl)
 const start=src.indexOf('{',idx)
 let depth=0,inStr='',esc=false,i=start
 for(;i<src.length;i++){
  const ch=src[i]
  if(inStr){
   if(esc){esc=false;continue}
   if(ch==='\\'){esc=true;continue}
   if(ch===inStr)inStr=''
   continue
  }
  if(ch==="'"||ch==='"'||ch==='`'){inStr=ch;continue}
  if(ch==='{')depth++
  else if(ch==='}'){if(--depth===0)break}
 }
 if(depth!==0)throw Error('streamPlugin: unbalanced '+decl)
 return src.slice(0,start)+json+src.slice(i+1)
}

function replaceArrayBlock(src,decl,json){
 const idx=src.indexOf(decl)
 if(idx<0)throw Error('streamPlugin: missing '+decl)
 const start=src.indexOf('[',idx)
 let depth=0,inStr='',esc=false,i=start
 for(;i<src.length;i++){
  const ch=src[i]
  if(inStr){
   if(esc){esc=false;continue}
   if(ch==='\\'){esc=true;continue}
   if(ch===inStr)inStr=''
   continue
  }
  if(ch==="'"||ch==='"'||ch==='`'){inStr=ch;continue}
  if(ch==='[')depth++
  else if(ch===']'){if(--depth===0)break}
 }
 if(depth!==0)throw Error('streamPlugin: unbalanced '+decl)
 return src.slice(0,start)+json+src.slice(i+1)
}

export function streamPlugin(){
 let rootDir=process.cwd(),data=null,ref
 const table='virtual:chart-tables'
 const fromTable=code=>({code:`import t from '${table}'\n`+code,map:null})
 return {
  name:'kingswake-stream',
  apply:'build',
  enforce:'pre',
  configResolved(cfg){rootDir=cfg.root},
  async buildStart(){
   data=await buildStreamData(rootDir)
   ref=this.emitFile({type:'asset',name:'chart.bin',source:chartTables(data)})
  },
  resolveId(id){if(id===table)return '\0'+table},
  load(id){
   if(id==='\0'+table)return `import {readTables} from '/src/chartTables.js'
export default await readTables(import.meta.ROLLUP_FILE_URL_${ref})`
  },
  transform(code,id){
   if(!data)return null
   const clean=id.split('?')[0].replaceAll('\\','/')
   const m=/\/shared\/settle\/(farWest|west|middle|east|farEast)\.js$/.exec(clean)
   if(m)return fromTable('export default t.settleSlim.'+m[1])
   if(clean.endsWith('/shared/roadLines.js'))return fromTable('export const rows=t.roads,posts=t.posts')
   if(clean.endsWith('/shared/steamWays.js'))return fromTable('export const ways=t.steam')
   if(clean.endsWith('/shared/seaSurvey.js'))return fromTable('export const survey=t.survey')
   if(clean.endsWith('/shared/mattawaData.js'))return fromTable('export const relief=t.relief,reaches=t.reaches')
   if(clean.endsWith('/shared/folkBook.js'))return fromTable('export default t.folk')
   if(clean.endsWith('/shared/landPlaces.js'))return fromTable(data.landCode.replace(/^const rows=.*$/m,'const rows=t.landRows'))
   if(clean.endsWith('/shared/echoes.js')){
    return {code:replaceArrayBlock(code,'export const echoes=[',JSON.stringify(data.echoSlim)),map:null}
   }
   if(clean.endsWith('/shared/realm.js')){
    const r=data.realmSlim
    let out=code
    out=replaceObjectBlock(out,'export const towns={',JSON.stringify(r.slimTowns))
    out=replaceObjectBlock(out,'export const stories={',JSON.stringify(r.slimStories))
    out=replaceObjectBlock(out,'export const witnesses={',JSON.stringify(r.slimWitnesses))
    out=replaceObjectBlock(out,'export const flotilla={',JSON.stringify(r.slimFlotilla))
    out=replaceObjectBlock(out,'export const bridges={',JSON.stringify(r.slimBridges))
    out=replaceObjectBlock(out,'export const tables={',JSON.stringify(r.slimTables))
    out=replaceObjectBlock(out,'const responses={',JSON.stringify(r.slimResponses))
    out=out.replace('/*__KW_REALM__*/null',JSON.stringify(r.realmHashes))
    return {code:out,map:null}
   }
   return null
  },
  generateBundle(){
   if(!data)return
   for(const [fileName,source] of data.shards){
    this.emitFile({type:'asset',fileName:'assets/stream/'+fileName,source})
   }
  }
 }
}
