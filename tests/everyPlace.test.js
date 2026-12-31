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
import {buildingSpec,opensAsShop,trades} from '../shared/settle/kit.js'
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
import {cities} from '../shared/cities/blocks.js'
import {district} from '../shared/streets.js'
import {vessel} from '../shared/navy.js'
import {shipLife,watchKinds} from '../shared/shipLife.js'
import {crewCast} from '../shared/crewCalls.js'
import {shopPoint} from '../shared/shops.js'
import {seeded} from '../shared/rules.js'
import {Mason,pigments} from '../src/portsMason.js'
import {livery} from '../src/portsStreet.js'
import {deck} from '../src/portsQuay.js'
import {square,frontage} from '../src/portsCourts.js'
import {front,walkway} from '../src/portsFronts.js'
import {streets} from '../src/portsCitiesGround.js'
import {glassRoof} from '../src/portsCitiesStation.js'
import {forkStreet} from '../src/portsCitiesFork.js'
import {harbourWorks} from '../src/portsCitiesDock.js'
import {dressShop,SHOP_KINDS} from '../src/shopDressing.js'
import {registerPaving,paving} from '../src/webgpu/paving.js'
import {loadBuilder} from '../src/wonders.js'
import {ANIMAL_KINDS,placeAnimalId,placeAnimalPose} from '../shared/animals.js'
import {animalSpec} from '../shared/hunt.js'
import {initHunt,survey,scatter,hitAnimal} from '../server/hunt.js'
import {DAY} from '../shared/holds.js'

export const world=new World(undefined,()=>{})
const cityBySite=new Map(cities.map(c=>[c.site,c]))
// id, the kind of size it is, where its middle is and how far its ground goes.
export const rows=[
 ...sites.map(s=>({id:s.id,size:placeSize(s),x:s.x,z:s.z,r:s.r+12,site:s,city:cityBySite.get(s)})),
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
// doorway-to-counter aisle, locks after hours, and dresses cleanly from SHOP_KINDS data.
test('every shop everywhere is walkable, lockable and dressed from the shared base',()=>{
 const faults=[],{abs}=Math
 let count=0
 for(const row of rows){
  const town=row.port?district(world.atlas,row.port):row.city?.stores
  if(!town?.shops?.length)continue
  for(const l of town.shops){
   count++
   const s=l.shop,spec=SHOP_KINDS[s.kind],X=l.w/2,Z=l.d/2,cz=s.counters[0].z
   if(!spec){faults.push(s.id+' unknown kind '+s.kind);continue}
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
   else if(spec.stove&&!spec.stove.deepOnly&&!hasFire)faults.push(s.id+' missing stove')
   else if((spec.stove?.cat||spec.hatTrees?.cat)&&!cats)faults.push(s.id+' missing cat')
   else if(spec.hatTrees&&!hasHat)faults.push(s.id+' missing hats')
   else if(!hasStock)faults.push(s.id+' missing stock crates/barrels')
  }
 }
 assert.ok(count>=70,'expected all town and city shops, saw '+count)
 ends(faults,0,'broken or undressed shops')
})

// Interiors, everywhere: no enterable building in any city, town, station, fair,
// settlement or site has terrain (exact or drawn land-tile triangle) poking above its floor.
test('no enterable building anywhere has ground above its floor',()=>{
 const a=world.atlas,faults=[],rooms=[],{cos,sin,abs,max,ceil,floor}=Math
 const add=(label,base,fl)=>rooms.push({label,base,fl})
 for(const row of rows){
  if(row.city){
   const c=row.city
   for(const b of c.lots||[]){
    const p=b.plot;if(!p)continue
    for(const fl of p.floors||[]){
     if((fl.y||0)>2)continue
     if(b.room&&abs((fl.x||0)-(b.room.x||0))<1&&abs((fl.z||0)-(b.room.z||0))<1)add(b.id,{x:p.x,z:p.z,y:p.y,yaw:p.yaw||0},fl)
     else if(b.landmark||b===c.station||b===c.elevator||b===c.works||b===c.market)add(b.id,{x:p.x,z:p.z,y:p.y,yaw:p.yaw||0},fl)
    }
   }
  }else if(row.port){
   const d=district(a,row.port),base={x:d.port.x,z:d.port.z,y:0,yaw:d.yaw}
   for(const l of d.shops||[])add(row.id+'.'+l.shop.id,base,{x:l.x,z:l.z,a:l.a||0,w:l.w,d:l.d,y:l.y})
   for(const l of d.lots||[])if(l.room)add(row.id+'.'+(l.id||l.kind),base,{x:l.x,z:l.z,a:l.a||0,w:l.w,d:l.d,y:l.y})
  }else if(row.site?.rooms?.length&&row.site.floors?.length){
   const s=row.site,base={x:s.x,z:s.z,y:s.y,yaw:s.yaw||0}
   for(let i=0;i<s.rooms.length;i++){
    const r=s.rooms[i]
    const fl=s.floors.find(f=>abs((f.x||0)-(r.x||0))<1.5&&abs((f.z||0)-(r.z||0))<1.5&&(f.r?f.r*2>=(r.w||0)-2:((f.w||0)>=(r.w||0)-1.5&&(f.d||0)>=(r.d||0)-1.5)))
    if(fl)add(s.id+'#'+i,base,fl)
   }
  }
 }
 const tri=(wx,wz,size)=>{
  const n=48,step=size/n,tx=floor(wx/size)*size,tz=floor(wz/size)*size
  const fx=(wx-tx)/step,fz=(wz-tz)/step,i=Math.min(n-1,max(0,floor(fx))),j=Math.min(n-1,max(0,floor(fz)))
  const u=fx-i,v=fz-j
  const h00=a.height(tx+i*step,tz+j*step),h10=a.height(tx+(i+1)*step,tz+j*step)
  const h01=a.height(tx+i*step,tz+(j+1)*step),h11=a.height(tx+(i+1)*step,tz+(j+1)*step)
  return u+v<=1?h00+u*(h10-h00)+v*(h01-h00):h11+(1-u)*(h01-h11)+(1-v)*(h10-h11)
 }
 for(const {label,base,fl} of rooms){
  const W=fl.r?fl.r*1.4:max(.4,fl.w-.16),D=fl.r?fl.r*1.4:max(.4,fl.d-.16)
  const nx=max(3,ceil(W/.5)),nz=max(3,ceil(D/.5)),fy=base.y+(fl.y||0)
  const ca=cos(base.yaw),sa=sin(base.yaw),cf=cos(fl.a||0),sf=sin(fl.a||0)
  let worst=-99
  for(let ix=0;ix<=nx;ix++)for(let iz=0;iz<=nz;iz++){
   const u=(ix/nx-.5)*W,v=(iz/nz-.5)*D
   const lx=(fl.x||0)+cf*u+sf*v,lz=(fl.z||0)-sf*u+cf*v
   const gx=base.x+ca*lx+sa*lz,gz=base.z-sa*lx+ca*lz
   worst=max(worst,a.height(gx,gz)-fy,tri(gx,gz,32)-fy,tri(gx,gz,64)-fy)
  }
  if(worst>-.01)faults.push(label+' (+'+worst.toFixed(3)+'m)')
 }
 assert.ok(rooms.length>=450,'expected all enterable rooms, saw '+rooms.length)
 ends(faults,0,'ground inside buildings')
})

// Paving, everywhere: walk the registry (all ports including Corvenne, all cities,
// all stations, fairs, creameries, motor works and sites) so no paved surface has
// drawn terrain poking above it, and steep cuts beside paving keep rock normals.
function sampleTile(h,n,tx,tz,size,wx,wz){
 const step=size/n,fx=(wx-tx)/step,fz=(wz-tz)/step
 const i=Math.min(n-1,Math.max(0,Math.floor(fx))),j=Math.min(n-1,Math.max(0,Math.floor(fz)))
 const u=fx-i,v=fz-j,st=n+1,k=j*st+i
 const h00=h[k*4],h10=h[(k+1)*4],h01=h[(k+st)*4],h11=h[(k+st+1)*4]
 if(u+v<=1)return h00+u*(h10-h00)+v*(h01-h00)
 return h11+(1-u)*(h01-h11)+(1-v)*(h10-h11)
}
test('no paved place anywhere has drawn ground above paving or grass on a steep cut',async()=>{
 const stubCtx=new Proxy({},{get:(_,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4),width:w,height:h}):k==='measureText'?()=>({width:40}):()=>{}})
 const makeEl=()=>({width:64,height:64,style:{},addEventListener(){},getContext:()=>stubCtx})
 const prevDoc=globalThis.document
 if(!prevDoc)globalThis.document={createElement:makeEl,createElementNS:makeEl}
 try{
  const faults=[],a=world.atlas,{floor,ceil,min,max}=Math
  const basePal=pigments().palette,fallback=new T.MeshStandardMaterial({color:0x6a675c})
  const palette=new Proxy(basePal,{get:(t,k)=>k in t?t[k]:fallback})
  const vA=new T.Vector3(),vB=new T.Vector3(),vC=new T.Vector3()
  let pavedCount=0
  for(const row of rows){
   const meshes=[]
   if(row.port){
    const d=district(a,row.port),b=new Mason(),l=livery(d)
    for(const q of d.decks){
     const m=b.at(q.x,q.y,q.z,q.a||0)
     if(q.type==='walk')walkway(m,q,1,d,l)
     else{deck(m,q,1,d);square(m,q,l,1)}
    }
    for(const q of d.front?.list||[])front(b.at(q.x,q.y,q.z,q.a||0),q,l,1,d)
    for(const q of d.lots||[])if(q.type==='monument')frontage(b.at(q.x,q.y,q.z,q.a||0),q,l,1)
    if(b.batches.pave?.used){
     const mesh=new T.Mesh(b.batches.pave.geometry())
     mesh.position.set(d.port.x,0,d.port.z);mesh.rotation.y=d.yaw
     meshes.push(mesh)
    }
   }else if(row.city){
    const c=row.city,m=new Mason()
    c.vote={flyer:[0,0,1,1],bus:[[0,0,1,1],[0,0,1,1]]}
    if(c.streets)Array.from(streets(m,c,a))
    else if(c.fork)for(const r of [{ground:true},{front:true},{sky:true},{stock:true}])Array.from(forkStreet(m,c,r,a))
    else if(c.rails)for(const r of [{ground:true},{front:true},{sky:true},{stock:true}])Array.from(glassRoof(m,c,r,a))
    else if(c.house)for(const r of [{ground:true},{front:true},{sky:true}])Array.from(harbourWorks(m,c,r))
    if(m.batches.pave?.used){
     const mesh=new T.Mesh(m.batches.pave.geometry())
     mesh.position.set(c.x,0,c.z)
     meshes.push(mesh)
    }
   }else if(row.site&&!row.site.drift&&!row.site.crawler&&!row.site.settle?.floating){
    const s=row.site,name=s.build||s.id,builders=await loadBuilder(name)
    if(!builders?.[name])continue
    const b=new Mason({},{}),root=new T.Group()
    root.position.set(s.x,s.y,s.z);root.rotation.y=s.yaw||0
    const gnd=(x,z)=>a.height(s.x+s.c*x+s.n*z,s.z-s.n*x+s.c*z)-s.y
    const part=(draw,x=0,y=0,z=0,ang=0)=>{const m=new Mason();draw(m);const o=m.finish(palette);o.position.set(x,y,z);o.rotation.y=ang;root.add(o);return o}
    const kit={b,root,site:s,ground:gnd,chart:a,scene:root,palette,quality:'high',g:{w:{time:700}},rng:seeded(s.index*917+13),lights:[],toWorld:(x,z)=>({x:s.x+s.c*x+s.n*z,z:s.z-s.n*x+s.c*z}),part,moving:part}
    const gen=builders[name](kit)
    if(gen?.[Symbol.iterator])for(const _ of gen){}
    if(b.batches.pave?.used){const pm=new T.Mesh(b.batches.pave.geometry());root.add(pm);meshes.push(pm)}
    root.traverse(o=>{if(o.isMesh&&o.material?.userData?.paving)meshes.push(o)})
   }
   if(!meshes.length)continue
   pavedCount++
   const stage={},paved=paving(stage,48,[]),pts=new Map(),r=2
   for(const mesh of meshes){
    mesh.updateMatrixWorld(true)
    registerPaving(stage,mesh)(true)
    const g=mesh.geometry,pos=g.attributes.position,idx=g.index?.array
    const col=g.attributes.color?.itemSize===4?g.attributes.color:null
    const count=idx?.length??pos.count,get=i=>idx?idx[i]:i
    for(let j=0;j<count;j+=3){
     const i0=get(j),i1=get(j+1),i2=get(j+2)
     if(col&&col.getW(i0)<=.01&&col.getW(i1)<=.01&&col.getW(i2)<=.01)continue
     vA.fromBufferAttribute(pos,i0).applyMatrix4(mesh.matrixWorld)
     vB.fromBufferAttribute(pos,i1).applyMatrix4(mesh.matrixWorld)
     vC.fromBufferAttribute(pos,i2).applyMatrix4(mesh.matrixWorld)
     const ux=vB.x-vA.x,uy=vB.y-vA.y,uz=vB.z-vA.z,vx=vC.x-vA.x,vy=vC.y-vA.y,vz=vC.z-vA.z
     const det=ux*vz-vx*uz
     if(det>=-1e-6)continue
     const nx=uy*vz-uz*vy,ny=-det,nz=ux*vy-uy*vx
     if(ny*ny<=.25*(nx*nx+ny*ny+nz*nz))continue
     for(let xi=ceil((vA.x+min(0,ux,vx))*r);xi<=floor((vA.x+max(0,ux,vx))*r);xi++){
      for(let zi=ceil((vA.z+min(0,uz,vz))*r);zi<=floor((vA.z+max(0,uz,vz))*r);zi++){
       const dx=xi/r-vA.x,dz=zi/r-vA.z,A=(dx*vz-dz*vx)/det,B=(dz*ux-dx*uz)/det
       if(A<-1e-5||B<-1e-5||A+B>1+1e-5)continue
       const h=vA.y+A*uy+B*vy
       if(h<0)continue
       const key=xi*1e6+zi,q=pts.get(key)
       if(q)q.y=max(q.y,h);else pts.set(key,{x:xi/r,z:zi/r,y:h})
      }
     }
    }
   }
   let over=0,greenCut=0
   for(const size of [32,64]){
    const tiles=new Map(),step=size/48,s2=step*step
    const getTile=(tx,tz)=>{
     const id=tx*1e6+tz
     let t=tiles.get(id)
     if(!t){
      const packed=new Uint32Array(49*49*4),h0=new Float32Array(packed.buffer)
      for(let jj=0;jj<=48;jj++)for(let ii=0;ii<=48;ii++)h0[(jj*49+ii)*4]=a.height(tx+ii*step,tz+jj*step)
      const cov=paved.cover({x:tx,z:tz,size,packed})
      t=new Float32Array(cov.buffer)
      if(cov!==packed){
       const check=(i0,i1,i2,dx,dz)=>{
        if(t[i0*4]===h0[i0*4]&&t[i1*4]===h0[i1*4]&&t[i2*4]===h0[i2*4])return
        if(s2/(dx*dx+dz*dz+s2)>=.49)return
        for(const k of [i0,i1,i2]){
         const w=cov[k*4+1],ox=((w<<16)>>16)/32767,oz=(w>>16)/32767
         if(1-ox*ox-oz*oz>.49)greenCut++
        }
       }
       for(let jj=0;jj<48;jj++)for(let ii=0;ii<48;ii++){
        const k=jj*49+ii,k1=k+1,k2=k+49,k3=k2+1
        check(k,k1,k2,t[k*4]-t[k1*4],t[k*4]-t[k2*4])
        check(k3,k2,k1,t[k2*4]-t[k3*4],t[k1*4]-t[k3*4])
       }
      }
      tiles.set(id,t)
     }
     return t
    }
    for(const q of pts.values()){
     const tx=floor(q.x/size)*size,tz=floor(q.z/size)*size
     if(sampleTile(getTile(tx,tz),48,tx,tz,size,q.x,q.z)>q.y+.001)over++
    }
   }
   if(over||greenCut)faults.push(row.id+' ('+over+' above, '+greenCut+' green cut)')
  }
  assert.ok(pavedCount>=30,'expected all paved ports, cities and sites, saw '+pavedCount)
  ends(faults,0,'ground above paving or green steep cut')
 }finally{
  if(!prevDoc)delete globalThis.document
 }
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


// Every animal at every place on the lake comes from the shared animal base
// (shared/animals.js + server/hunt.js + src/placeAnimals.js): known kind,
// wakes on approach, flees gunfire, can be shot, and returns a day later.
test('every animal at every place uses the shared base, flees gunfire, can be shot and returns',()=>{
 const faults=[]
 let checked=0
 const game={
  w:{time:2400,tracks:{},taken:{},builds:[],felled:{},sites:world.w.province.sites},
  t:world.atlas,
  world,
  active:new Map(),
  nodes:[],
  msg(){},emit(){}
 }
 initHunt(game)
 for(const row of rows){
  const site=row.site
  if(!site||site.gone||!site.beasts?.length||site.settle?.floating||site.crawler||site.drift)continue
  const ids=new Set()
  for(let i=0;i<site.beasts.length;i++){
   const b=site.beasts[i],id=placeAnimalId(site.id,b,i)
   if(!ANIMAL_KINDS[b.kind]||!animalSpec(b.kind)){faults.push(site.id+' unknown beast '+b.kind);continue}
   if(ids.has(id)){faults.push(site.id+' duplicate beast id '+id);continue}
   ids.add(id)
   const pose=placeAnimalPose(site,b,i,game.w.time,game.w.sites?.state,[])
   if(![pose.x,pose.y,pose.z,pose.a].every(Number.isFinite)){faults.push(site.id+' bad pose '+id);continue}
   checked++
  }
  // Wake, startle with gunfire, shoot/kill, and verify next-day return on the site's first animal.
  game.hunt.animals={};game.w.tracks={};game.w.taken={};game.hunt.next=0
  const shooter={id:1,hp:100,x:site.x,y:site.y,z:site.z,yaw:0,tool:'rifle'}
  survey(game,[shooter])
  const firstId=placeAnimalId(site.id,site.beasts[0],0)
  const live=game.hunt.animals[firstId]
  if(!live){faults.push(site.id+' did not wake '+firstId);continue}
  scatter(game,shooter,90)
  if(!(live.flee>game.w.time)){faults.push(site.id+' did not flee shot '+firstId);continue}
  hitAnimal(game,live,shooter,live.hp+50)
  if(live.hp>0||!(game.w.taken[firstId]>game.w.time)){faults.push(site.id+' did not fall/take '+firstId);continue}
  game.w.time+=DAY+5;game.hunt.animals={};game.w.tracks={};game.hunt.next=0
  survey(game,[shooter])
  if(!game.hunt.animals[firstId]){faults.push(site.id+' did not return after a day '+firstId);continue}
 }
 // Verify zero private plastic animal copies remain in place art modules.
 const privateChecks=[
  ['src/settle/veuveGanderCreameryArt.js',/\bneckPivot\b|\bganderBody\b|\bfQuills\b/],
  ['src/wonders/goose.js',/\bfunction\s+body\b|\bkit\.moving\(head\b/],
  ['src/settle/noelvilleFair.js',/\bbarnabeBody\b|\bbarnabeEarL\b/],
  ['src/settle/houseBargeArt.js',/\bhenWhite\b|\bhenBrown\b/]
 ]
 for(const [file,re] of privateChecks){
  const txt=readFileSync(new URL('../'+file,import.meta.url),'utf8')
  if(re.test(txt))faults.push('private plastic animal still in '+file)
 }
 assert.ok(checked>200,'expected hundreds of place animals checked, saw '+checked)
 ends(faults,0,'place animals outside shared base')
})

// Every building that opens as a shop (store, inn, smithy, cookhouse), in every
// place on the lake, has somebody whose home it is and who trades.
test('every building that opens as a shop, in every place, has a resident trader',()=>{
 const faults=[]
 let shops=0
 for(const row of rows){
  const s=row.site
  if(!s?.settle?.buildings?.length)continue
  const people=s.settle.people||[]
  for(const b of s.settle.buildings){
   if(!opensAsShop(b))continue
   shops++
   const keeper=people.find(p=>p.home===b.id&&trades(p))
   if(!keeper)faults.push(s.id+'.'+b.id+' ('+b.type+') has no resident trader')
  }
 }
 assert.ok(shops>=65,'expected all open settlement shops checked, saw '+shops)
 ends(faults,0,'open shops without a resident trader')
})
