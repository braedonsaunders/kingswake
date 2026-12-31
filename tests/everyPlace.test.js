// The census of every place on the lake. One row for each, out of the same
// registries the game reads, so a new place is counted without anybody doing
// anything. Each kind of fault is one test, and each has to end at none.
// To add a fault: write a test that walks `rows` and collects the bad ones.
// `known` is how many are still wrong. It only ever goes down.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {peopleNear,frighten} from '../server/citizens.js'
import {reactionAt} from '../shared/citizens.js'
import {lawAt} from '../shared/lawPlaces.js'
import {castPeople} from '../shared/population.js'
import {sites} from '../shared/sites.js'
import {sitePeople} from '../shared/sitePeople.js'
import {ports} from '../shared/harbors.js'
import {camps} from '../shared/marches.js'
import {placeSize,sizes,roomAt} from '../shared/residents.js'
import {existsSync,readFileSync} from 'node:fs'
import {weatherAt} from '../shared/skies.js'
import {introduction,reply} from '../shared/peopleTalk.js'
import {defaultVoice,isFemale,isFrenchFile,isFrenchPerson,isQcVoice,looksFrench,rankSpares} from '../shared/voiceBase.js'
import {lineKey} from '../src/soundbank.js'
import {cities,seatCities} from '../shared/cities/blocks.js'
import {district} from '../shared/streets.js'
import {vessel} from '../shared/navy.js'
import {shipLife,watchKinds} from '../shared/shipLife.js'
import {crewCast} from '../shared/crewCalls.js'

export const world=new World(undefined,()=>{})
// id, the kind of size it is, where its middle is and how far its ground goes.
export const rows=[
 ...sites.map(s=>({id:s.id,size:placeSize(s),x:s.x,z:s.z,r:s.r+12,site:s})),
 ...ports.map(p=>({id:p.id,size:'town',x:p.x,z:p.z,r:220,port:p})),
 ...camps.map(c=>({id:c.id,size:'gang',x:c.x,z:c.z,r:60,camp:c}))
]
// Puts the lake's clock at an hour of a dry day at this place.
export function at(row,hour){
 // Dry for an hour before, so nobody is still indoors out of the rain.
 const wet=t=>{const s=weatherAt(t,row.x,row.z);return s.rain>.3||s.storm>.4}
 let day=1
 while(day<40&&[0,30,60,90,120].some(d=>wet(hour*100-620+2400*day-d)))day++
 world.w.time=hour*100-620+2400*day
}
// Those of this place who can be met now.
export function about(row){
 if(row.port)return peopleNear(world,row,row.r).filter(t=>!t.boat&&!t.ship)
 // They are theirs by their key. A wharf can reach past the yard, and
 // whatever drifts is looked for wherever it has got to.
 const reach=row.site?.settle?.floating||row.site?.crawler?4000:row.r+40
 return castPeople(world,row,reach).filter(t=>t.key.startsWith(row.id+'.'))
}
function ends(faults,known,what){
 assert.ok(faults.length<=known,what+': '+faults.length+' places\n '+faults.slice(0,30).join('\n '))
 assert.ok(faults.length>=known,what+': only '+faults.length+' left, lower known to match')
}
const lived=rows.filter(r=>sizes[r.size][0])
// Everybody the place has, asleep or not, is somebody seen at some hour.
const roster=new Map(lived.map(row=>[row,new Set()]))
const seen=new Map(lived.map(row=>[row,new Map()]))
for(const hour of [9,13,18,22,3])for(const row of lived){
 at(row,hour)
 const list=about(row)
 seen.get(row).set(hour,list.length)
 for(const t of list)roster.get(row).add(t.key)
}
const line=row=>row.id+' ('+row.size+') '+[...seen.get(row)].map(([h,n])=>h+'h:'+n).join(' ')

test('every place has the people its size asks for',()=>{
 ends(lived.filter(r=>roster.get(r).size<sizes[r.size][0]).map(r=>line(r)+' roster '+roster.get(r).size),0,'too few people')
})
test('people are about by day',()=>{
 ends(lived.filter(r=>[9,13,18].some(h=>seen.get(r).get(h)<Math.ceil(sizes[r.size][0]*.6))).map(line),0,'empty by day')
})
test('somebody is up at night where many live',()=>{
 ends(lived.filter(r=>sizes[r.size][0]>=5&&(seen.get(r).get(22)<2||seen.get(r).get(3)<1)).map(line),0,'nobody up')
})
test('everybody who lives somewhere comes from the one population',()=>{
 const own=[]
 for(const row of rows){
  if(!row.site||row.site.settle||row.site.city)continue
  at(row,13)
  const known=new Set(castPeople(world,row,row.r+4000).map(t=>t.key))
  const out=sitePeople(row.id,()=>0,{time:world.w.time}).filter(t=>!t.ghost&&(!t.when||t.when(null,0))&&!known.has(row.id+'.'+t.id))
  if(out.length)own.push(row.id+' draws '+out.length+' of its own')
 }
 ends(own,0,'outside shared/population.js')
})
test('there is a dog wherever people live',()=>{
 // The six places built by hand draw no animals of their own yet.
 const out=lived.filter(r=>r.site&&['village','hamlet','camp','homestead'].includes(r.size)&&!r.site.settle?.floating&&!r.site.beasts?.some(b=>b.kind==='dog'))
 ends(out.map(r=>r.id),6,'without a dog')
})
test('no dog has a wall in its patch',()=>{
 const out=rows.filter(r=>r.site&&!r.site.settle?.floating&&(r.site.beasts||[]).some(b=>b.kind==='dog'&&b.r>0&&roomAt(r.site.solids||[],b.x,b.z)<b.r))
 ends(out.map(r=>r.id),0,'where a dog walks through things')
})

// The law, everywhere.
const governed=rows.filter(r=>(r.size==='village'||r.size==='city'||r.size==='town')&&!r.site?.crawler&&!r.site?.drift&&!r.site?.settle?.floating)
const ground=r=>lawAt(world.atlas,r.port?.landX??r.x,r.port?.landZ??r.z,40)
test('every village, city and town has a watch',()=>{
 ends(governed.filter(r=>!ground(r)).map(r=>r.id),0,'no watch')
})
test('every watch has ground to stand on and boards to sit in',()=>{
 ends(governed.filter(r=>{
  const d=ground(r)
  if(!d?.precinct)return false
  const beats=d.beats()
  return beats.length<2||!d.boards||beats.some(([[u,v]])=>d.blocked(d.port.x+u,d.port.z+v))
 }).map(r=>r.id),0,'no posts or boards')
})
test('a shot beside anybody anywhere sends them for cover',()=>{
 const faults=[]
 for(const row of lived){
  at(row,13)
  const list=about(row).filter(t=>t.key)
  for(const t of list){
   frighten(world,{x:t.x+4,y:t.y,z:t.z,yaw:0},[t],null,null,true)
   if(!reactionAt(world.w,t.key)){faults.push(row.id+' '+t.key);break}
  }
  world.w.province.casualties={}
 }
 ends(faults,0,'carried on as before')
})

// Census of every voice across every place, shop, counter and ship on the lake.
// Walks the same registries the game reads, so any new place is audited automatically.
test('every person, shop, counter and ship hand across every place has a right-accent, right-sex audible voice',()=>{
 const idx=JSON.parse(readFileSync(new URL('../public/sound/voice/index.json',import.meta.url),'utf8'))
 const bySpeaker=new Map()
 const hasDisk=f=>existsSync(new URL('../public/sound/voice/'+f+'.mp3',import.meta.url))
 for(const clips of Object.values(idx.lines||{}))for(const c of clips){
  if(!c[2]||c[2]==='narrator'||!hasDisk(c[0]))continue
  let m=bySpeaker.get(c[2]);if(!m){m=new Map();bySpeaker.set(c[2],m)}
  if(!m.has(c[0]))m.set(c[0],[c[0],c[1],c[2]])
 }
 const sparesOf=who=>{const m=bySpeaker.get(who);return m?rankSpares(m.values()):[]}
 const maleVoice=new Set(['folk-1','folk-2','folk-3','qc-pierre','qc-don','Old teller'])
 const femaleVoice=new Set(['folk-4','folk-5','folk-6','qc-maude','qc-kasandra','Old teller’s wife'])
 const resolves=(text,{voice='',by='',place='',sex='',kind=''})=>{
  const fr=isFrenchPerson({voice,name:by||voice,place,text})
  const exact=(idx.lines[lineKey(text,voice)]||idx.lines[lineKey(text)]||[]).filter(c=>c[2]!=='narrator'&&hasDisk(c[0])&&(!voice||isQcVoice(c[2])===(isQcVoice(voice)||fr)))
  if(exact.length)return {who:exact[0][2],file:exact[0][0],fr}
  const auto=defaultVoice({voice,name:by||voice,place,sex,kind,text})
  for(const who of [...new Set([voice,auto].filter(Boolean))]){
   const avail=sparesOf(who)
   if(!avail.length)continue
   const pool=isQcVoice(who)?(fr?avail.filter(c=>isFrenchFile(c[0])):avail.filter(c=>!isFrenchFile(c[0]))):avail.filter(c=>!isFrenchFile(c[0]))
   const chosen=(pool.length?pool:isQcVoice(who)?avail:[])[0]
   if(chosen)return {who:chosen[2],file:chosen[0],fr}
  }
  return null
 }
 const faults=[]
 // 1. Every live person at every place (day and night)
 for(const hour of [13,22])for(const row of rows){
  at(row,hour)
  for(const t of about(row)){
   const p={id:t.key,place:t.talk?.place||row.id,kind:t.talk?.kind||t.as,name:t.name||t.talk?.name,
    role:t.talk?.activity||t.role,seed:t.talk?.seed??t.seed??0,voice:typeof t.voice==='string'?t.voice:t.talk?.voice,doing:t.clip,prop:t.prop}
   const intro=introduction(p)
   const c={...intro,times:0,time:world.w.time,hour:hour*100,luck:.5,deeds:[],sky:'',part:hour>=21?'night':'day'}
   const line=reply(p,c,new Set())
   const got=line?.text&&resolves(line.text,{voice:intro.voice,by:intro.name,place:p.place,kind:p.kind})
   const fem=isFemale({kind:p.kind,name:p.name})
   const badSex=fem===true&&maleVoice.has(got?.who)||fem===false&&femaleVoice.has(got?.who)
   const needFr=isFrenchPerson({place:p.place,name:p.name})
   const badAccent=!got||(needFr&&!isQcVoice(got.who)&&got.who!==p.name)||(!needFr&&!isQcVoice(intro.voice)&&(isQcVoice(got.who)||looksFrench(line.text)))
   if(!got||badSex||badAccent)faults.push(row.id+' '+t.key+' '+hour+'h voice='+intro.voice+' got='+got?.who+' sex='+badSex+' acc='+badAccent)
  }
 }
 // 2. Every dialog mark across all 861 sites (counters, settlements, camps, landmarks)
 for(const site of sites)for(const m of site.marks||[]){
  if(!m.talk)continue
  for(const [nk,node] of Object.entries(m.talk.nodes||{})){
   const text=node.line||node.text
   if(!text)continue
   const voice=node.voice||m.talk.voice||''
   const got=resolves(text,{voice,by:m.talk.name,place:site.id})
   const needFr=isFrenchPerson({place:site.id,name:m.talk.name,text,voice})
   const badAccent=!got||(needFr&&!isQcVoice(got.who)&&got.who!==voice)||(!needFr&&!isQcVoice(voice)&&isQcVoice(got.who))
   if(!got||badAccent)faults.push('site '+site.id+'.'+m.id+'.'+nk+' voice='+voice+' got='+got?.who)
  }
 }
 // 3. Every shopkeeper across all cities and all 18 old towns
 seatCities(()=>2.5)
 const allShops=[...cities.flatMap(s=>s.stores?.shops||[]),...ports.flatMap(p=>district(world.atlas,p).shops||[])]
 for(const l of allShops)for(const c of l.shop.counters){
  const place=l.shop.id.split('.')[0],k=c.keeper
  const got=resolves(k.lines[0],{voice:k.name,by:k.name,sex:k.sex,place})
  const fem=k.sex==='w',needFr=place==='deux'||place==='vieux'
  const badSex=fem&&maleVoice.has(got?.who)||!fem&&femaleVoice.has(got?.who)
  const badAccent=!got||(needFr&&!isQcVoice(got.who)&&got.who!==k.name)||(!needFr&&isQcVoice(got.who))
  if(!got||badSex||badAccent)faults.push('shop '+l.shop.id+'/'+k.name+' got='+got?.who+' sex='+badSex+' acc='+badAccent)
 }
 // 4. Every ship deck hand across all 3 hulls
 for(const [n,hull] of ['swift','frigate','dreadnought'].entries()){
  const s=vessel(n+1,ports[0],hull)
  for(let i=0;i<5;i++){
   const voice=crewCast[i%crewCast.length],job=shipLife(s,660,i).job
   const p={id:'ship/'+s.id+'/'+i,deck:s.id,ship:s.id,seed:i,kind:watchKinds[i],doing:job,role:'crew',voice}
   const intro=introduction(p)
   const line=reply(p,{...intro,times:0,time:660,hour:660,luck:.5,ship:s,deeds:[],sky:'',part:'day'},new Set())
   const got=line?.text&&resolves(line.text,{voice:intro.voice,by:intro.name})
   if(!got||looksFrench(line.text)||isFrenchFile(got.file))faults.push('ship '+hull+'/'+i+' got='+got?.who+' '+got?.file)
  }
 }
 ends(faults,0,'silent or mis-voiced people')
})
test('there is a dog wherever people live',()=>{
 // The six places built by hand draw no animals of their own yet.
 const out=lived.filter(r=>r.site&&['village','hamlet','camp','homestead'].includes(r.size)&&!r.site.settle?.floating&&!r.site.beasts?.some(b=>b.kind==='dog'))
 ends(out.map(r=>r.id),6,'without a dog')
})
test('no dog has a wall in its patch',()=>{
 const out=rows.filter(r=>r.site&&!r.site.settle?.floating&&(r.site.beasts||[]).some(b=>b.kind==='dog'&&b.r>0&&roomAt(r.site.solids||[],b.x,b.z)<b.r))
 ends(out.map(r=>r.id),0,'where a dog walks through things')
})
test('everything that can be done has a place to do it',()=>{
 const out=sites.flatMap(s=>s.marks.filter(m=>!m.line&&!(Number.isFinite(m.x)&&Number.isFinite(m.z))).map(m=>s.id+' '+m.id))
 ends(out,0,'nowhere to be found')
})
