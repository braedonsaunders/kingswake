import test from 'node:test'
import assert from 'node:assert/strict'
import {wildNotices,wildNoticeById,billsFor} from '../shared/wildNotices.js'
import wildWest from '../shared/settle/wild-west.js'
import wildNorth from '../shared/settle/wild-north.js'
import wildSouth from '../shared/settle/wild-south.js'
import {sites,siteById,visited} from '../shared/sites.js'
import {oddThings} from '../shared/wonders.js'
import {places} from '../shared/places.js'
import {roadLines} from '../shared/roads.js'
import {loadAtlas} from '../server/atlas.js'
import {innAction} from '../server/keepers.js'
import {oddPage,found} from '../src/wonders/book.js'
import {gazette} from '../shared/gazette.js'
import {readFileSync} from 'node:fs'

const {hypot,atan2,PI,abs}=Math
const DIRS={
 north:0,'north-east':45,east:90,'south-east':135,
 south:180,'south-west':225,west:270,'north-west':315
}
// Bearing in degrees where 0 = north (-z), 90 = east (+x), 180 = south (+z), 270 = west (-x).
const bearing=(ax,az,bx,bz)=>((atan2(bx-ax,-(bz-az))*180/PI)+360)%360
const angDiff=(a,b)=>{const d=abs(a-b)%360;return d>180?360-d:d}
const sentences=text=>text.replace(/\b(?:Fr|Mr|Mrs|Ms|Dr|St|Mt|[A-Z])\./g,'X').split(/[.!?]+/).map(s=>s.trim()).filter(Boolean).length

function distToHighway(x,z,num){
 let best=Infinity
 for(const r of roadLines){
  if(r.number!==num)continue
  const l=r[3]
  for(let i=0;i<l.length;i+=2){
   const d=hypot(l[i]-x,l[i+1]-z)
   if(d<best)best=d
  }
 }
 return best
}

test('all 62 wild places have exactly one written notice and valid ids',()=>{
 const allWild=[...wildWest,...wildNorth,...wildSouth]
 assert.equal(allWild.length,62)
 assert.equal(wildNotices.length,62)
 const wildIds=new Set(allWild.map(s=>s.id))
 const seen=new Set()
 for(const n of wildNotices){
  assert.ok(!seen.has(n.id),`duplicate notice id ${n.id}`)
  seen.add(n.id)
  assert.ok(wildIds.has(n.id),`unknown wild place id ${n.id}`)
  assert.ok(siteById.has(n.id),`missing from siteById: ${n.id}`)
  assert.ok(oddThings.has(n.id),`missing from oddThings: ${n.id}`)
  assert.equal(wildNoticeById.get(n.id),n)
 }
 for(const id of wildIds)assert.ok(seen.has(id),`missing notice for ${id}`)
})

test('every town has pinned notices and every notice is posted in a nearby town',()=>{
 const atlas=loadAtlas()
 const portById=new Map(atlas.ports.map(p=>[p.id,p]))
 assert.equal(atlas.ports.length,18)
 for(const port of atlas.ports){
  const list=billsFor(port.id)
  assert.ok(list.length>=2,`town ${port.id} (${port.name}) has too few notices: ${list.length}`)
 }
 for(const n of wildNotices){
  assert.ok(n.towns.length>=1&&n.towns.length<=3,`${n.id} towns count ${n.towns.length}`)
  const s=siteById.get(n.id)
  const ranked=atlas.ports.map(p=>({id:p.id,d:hypot(p.x-s.x,p.z-s.z)})).sort((a,b)=>a.d-b.d)
  const nearIds=new Set(ranked.slice(0,3).map(r=>r.id))
  for(const tid of n.towns){
   assert.ok(portById.has(tid),`${n.id} references unknown town ${tid}`)
  }
  assert.ok(n.towns.some(tid=>nearIds.has(tid)),`${n.id} towns [${n.towns}] do not include any of top-3 nearest [${[...nearIds]}]`)
 }
})

test('every direction, highway and reference matches real towns, waters, landmarks and roads',()=>{
 const atlas=loadAtlas()
 const portById=new Map(atlas.ports.map(p=>[p.id,p]))
 const placeByName=new Map(places.map(p=>[p.name,p]))
 const siteByName=new Map(sites.map(s=>[s.name,s]))
 const faults=[]
 for(const n of wildNotices){
  const s=siteById.get(n.id)
  assert.ok(Array.isArray(n.refs)&&n.refs.length>=1,`${n.id} missing geometric refs`)
  for(const ref of n.refs){
   const want=DIRS[ref.dir]
   if(want===undefined){faults.push(`${n.id}: invalid dir ${ref.dir}`);continue}
   let from=null,label=''
   if(ref.town){from=portById.get(ref.town);label=`town:${ref.town}`}
   else if(ref.water){from=placeByName.get(ref.water);label=`water:${ref.water}`}
   else if(ref.landmark){from=siteByName.get(ref.landmark);label=`landmark:${ref.landmark}`}
   if(!from){faults.push(`${n.id}: unresolved ref ${label}`);continue}
   const actual=bearing(from.x,from.z,s.x,s.z)
   const diff=angDiff(actual,want)
   if(diff>46)faults.push(`${n.id}: ${label} -> site says ${ref.dir} (${want}deg), actual ${actual.toFixed(1)}deg (diff ${diff.toFixed(1)}deg)`)
  }
  // Check any Highway N mentioned in body or note actually runs near the site.
  for(const m of (n.body+' '+n.note).matchAll(/Highway\s+(\d+)/g)){
   const num=Number(m[1])
   const d=distToHighway(s.x,s.z,num)
   if(d>5000)faults.push(`${n.id}: mentions Highway ${num} but nearest point is ${Math.round(d)}m away`)
  }
 }
 // Also verify inline compass phrases in body text directly against real coordinates.
 const entities=[
  ...atlas.ports.map(p=>({name:p.name,x:p.x,z:p.z})),
  ...places.map(p=>({name:p.name,x:p.x,z:p.z})),
  ...sites.map(s=>({name:s.name,x:s.x,z:s.z}))
 ].sort((a,b)=>b.name.length-a.name.length)
 const dirRx=/\b(north-east|north-west|south-east|south-west|north|south|east|west)\s+(?:of|from|out of)\s+(?:the\s+)?([A-Z][A-Za-z’'&\-\s]{2,32})/g
 for(const n of wildNotices){
  const s=siteById.get(n.id)
  for(const m of n.body.matchAll(dirRx)){
   const ent=entities.find(e=>m[2].startsWith(e.name)&&e.name!==s.name)
   if(!ent)continue
   const actual=bearing(ent.x,ent.z,s.x,s.z),want=DIRS[m[1]],diff=angDiff(actual,want)
   if(diff>46)faults.push(`${n.id}: body says "${m[1]} of/from ${ent.name}" (${want}deg), actual ${actual.toFixed(1)}deg`)
  }
 }
 assert.deepEqual(faults,[])
})

test('every notice is <= 2 sentences, has no em dashes, and surprise places stay hinted',()=>{
 for(const n of wildNotices){
  for(const k of ['kind','head','body','by','note']){
   assert.ok(typeof n[k]==='string'&&n[k].trim().length>0,`${n.id}.${k} empty`)
   assert.ok(!n[k].includes('\u2014'),`${n.id}.${k} contains em dash`)
  }
  const sc=sentences(n.body)
  assert.ok(sc<=2,`${n.id} body has ${sc} sentences: ${n.body}`)
 }
 // Surprise places must never spoil their literal gag in head/body/note.
 const spoilers={
  'the-doors':/\bdoors?\b/i,
  'the-hermits':/\bhermits?\b/i,
  'lantern-lilies':/\blilies\b|\blily\b/i,
  'bears-seat':/\bbear\b/i,
  'noon-ghost':/\bghost\b/i
 }
 for(const [id,rx] of Object.entries(spoilers)){
  const n=wildNoticeById.get(id)
  const text=`${n.head} ${n.body} ${n.note}`
  assert.ok(!rx.test(text),`surprise notice ${id} spoils itself: ${text}`)
 }
 // Gazette also contains zero em dashes and renders cleanly across all three papers.
 const gazSrc=readFileSync(new URL('../shared/gazette.js',import.meta.url),'utf8')
 assert.ok(!gazSrc.includes('\u2014'),'shared/gazette.js contains em dash')
 for(const id of ['cairn','saint','rook']){
  for(let day=0;day<18;day++){
   const g=gazette(id,{name:'Walker'},{time:day*2400})
   assert.ok(g.adverts.length===2&&g.letter.length>0)
  }
 }
})

test('reading a town board pencils bills into heard without marking chart or oddPage',()=>{
 const atlas=loadAtlas()
 const port=atlas.ports.find(p=>p.id==='crown')
 const events=[]
 const world={
  atlas,
  w:{time:400,yearStart:0,province:{}},
  active:new Map(),
  emit:e=>events.push(e),
  msg:()=>{}
 }
 const p={id:'p1',hp:100,heard:[],sights:[],odd:[],oddDays:[],travel:{x:port.x,z:port.z,y:0}}
 const ok=innAction(world,p,{op:'board'})
 assert.equal(ok,true)
 const crownBills=billsFor('crown')
 assert.ok(crownBills.length>=4)
 for(const b of crownBills){
  assert.ok(p.heard.includes(b.id),`expected ${b.id} in p.heard`)
  const s=siteById.get(b.id)
  assert.equal(visited(p,s),false,`heard notice ${b.id} must not be visited`)
  assert.equal(found(p,s),false,`heard notice ${b.id} must not be found`)
 }
 assert.equal(events.filter(e=>e.type==='lore').length,1)
 // Reading the same board a second time is idempotent and does not duplicate or re-emit.
 const countBefore=p.heard.length
 innAction(world,p,{op:'board'})
 assert.equal(p.heard.length,countBefore)
 assert.equal(events.filter(e=>e.type==='lore').length,1)
 // Oddities page stays blank until actually found.
 const page=oddPage(p,world.w)
 assert.ok(!page.includes('lb-row been'),`oddPage must stay blank for heard-only notices`)
})
