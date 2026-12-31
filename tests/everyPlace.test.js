// The census of every place on the lake. One row for each, out of the same
// registries the game reads, so a new place is counted without anybody doing
// anything. Each kind of fault is one test, and each has to end at none.
// To add a fault: write a test that walks `rows` and collects the bad ones.
// `known` is how many are still wrong. It only ever goes down.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World} from '../server/world.js'
import {peopleNear,frighten} from '../server/citizens.js'
import {reactionAt} from '../shared/citizens.js'
import {lawAt} from '../shared/lawPlaces.js'
import {castPeople} from '../shared/population.js'
import {sites,toWorld,siteDrawn,siteBlocked} from '../shared/sites.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {buildingSpec} from '../shared/settle/kit.js'
import {from} from '../shared/plan.js'
import {STEP,HEAD} from '../shared/solid.js'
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
import {shopPoint} from '../shared/shops.js'
import {Mason} from '../src/portsMason.js'
import {livery} from '../src/portsStreet.js'
import {deck} from '../src/portsQuay.js'
import {square} from '../src/portsCourts.js'
import {walkway} from '../src/portsFronts.js'
import {streets} from '../src/portsCitiesGround.js'
import {glassRoof} from '../src/portsCitiesStation.js'
import {forkStreet} from '../src/portsCitiesFork.js'
import {dressShop} from '../src/shopDressing.js'
import {registerPaving,paving} from '../src/webgpu/paving.js'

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

// Solid things. Every thing placed in a village is drawn by itself, and a probe
// walked into it has to be stopped.
const {raise,sieve,floorsOf,drawers,still}=await import('../tools/solidBake.mjs'),{unturned}=await import('../shared/solid.js')
const chart=world.atlas,land=world.w.province
const villages=sites.filter(s=>s.settle&&still(s)&&!s.settle.floating)
const books=await drawers()
const body=(x,z,y)=>({x,z,y,yaw:0,swim:false,depth:0,posture:0})
// Walk straight at a point, in small steps, as feet do.
function reaches(x0,z0,x,z,level,top){
 const p=body(x0,z0,0);p.y=nearbyGround(chart,{...p,y:level+.5},x0,z0,land)
 // From a roof above it or a shore below it, it was never in the way.
 if(Math.abs(p.y-level)>.25)return false
 // Only somebody who stands in the open to begin with proves anything.
 if(siteDrawn(x0,p.y,z0)===1||siteBlocked(x0,p.y,z0))return false
 const n=Math.ceil(Math.hypot(x-x0,z-z0)/.12)
 for(let i=1;i<=n;i++)if(!walkable(chart,p,x0+(x-x0)*i/n,z0+(z-z0)*i/n,land))return false
 // Arriving on a deck above it is walking over it, not through it.
 return nearbyGround(chart,p,x,z,land)+STEP<top
}

test('every thing placed in every village stops a walker where it is drawn',()=>{
 const through=[],kinds={}
 let things=0
 for(const s of villages){
  raise(s,chart,books.get(s.build),(name,b,parts,ground,kit)=>{
   const floor=floorsOf(s,ground),part=sieve(floor,ground)
   part.mason(b)
   if(name==='hedges and bushes'&&kit.yardFoliage?.length)part.plants(kit.yardFoliage)
   for(const [m,o] of parts){o.updateMatrix();part.mason(m,o.matrix)}
   // The three biggest solid pieces that stand on open ground.
   const middle=r=>unturned((r[0]+r[2])/2,(r[1]+r[3])/2,r[7])
   // The floor a walker would meet it from: not the lake bed under a pier.
   const under=r=>floor(...middle(r),r[4]+HEAD)
   const solid=part.rects().filter(r=>{const f=under(r);return !r[6]&&f+STEP<r[5]-.1&&r[4]<f+HEAD-.1})
    .sort((a,b)=>(b[2]-b[0])*(b[3]-b[1])-(a[2]-a[0])*(a[3]-a[1])).slice(0,3)
   if(!solid.length){kinds.none=(kinds.none||0)+1;return}
   things++
   for(const r of solid){
    const c=toWorld(s,...middle(r))
    for(const [dx,dz] of [[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]])if(reaches(c.x+dx,c.z+dz,c.x,c.z,s.y+under(r),s.y+r[5])){through.push(s.id+' '+name+' at '+c.x.toFixed(1)+','+c.z.toFixed(1));return}
   }
  })
 }
 assert.ok(things>2500,'things walked into: '+things+' '+JSON.stringify(kinds))
 assert.equal(through.length,0,through.length+' of '+things+' things let a walker through: '+through.slice(0,25).join('; '))
})

// Out of every room that can be entered there is a way on foot to the open.
test('nobody can be shut in: out of every open house there is a way out',()=>{
 const shut=[]
 let rooms=0
 for(const s of villages)for(const b of s.settle.buildings||[]){
  const sp=buildingSpec(b)
  if(!sp.open||sp.tower||sp.shore)continue
  rooms++
  const o={x:b.x,z:b.z,a:b.a||0},far=Math.hypot(sp.w/2,sp.d/2+(sp.porch||0))+1.6,y=s.y+(b._y||0)+(sp.pavilion?.45:.08)
  const at=(u,v)=>{const l=from(o,u,v);return toWorld(s,l.x,l.z)}
  const STEPS=.22,key=(i,j)=>i+','+j,seen=new Set(),open=[]
  // Start from whatever floor of the room is free to stand on.
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const u=i*sp.w/8,v=j*sp.d/8,q=at(u,v),p=body(q.x,q.z,y),I=Math.round(u/STEPS),J=Math.round(v/STEPS)
   const n=at(I*STEPS,J*STEPS)
   if(!seen.has(key(I,J))&&walkable(chart,p,n.x,n.z,land)){seen.add(key(I,J));open.push([I,J,p])}
  }
  let out=false
  while(open.length&&!out){
   const [i,j,p]=open.pop()
   for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const I=i+di,J=j+dj
    if(seen.has(key(I,J)))continue
    const q=at(I*STEPS,J*STEPS),next={...p}
    if(!walkable(chart,next,q.x,q.z,land))continue
    seen.add(key(I,J));open.push([I,J,next])
    if(Math.hypot(I*STEPS,J*STEPS)>far){out=true;break}
   }
  }
  if(!out)shut.push(s.id+'.'+b.id+' '+b.type+(seen.size?'':' (no floor free at all)'))
 }
 assert.ok(rooms>250,'rooms tried: '+rooms)
 assert.equal(shut.length,0,shut.length+' of '+rooms+' rooms with no way out: '+shut.slice(0,40).join('; '))
})

// Shops, everywhere: every town and city shop uses the shared base, keeps an open
// doorway-to-counter aisle, locks after hours, and dresses cleanly inside its walls.
test('every shop everywhere is walkable, lockable and dressed from the shared base',()=>{
 const faults=[],{abs}=Math
 for(const row of rows){
  const town=row.port?district(world.atlas,row.port):row.site?.stores
  if(!town?.shops?.length)continue
  for(const l of town.shops){
   const s=l.shop,X=l.w/2,Z=l.d/2,cz=s.counters[0].z
   const pt=(x,z)=>{const q=shopPoint(l,x,z);return {...town.world(q.x,q.z),y:l.y}}
   world.w.time=700
   let prev=pt(0,Z+.8),blocked=false
   for(let z=Z+.6;z>cz+1.25;z-=.2){
    const cur=pt(0,z)
    if(!walkable(world.atlas,prev,cur.x,cur.z,world.w.province)){blocked=true;break}
    prev=cur
   }
   if(blocked){faults.push(s.id+' blocked walkway');continue}
   world.w.time=1510
   const out=pt(0,Z+.32),inDoor=pt(0,Z+.18)
   if(walkable(world.atlas,out,inDoor.x,inDoor.z,world.w.province)){faults.push(s.id+' unlocked after hours');continue}
   const root=new T.Group(),b=new Mason()
   dressShop(root,b,l,{shelf:0x5b3a26})
   let outWall=false,inAisle=false
   for(const batch of Object.values(b.batches)){
    const v=batch.vertices
    for(let i=0;i<batch.count;i++){
     const x=v[i*11],y=v[i*11+1],z=v[i*11+2]
     if(abs(x)>X-.05||abs(z)>Z-.05)outWall=true
     if(y>.12&&y<2.15&&abs(x)<.95&&z>cz+.55&&z<Z-.15)inAisle=true
    }
   }
   for(const g of b.goods){
    const e=g.matrix.elements,x=e[12],y=e[13],z=e[14]
    if(abs(x)>X-.15||abs(z)>Z-.15)outWall=true
    if(y<.85&&abs(x)<.95&&z>cz+.55&&z<Z-.2)inAisle=true
   }
   const hasFire=!!b.fx.flame?.length,cats=root.userData.cats?.length||0
   const hasHat=b.goods.some(g=>g.name.startsWith('hat_'))
   const hasStock=b.goods.some(g=>g.name==='crate'||g.name==='barrel'||g.name==='keg')
   if(outWall)faults.push(s.id+' dressing outside walls')
   else if(inAisle)faults.push(s.id+' dressing blocks aisle')
   else if((s.kind==='general'||s.kind==='hardware')&&!hasFire)faults.push(s.id+' missing stove')
   else if((s.kind==='general'||s.kind==='cloth')&&!cats)faults.push(s.id+' missing cat')
   else if(s.kind==='cloth'&&!hasHat)faults.push(s.id+' missing hats')
   else if(s.kind!=='cloth'&&!hasStock)faults.push(s.id+' missing crates/barrels')
  }
 }
 ends(faults,0,'broken or undressed shops')
})

// Paving, everywhere: no paved town or city has drawn ground poking through its paving.
function sampleTile(h,n,tx,tz,size,wx,wz){
 const step=size/n,fx=(wx-tx)/step,fz=(wz-tz)/step
 const i=Math.min(n-1,Math.max(0,Math.floor(fx))),j=Math.min(n-1,Math.max(0,Math.floor(fz)))
 const u=fx-i,v=fz-j,st=n+1,k=j*st+i
 const h00=h[k*4],h10=h[(k+1)*4],h01=h[(k+st)*4],h11=h[(k+st+1)*4]
 if(u+v<=1)return h00+u*(h10-h00)+v*(h01-h00)
 return h11+(1-u)*(h01-h11)+(1-v)*(h10-h11)
}
test('no paved town or city has drawn ground poking above its paving',()=>{
 const faults=[],a=world.atlas,{floor}=Math
 for(const row of rows){
  let mesh
  if(row.port){
   const d=district(a,row.port),b=new Mason(),l=livery(d)
   for(const q of d.decks){
    const m=b.at(q.x,q.y,q.z,q.a||0)
    if(q.type==='walk')walkway(m,q,1,d,l)
    else{deck(m,q,1,d);square(m,q,l,1)}
   }
   if(!b.batches.pave?.used)continue
   mesh=new T.Mesh(b.batches.pave.geometry())
   mesh.position.set(d.port.x,0,d.port.z);mesh.rotation.y=d.yaw
  }else if(row.site?.city&&row.site.stores){
   const s=row.site,m=new Mason()
   s.vote={flyer:[0,0,1,1],bus:[[0,0,1,1],[0,0,1,1]]}
   if(s.streets)Array.from(streets(m,s,a))
   else for(const r of [{ground:true},{front:true},{sky:true}])Array.from((s.fork?forkStreet:glassRoof)(m,s,r,a))
   if(!m.batches.pave?.used)continue
   mesh=new T.Mesh(m.batches.pave.geometry())
   mesh.position.set(s.x,0,s.z)
  }else continue
  mesh.updateMatrixWorld(true)
  const stage={},paved=paving(stage,48,[])
  registerPaving(stage,mesh)(true)
  const tiles=new Map()
  const getTile=(tx,tz)=>{
   const id=tx*1e6+tz
   let r=tiles.get(id)
   if(!r){
    const packed=new Uint32Array(49*49*4),h=new Float32Array(packed.buffer),step=32/48
    for(let jj=0;jj<=48;jj++)for(let ii=0;ii<=48;ii++)h[(jj*49+ii)*4]=a.height(tx+ii*step,tz+jj*step)
    r=new Float32Array(paved.cover({x:tx,z:tz,size:32,packed}).buffer)
    tiles.set(id,r)
   }
   return r
  }
  const pos=mesh.geometry.attributes.position,idx=mesh.geometry.index,M=mesh.matrixWorld.elements
  let over=0
  for(let j=0;j<idx.count;j+=3){
   const p0=idx.getX(j)*3,p1=idx.getX(j+1)*3,p2=idx.getX(j+2)*3
   const W=k=>{const x=pos.array[k],y=pos.array[k+1],z=pos.array[k+2];return [M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]]}
   const A=W(p0),B=W(p1),C=W(p2)
   const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C[0]-A[0],vy=C[1]-A[1],vz=C[2]-A[2]
   const det=ux*vz-vx*uz
   if(det>=-1e-6)continue
   const nx=uy*vz-uz*vy,ny=-det,nz=ux*vy-uy*vx
   if(ny*ny<=.25*(nx*nx+ny*ny+nz*nz))continue
   for(const [wa,wb] of [[.33,.33],[.6,.2],[.2,.6],[.2,.2]]){
    const qx=A[0]+wa*ux+wb*vx,qy=A[1]+wa*uy+wb*vy,qz=A[2]+wa*uz+wb*vz
    if(qy<0)continue
    const tx=floor(qx/32)*32,tz=floor(qz/32)*32
    if(sampleTile(getTile(tx,tz),48,tx,tz,32,qx,qz)>qy+.001)over++
   }
  }
  if(over)faults.push(row.id+' ('+over+' above paving)')
 }
 ends(faults,0,'ground above paving')
})

// Nothing stands on a doorstep: from in front of every open house one walks
// straight up and in.
test('the way in at every open door is clear',()=>{
 const barred=[]
 let doors=0
 for(const s of villages)for(const b of s.settle.buildings||[]){
  const sp=buildingSpec(b)
  if(!sp.open||sp.tower||sp.shore||sp.pavilion)continue
  const o={x:b.x,z:b.z,a:b.a||0},y=s.y+(b._y||0)+.08,front=sp.d/2+(sp.porch||0)
  const at=(u,v)=>{const l=from(o,u,v);return toWorld(s,l.x,l.z)}
  // Either half of the doorway will do, as it does for a person.
  const ways=(sp.openFront?[0,-sp.w*.3,sp.w*.3]:[0,-.3,.3]).map(u=>{
   const start=at(u,front+1.3),p=body(start.x,start.z,y)
   p.y=nearbyGround(chart,{...p,y:y+.3},start.x,start.z,land)
   for(let v=front+1.3;v>=sp.d/2-.45;v-=.12){
    const q=at(u,v)
    if(!walkable(chart,p,q.x,q.z,land))return v-sp.d/2
    p.x=q.x;p.z=q.z;p.y=nearbyGround(chart,p,q.x,q.z,land)
   }
  })
  doors++
  if(ways.every(w=>w!==undefined))barred.push(s.id+'.'+b.id+' '+b.type+' at '+ways[0].toFixed(1))
 }
 assert.ok(doors>250,'doors tried: '+doors)
 ends(barred,0,'open doors barred')
})
