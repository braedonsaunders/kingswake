import {bridgeClock} from '../shared/bridgePlan.js'
import {helm} from './helm.js'
import {gangway,dockStep} from '../shared/gangway.js'
import {balance,patternTarget} from '../shared/slipPatterns.js'
import {reading} from '../shared/shipTrades.js'
import {deckId} from '../shared/hullDeck.js'
import {huntById} from '../shared/patrols.js'
import {tickPatrols} from '../server/patrols.js'
import {defeat,tickNavy} from '../server/navy.js'
import {attend} from '../shared/attend.js'
import {townAt,walkable} from '../shared/lakeside.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickJobs} from '../server/jobs.js'
import {readJob,jobById,stepTarget,guideLine,ready} from '../shared/jobs.js'
import {movingToWorld,carryOnMovingSite,movingSiteFloor} from '../shared/movingSites.js'
import {passage,planks,outer,slip,sundayAt,deckY,launchJobs,proofJobs,ironFace,measured,testBoat,haulPost,onStocks,hullStage,pine,slipJobs,winch,sling,redBoat,punt} from '../shared/longSlip.js'
import {rankOf,orders} from '../shared/orders.js'
import {iceClock,bearingIce} from '../shared/ice.js'
import {frozenFields,lakeDay,yearStartFor} from '../shared/season.js'
import {plot,channel,draught,hulls,offset,supply} from '../shared/navy.js'
import {slipOf,floats} from '../shared/skiffs.js'
import {siteById,toWorld} from '../shared/sites.js'
import {barriers,touching} from '../shared/fending.js'
import {roofsOf,personAt} from '../shared/settle/kit.js'
import {villagePoses} from '../shared/villager.js'

const act=(world,p,id,op,extra)=>world.action(p,{type:'job',op,id,rev:p.jobs.rev,...extra})
const here=(world,p,q,extra)=>{
 p.ship.active=false
 p.travel={x:q.x,z:q.z,y:q.y??world.atlas.height(q.x,q.z),yaw:0,pitch:0,steps:0,...extra}
}
function member(world,key){
 const p=world.add(key,key)
 act(world,p,'wakewrights','joinOrder')
 assert.equal(rankOf(p,'wakewrights'),1)
 return p
}
function play(world,p,choice,late=false){
 const {w,atlas}=world,v=w.province
 const hullStageBefore=hullStage(w)
 for(const [i,id] of slipJobs.entries()){
  const entry=()=>readJob(id,p.jobs),target=()=>stepTarget(entry(),w.time,w,p.id)
  assert.ok(ready(jobById(id),p.jobs),id)
  here(world,p,target())
  act(world,p,id,'accept')
  assert.equal(!!entry().record?.service,late,id)
  for(let k=0;k<16&&!entry().done;k++){
   const e=entry(),step=e.step,at=target()
   assert.ok(at,id+' '+e.index)
   if(step.ice&&frozenFields(w)){tickJobs(world);continue}
   here(world,p,at,step.floor==null?{}:{y:step.floor})
   if(step.pattern||step.fell)here(world,p,{x:pine.x+1.6,z:pine.z},{yaw:-Math.PI/2})
   if(step.do==='reach'){
    if(step.row){
     const b=v.skiffs[step.row]
     assert.ok(b)
     tickJobs(world)
     assert.equal(entry().index,e.index,'cannot swim or walk instead of rowing')
     here(world,p,b)
     world.action(p,{type:'skiff',id:step.row,op:'take'})
     assert.equal(p.travel.row,step.row)
     if(step.bail){
      tickJobs(world);assert.equal(entry().index,e.index,'must bail the punt')
      for(let k=0;k<3;k++){w.time+=1.3;world.action(p,{type:'skiff',op:'bail'})}
      assert.equal(b.bilge,0)
     }
     Object.assign(p.travel,{x:at.x,z:at.z});Object.assign(b,{x:at.x,z:at.z})
    }
    if(step.lamp){
     p.travel.y=1.1;p.tool='hands';tickJobs(world);assert.equal(entry().index,e.index)
     p.tool='lantern'
    }
    if(step.depth||step.surface)Object.assign(p.travel,{swim:true,y:-.59-(step.depth||0),depth:step.depth||0})
    if(step.dues&&!w.salvage?.drift){
     p.travel.y=-3.59;p.travel.depth=3
     world.action(p,{type:'dive',id:'drift'})
     assert.equal(w.salvage?.drift,p.name)
    }
    if(step.fell&&!v.felled[pine.id]){
     tickJobs(world);assert.equal(entry().index,e.index)
     p.tool='axe'
     for(let k=0;k<12&&!v.felled[pine.id];k++){
      w.time++
      world.action(p,{type:'expedition',op:'attack'})
     }
     assert.ok(v.logs[pine.id]?.dx<-.72,'marked pine fell away from the nest')
    }
    tickJobs(world)
   }else if(step.do==='clear'){
    tickJobs(world)
    const foes=v.enemies.filter(o=>o.jobSpawn?.jobId===id)
    assert.equal(foes.length,step.n,id)
    for(const enemy of foes)world.marches.strike(enemy,p,enemy.hp)
   }else act(world,p,id,'step',{choice})
   assert.ok(entry().done||entry().index>e.index,id+' '+e.index+' '+(step.label||step.who))
  }
  const done=p.jobs.done[id]
  assert.deepEqual(done.b,[choice])
  assert.equal(!!done.service,late)
  assert.equal(hullStage(w),late?hullStageBefore:i+1)
  assert.equal(rankOf(p,'wakewrights'),i<3?1:2)
 }
 assert.ok(p.keeps.includes('sunday-apron'))
}

test('The first crew builds Sunday. A late hand gets every turn on the same hull, keeps different choices and cannot replace the originals',()=>{
 const world=new World(),a=member(world,'Keel')
 assert.deepEqual(orders.wakewrights.quests.slice(0,7),slipJobs)
 world.w.time=610
 world.w.yearStart=yearStartFor(world.w.time)
 play(world,a,0)
 const original=structuredClone(world.w.province.jobs.changes)
 const later=new World(JSON.parse(JSON.stringify(world.save())))
 const b=member(later,'Scarf')
 assert.equal(hullStage(later.w),7)
 assert.ok(!b.jobs.done['sunday.penny'])
 b.jobs.done['pinebar-point.ice-house-repair']=1
 play(later,b,1,true)
 assert.deepEqual(later.w.province.jobs.changes,original)
 assert.equal(later.w.salvage.drift,a.name)
 assert.equal(later.people.Keel.jobs.done['sunday.penny'].e,'bed')
 assert.equal(b.jobs.done['sunday.penny'].e,'door')
 assert.match(readJob('sunday.sash',b.jobs).logs.join(' '),/old repair/)
})

test('A thaw during a save cannot leave an ice crew looking for oars',()=>{
 const world=new World(),p=member(world,'Ice'),{w}=world,id=slipJobs[0]
 w.time=610;w.yearStart=yearStartFor(w.time,1,9)
 p.jobs.open[id]={s:1,b:[]}
 iceClock(world.atlas,w,plot);tickJobs(world)
 const later=new World(JSON.parse(JSON.stringify(world.save()))),q=later.add('Ice','Ice')
 later.w.yearStart=yearStartFor(later.w.time,7,9)
 iceClock(later.atlas,later.w,plot)
 here(later,q,stepTarget(readJob(id,q.jobs),later.w.time,later.w,q.id))
 act(later,q,id,'step')
 assert.ok(readJob(id,q.jobs).step.foot)
 assert.ok(!later.w.province.skiffs?.[redBoat])
})
test('All seven jobs work in the ice season without a loan boat or a dive',()=>{
 const world=new World(),p=member(world,'Runners'),{w}=world
 w.time=610;w.yearStart=yearStartFor(w.time,1,9)
 w.province.felled[pine.id]=w.time+500
 iceClock(world.atlas,w,plot)
 play(world,p,1)
 w.yearStart=yearStartFor(w.time,7,9)
 iceClock(world.atlas,w,plot)
 assert.equal(p.jobs.done['sunday.saw'].routes[1],'ice')
 assert.ok(!w.salvage?.drift)
 assert.ok(!w.province.skiffs?.[redBoat]&&!w.province.skiffs?.[punt])
})

test('A clan hand on another job gets a sling prompt and can help from the opposite station without switching jobs',()=>{
 const out=[],world=new World(null,m=>out.push(m)),{w}=world,a=member(world,'West'),b=member(world,'East')
 w.clans=[{id:++w.serial,name:'Two hands',lead:a.id,with:[a.id,b.id],asked:[]}]
 const id='sunday.line'
 a.jobs.open[id]={s:0,b:[]}
 b.jobs.open['sunday.saw']={s:0,b:[]}
 here(world,a,winch,{y:-1.2});here(world,b,sling,{y:-1.2})
 act(world,a,id,'step');tickJobs(world)
 const e=readJob(id,a.jobs)
 assert.match(guideLine(e,a,w).text,/friend.*sling/)
 assert.ok(out.some(m=>m.op==='sling'&&m.only===b.id&&m.by===a.id))
 const before=structuredClone(b.jobs)
 b.travel.y=1.1;act(world,b,id,'lend',{by:a.id});assert.equal(e.record.s,1)
 b.travel.y=-1.2;act(world,b,id,'lend',{by:a.id});assert.equal(e.record.s,2)
 assert.deepEqual(b.jobs,before)
 act(world,b,id,'lend',{by:a.id});assert.equal(e.record.s,2)
})

test('The winter work covers both margins of the ice season, including the two loan boats',()=>{
 const world=new World(),{w,atlas}=world
 const points=[slipOf(atlas,redBoat),slipOf(atlas,punt),{x:slip.x-12,z:slip.z+105},{x:-34124.55,z:-3074.83}]
 for(const boat of points.slice(0,2))assert.ok(floats(atlas,w.province,boat))
 const counts=points.map(()=>0)
 let days=0
 w.yearStart=0
 for(let d=0;d<144;d++){
  w.time=(d+.5)*lakeDay;iceClock(atlas,w,plot)
  if(frozenFields(w))days++
  points.forEach((p,i)=>{if(bearingIce(atlas,p.x,p.z)){counts[i]++;assert.ok(frozenFields(w))}})
 }
 assert.equal(days,59)
 for(const n of counts)assert.ok(n>=35&&n<=59)
})

test('The yard hands stay on the planks through a change of shift and a squall',()=>{
 new World()
 const yard=siteById.get('long-slip')
 for(const person of yard.settle.people){
  let last
  for(let t=0;t<2400;t+=.5){
   const q=personAt(yard,person,t)
   if(q.hidden){last=null;continue}
   assert.ok(q.y>=1&&(!last||Math.abs(q.y-last.y)<.8),person.id+' at '+t)
   last=q
  }
 }
})
test('From land to the blocks, from either quay to the gallery and over the Mary Bell',async()=>{
 const world=new World(),{atlas,w}=world
 const {bakeLazily}=await import('../tools/solidBake.mjs')
 await bakeLazily(atlas.source)
 const yard=siteById.get('long-slip'),walls=barriers(atlas,yard,130)
 const boat={L:50,B:12}
 for(const [x,clear] of [[14,true],[-10,false],[22,false]]){
  assert.equal(!touching(walls,toWorld(yard,x,62),boat,0),clear)
 }
 function walk(id,y,points){
  const site=siteById.get(id)
  let [x,z]=points[0],p={...toWorld(site,x,z),y}
  for(const [u,v] of points.slice(1)){
   const n=Math.ceil(Math.hypot(u-x,v-z)*5)
   for(let i=1;i<=n;i++){
    const at=toWorld(site,x+(u-x)*i/n,z+(v-z)*i/n)
    assert.ok(walkable(atlas,p,at.x,at.z,w.province)&&!p.swim,id+' blocked '+JSON.stringify(p))
   }
   x=u;z=v
  }
  return p.y
 }
 for(const path of yard.settle.gangways)for(const way of [path,[...path].reverse()]){
  const y=walk(yard.id,way[0][2],way)
  assert.ok(Math.abs(y-way.at(-1)[2])<.4)
 }
 // Follow the island rock up to the landing and through both doors.
 for(const side of [-1,1]){
  const path=[[5,-22],[5,-13],[side*11,-13]]
  assert.ok(Math.abs(walk(yard.id,atlas.height(yard.x+5,yard.z-22),path)-4.24)<.1)
  assert.ok(Math.abs(walk(yard.id,4.24,path.reverse())-3.7)<.2)
 }
 assert.equal(yard.shape.length,0)
 for(const [x,z,depth] of [[-6,104,2],[-12,105,3]]){
  assert.ok(atlas.height(yard.x+x,yard.z+z)<-depth)
 }
 for(const hull of Object.values(hulls))for(const [x,z] of [[14,40],[-36,40],[-10,100]]){
  assert.ok(channel(atlas,toWorld(yard,x,z),toWorld(yard,x,240),draught(hull)),hull.name)
 }
 // A squall comes over the islands later in the shift.
 const arms=villagePoses(yard,{...w,time:720})
 assert.equal(arms.size,8) // Six named hands, the watch and the inn hand.
 for(const [name,tool] of Object.entries({kee:'pan',doss:'saw',loam:'hammer',pipet:'broom',may:'books'})){
  assert.equal(arms.get(name).tool,tool,name)
 }
 assert.equal(walk('long-slip',7.65,[[0,-32],[0,-16],[-1.85,-16],[-1.85,-5.25],[1.05,-5.25],[1.05,5],[5.5,5],[5.5,19],[-10,21],[-10,37],[-8,38],[-8,84]]),-1.2)
 assert.equal(walk('long-slip',1.1,[[5.5,19],[5,32],[5,87],[3,91],[3,97],[-3,97],[-3,85]]),-1.2)
 assert.ok(Math.abs(walk('long-slip',-1.2,[[-8,63],[-14.5,65],[-14.5,74.5]])-.32)<.02)
 assert.equal(walk('long-slip',.32,[[-14.5,74.5],[-14.5,67],[-18,68],[-17.2,76]]),-1.2)
 for(const x of [-22,2])assert.equal(walk('long-slip',1.1,[[x,51.5],[x,33],[-10,33]]),7.4)
 const state=w.province.sites.state
 state[planks]=true
 for(const x of [slip.axis,outer]){
  if(x===outer)state[passage]={outside:true,gate:w.time}
  bridgeClock(w)
  const height=deckY+sundayAt(w.time,w).y
  const path=[[-22,51.5],[-22,33],[x,33],[x,47],[x,62],[x+7.9,62],[x,62],[x,70]]
  assert.ok(Math.abs(walk('long-slip',1.1,path)-height)<.01)
  assert.ok(Math.abs(walk('long-slip',height,path.reverse())-1.1)<.05)
 }
 assert.ok(walk('pinebar-point',2.47,[[3.85,8],[3.85,-4],[.6,-4]])>6)
})

test('The loft and the funeral awning shelter the working decks without covering the bow',()=>{
 const loft=roofsOf(siteById.get('long-slip')).find(o=>o.d===53)
 assert.ok(loft.y0<7.65&&loft.y1>12&&loft.a===Math.PI/2)
 const [canopy]=roofsOf(siteById.get('drifting-house'))
 assert.ok(canopy.y0<.94&&canopy.y1>3&&canopy.y1+canopy.gable<5.45)
 assert.ok(canopy.z+canopy.d/2<5&&canopy.z-canopy.d/2<=-9.3)
})

function prove(world,p,choice,late=false,finale=false){
 const {w,atlas}=world,v=w.province
 const before=hullStage(w)
 for(const [i,id] of (finale?launchJobs:proofJobs).entries()){
  const entry=()=>readJob(id,p.jobs),target=()=>stepTarget(entry(),w.time,w,p.id)
  assert.ok(ready(jobById(id),p.jobs),id)
  here(world,p,target())
  act(world,p,id,'accept')
  assert.equal(!!entry().record?.service,late,id)
  for(let turns=0;turns<18&&!entry().done;turns++){
   if(target()?.personKey?.startsWith('town.'))attend(townAt(atlas,target().x,target().z),w.time,'',v.justice)
   const e=entry(),step=e.step,at=target()
   assert.ok(at,id+' '+e.index)
   if(step.ice&&frozenFields(w)){tickJobs(world);continue}
   here(world,p,at,step.floor==null?{}:{y:step.floor})
   if(step.trace){
    const r=huntById.get(step.trace)
    const foe={hunt:r.id,hull:r.hull,x:r.x,z:r.z,yaw:.36,id:-943,hp:200}
    w.fleet.enemies=[{...foe,id:-944,post:1,x:r.x+20},foe]
    if(r.id==='night')w.time=1690
    const q=target()
    assert.equal(q.ship,foe.id)
    p.travel=null;Object.assign(p.ship,{x:q.x,z:q.z,active:true,speed:0,order:'sheet'})
    if(!late){
     if(step.station==='yoke')p.ship.speed=6
     tickJobs(world);assert.equal(entry().index,e.index,id+' cannot skip the manoeuvre')
     p.ship.speed=step.station==='yoke'?2:6
     if(step.station==='wash')p.ship.order='pump'
     if(step.station==='board')p.travel={...q,y:3,deck:{id:deckId(foe),hull:r.hull,x:0,z:0}}
    }
    tickJobs(world)
    w.fleet.enemies=[]
    if(step.station!=='trail')assert.ok(measured(p.jobs,r.id))
   }else if(step.do==='reach'){
    if(step.split){
     here(world,p,{x:ironFace.x+1.65,z:ironFace.z},{yaw:-Math.PI/2})
     if(!v.felled[ironFace.id]){
      tickJobs(world);assert.equal(entry().index,e.index)
      p.tool='pick';p.gear.pick=true
      for(let k=0;k<18&&!v.felled[ironFace.id];k++){
       w.time++;world.action(p,{type:'expedition',op:'attack'})
      }
      assert.ok(v.felled[ironFace.id])
     }else p.goods.ore=2
    }
    if(step.skiff){
     tickJobs(world);assert.equal(entry().index,e.index)
     Object.assign(p.travel,{y:-.59,depth:0,swim:true})
     const key='own.'+p.id
     ;(v.skiffs??={})[key]={x:at.x,z:at.z,yaw:0,of:p.id,at:w.time}
     world.action(p,{type:'skiff',id:key,op:'take'})
     assert.equal(p.travel.row,key)
    }
    if(step.depth||step.surface)Object.assign(p.travel,{swim:true,y:-.59-(step.depth||0),depth:step.depth||0})
    tickJobs(world)
   }else if(step.do==='clear'){
    tickJobs(world)
    const enemies=v.enemies.filter(o=>o.jobSpawn?.jobId===id)
    assert.equal(enemies.length,step.n,id)
    for(const enemy of enemies)world.marches.strike(enemy,p,enemy.hp)
   }else{
    if(step.onSunday){
     assert.equal(movingSiteFloor(at.x,at.z,at.y,.4,w.time,v.sites.state),at.y)
     p.travel.y=1.1;act(world,p,id,'step',{choice})
     assert.equal(entry().index,e.index)
     p.travel.y=at.y
     assert.ok(carryOnMovingSite(p.travel,w.time,v.sites.state))
    }
    if(step.floor===testBoat.y){
     p.travel.y=-1.2;act(world,p,id,'step',{choice})
     assert.equal(entry().index,e.index)
     p.travel.y=testBoat.y
    }
    act(world,p,id,'step',{choice})
   }
   if(step.onSunday&&step.launchControl){
    const elapsed={off:20,helm:6,bed:5,raise:7,patch:1,home:30}[step.launchControl]
    for(let j=0;j<elapsed*10;j++){
     w.time+=.1
     assert.ok(carryOnMovingSite(p.travel,w.time,v.sites.state))
    }
    const q=movingToWorld(step.x,step.z,sundayAt(w.time,w))
    assert.ok(Math.hypot(q.x-p.travel.x,q.z-p.travel.z)<1e-6)
   }
   assert.ok(entry().done||entry().index>e.index,id+' '+e.index+' '+(step.label||step.who||step.do))
  }
  assert.deepEqual(p.jobs.done[id]?.b,[choice])
  assert.equal(hullStage(w),late?before:i+(finale?15:8))
  if(finale){
   assert.equal(rankOf(p,'wakewrights'),i<5?4:5)
   continue
  }
  assert.equal(rankOf(p,'wakewrights'),i<5?3:4)
 }
 if(finale){
  assert.equal(p.jobs.orders.wakewrights.standing,21)
  assert.ok(measured(p.jobs,'warden')&&measured(p.jobs,'tongs'))
  assert.equal(sundayAt(w.time,w).x,slip.x+outer)
  return
 }
 for(const id of ['night','match','queen'])assert.ok(measured(p.jobs,id))
 assert.equal(p.jobs.orders.wakewrights.standing,14)
}
test('From the first penny to the proof. A returning hand at a later stage can use their prizes without changing the first installation',()=>{
 const world=new World(),p=member(world,'First'),{w}=world
 w.time=610;w.yearStart=yearStartFor(w.time,7,9)
 play(world,p,0)
 prove(world,p,0)
 assert.equal(p.jobs.done['sunday.proof'].e,'cut')
 const old=structuredClone(w.province.jobs.changes)
 const later=new World(JSON.parse(JSON.stringify(world.save()))),b=member(later,'Later')
 b.jobs.done['cedar-slip.oakum-fetch']=1
 b.seaPrizes={night:true,queen:true,match:true}
 b.ship.relics={bow:'night'}
 play(later,b,1,true)
 prove(later,b,1,true)
 assert.match(readJob('sunday.pads',b.jobs).logs.join(' '),/canvas/)
 assert.equal(b.jobs.done['sunday.proof'].e,'drain')
 assert.deepEqual(b.ship.relics,{bow:'night'})
 assert.deepEqual(later.w.province.jobs.changes,old)
})
test('Winter proof uses the guarded windlasses and closed tank, with no prize or mounted part bestowed',()=>{
 const world=new World(),p=member(world,'Winter'),{w}=world
 w.time=610;w.yearStart=yearStartFor(w.time,1,9)
 iceClock(world.atlas,w,plot)
 play(world,p,1);prove(world,p,1)
 assert.ok(!p.seaPrizes&&!p.ship.relics)
})
test('The wreck can be read only while the iron is still afloat',()=>{
 const world=new World(),p=member(world,'Scrap'),w=world.w
 const step={trace:'queen',station:'board',r:42}
 w.fleet.wrecks=[{pattern:'queen',x:3,z:5,until:1100}]
 assert.ok(patternTarget(step,1000,w).wreck)
 assert.ok(!patternTarget(step,1101,w).wreck)
 assert.ok(!measured(p.jobs,'queen'))
})
test('The same ship and hold come up onto the east blocks, from the smallest boat to the crown and the airships',()=>{
 const world=new World(),p=member(world,'Pilot'),s=p.ship,card=p.jobs.orders.wakewrights
 const haul=()=>world.action(p,{type:'fleet',op:'send',uid:s.uid,blocks:true})
 const mark=key=>world.action(p,{type:'fleet',op:'rune',uid:s.uid,rev:s.rev,key})
 p.shipless=false
 here(world,p,haulPost)
 haul()
 assert.ok(!onStocks(s))
 card.standing=8
 s.goods.fish=22
 for(const hull in hulls){
  world.w.time+=3
  Object.assign(s,{hull,x:190,z:240})
  haul()
  assert.ok(onStocks(s),hull)
  const plank=gangway(world.atlas,world.w.province,s)
  assert.ok(plank.foot&&plank.foot.x>haulPost.x-2&&plank.foot.y===1.1,hull)
  const q={...plank.foot}
  for(let i=1;i<=80&&!q.aboard;i++){
   const u=plank.outer+(plank.side*plank.inside.x-plank.outer)*i/80
   const z=plank.along+(plank.inside.z-plank.along)*Math.max(0,(plank.rail-u)/(plank.rail-plank.inside.x*plank.side))
   const at=offset(s,plank.side*u,z)
   assert.ok(dockStep(plank,q,at.x,at.z,false),hull)
  }
  assert.ok(q.aboard,hull+' on deck')
  assert.equal(p.ship,s)
  assert.equal(s.goods.fish,22)
 }
 mark('tell');assert.equal(s.rune,undefined)
 card.standing=13
 mark('even');assert.match(balance(s),/Port heavy/)
 s.lay=[['fish',11],null,null,['fish',11]]
 assert.match(balance(s),/Level/)
 mark('tell');Object.assign(s,{hitAt:700,hitSide:1,hitZ:-4,flood:3})
 assert.match(reading(s,708),/Starboard bow/);assert.equal(reading(s,720),'')
 mark('breathe');assert.match(reading(s,720),/3 to pump/)
 const other=member(world,'Late')
 other.shipless=false;other.jobs.orders.wakewrights.standing=8
 here(world,other,haulPost)
 world.action(other,{type:'fleet',op:'send',uid:other.ship.uid,blocks:true})
 assert.ok(!onStocks(other.ship))
})
test('The real patrols can be traced. A lost rewind gives a fresh crossing and a victory leaves iron for a second crew',()=>{
 for(const [id,index] of [['sunday.cage',1],['sunday.scoop',0],['sunday.drum',0],['sunday.pull',0],['sunday.tow',0]]){
  const world=new World(),p=member(world,id),{w}=world,s=p.ship
  w.time=1691;w.yearStart=yearStartFor(w.time,7,9);iceClock(world.atlas,w,plot)
  const rec=p.jobs.open[id]={s:index,b:[],t:w.time},read=()=>readJob(id,p.jobs)
  const step=read().step,mark=()=>patternTarget(read().step,w.time,w)
  p.shipless=false;p.atYard=false;p.travel=null
  Object.assign(s,offset(mark(),1930,0),{active:true,hull:'brig',victories:9,grace:1e8,ambush:1e8})
  supply(s)
  tickPatrols(world,[s])
  const foe=w.fleet.enemies.find(o=>o.hunt===step.trace&&!o.post)
  assert.ok(foe,id)
  assert.equal(mark().ship,foe.id)
  Object.assign(s,{x:mark().x,z:mark().z,speed:5})
  tickJobs(world)
  assert.equal(rec.s,index+1,id)
  if(id==='sunday.drum'){
   w.time+=31
   tickJobs(world);assert.equal(rec.s,index)
   tickJobs(world);assert.equal(rec.s,index+1)
  }
  defeat(world,foe,s)
  assert.equal(p.jobs.orders.wakewrights.prints[step.trace],true)
  tickJobs(world)
  assert.ok(measured(p.jobs,step.trace))
  const b=member(world,'salvager')
  b.jobs.open[id]={s:index,b:[]}
  const at=patternTarget(step,w.time,w)
  assert.ok(at.wreck)
  here(world,b,at,{swim:true});tickJobs(world);tickJobs(world)
  assert.ok(measured(b.jobs,step.trace))
  assert.ok(!b.seaPrizes?.[step.trace])
 }
})
test('A rune cut at the shipyard stays with the registered hull through the haul, a save on the blocks and departure',()=>{
 const world=new World(),p=member(world,'Wheel'),s=p.ship
 p.atYard=true;p.shipless=false;p.travel=null
 p.jobs.orders.wakewrights.standing=13
 const cut=(key,rev)=>world.action(p,{type:'navy',op:'rune',key,rev,uid:s.uid})
 const rev=s.rev
 cut('tell',rev);cut('even',rev)
 assert.equal(s.rune,'tell')
 p.atYard=false
 here(world,p,haulPost)
 world.action(p,{type:'fleet',op:'send',uid:s.uid,blocks:true})
 assert.ok(onStocks(s))
 const copy=new World(JSON.parse(JSON.stringify(world.save()))),r=copy.add('Wheel','Wheel')
 assert.ok(onStocks(r.ship))
 assert.equal(r.ship.uid,s.uid);assert.equal(r.ship.rune,'tell')
 helm(r);copy.action(r,{type:'navy',op:'depart',rev:r.ship.rev})
 assert.ok(r.ship.active&&!onStocks(r.ship))
 assert.equal(r.ship.uid,s.uid)
})
test('Twenty-one jobs from the penny to the catch, including the second trial on a reloaded lake',()=>{
 const world=new World(),p=member(world,'Keeper'),{w}=world
 w.time=610;w.yearStart=yearStartFor(w.time,7,9)
 play(world,p,0);prove(world,p,0);prove(world,p,0,false,true)
 assert.equal(p.ship.officers.bosun.origin,'Long Slip')
 const old=structuredClone(w.province.jobs.changes)
 const later=new World(JSON.parse(JSON.stringify(world.save()))),b=member(later,'New')
 assert.equal(sundayAt(later.w.time,later.w).x,slip.x+outer)
 b.seaPrizes={night:true,queen:true,match:true,tongs:true,warden:true}
 play(later,b,1,true);prove(later,b,1,true);prove(later,b,1,true,true)
 assert.equal(b.jobs.done['sunday.launch'].e,'hands')
 assert.equal(old['sunday.launch'].end,'pennies')
 assert.ok(later.w.province.sites.state['long-slip.pennies'])
 assert.ok(later.w.province.sites.state['long-slip.hands'])
 const morning=villagePoses(siteById.get('long-slip'),{...later.w,time:220})
 assert.equal(morning.get('kee').pose,'angle')
 assert.match(morning.get('may').act,/household/)
 assert.deepEqual(later.w.province.jobs.changes,old)
})
test('A winter launch uses both sleds and returns on runners without a prize',()=>{
 const world=new World(),p=member(world,'Runners'),{w}=world
 w.time=610;w.yearStart=yearStartFor(w.time,1,9);iceClock(world.atlas,w,plot)
 play(world,p,1);prove(world,p,1);prove(world,p,1,false,true)
 assert.ok(!p.seaPrizes&&!p.ship.relics)
 assert.equal(p.jobs.done['sunday.launch'].routes[7],'ice')
 w.time+=2;iceClock(world.atlas,w,plot)
 // Even when the launch cuts a lead, the east quay is reachable on foot.
 for(let x=27;x<=120;x+=2)assert.ok(bearingIce(world.atlas,slip.x+x,slip.z+60))
 for(const x of [outer,slip.axis])for(let z=108;z<=158;z+=5)assert.ok(!bearingIce(world.atlas,slip.x+x,slip.z+z))
})
test('A save in the turn carries both hands on the same deck, then an unattended ship comes home',()=>{
 const world=new World(),{w}=world,state=w.province.sites.state
 state[planks]=true;state[passage]={gate:640,off:670,helm:690,angle:1.5}
 w.time=692
 for(const x of [1,3]){
  const p=member(world,'Deck'+x),pose=sundayAt(w.time,w)
  here(world,p,{...movingToWorld(x,8,pose),y:deckY+pose.y})
  assert.ok(carryOnMovingSite(p.travel,w.time,state))
 }
 const later=new World(JSON.parse(JSON.stringify(world.save())))
 later.w.time+=6
 for(const x of [1,3]){
  const p=later.add('Deck'+x,'Deck'+x),q=movingToWorld(x,8,sundayAt(later.w.time,later.w))
  assert.equal(p.travel.rideSite.id,'sunday')
  assert.ok(Math.hypot(p.travel.x-q.x,p.travel.z-q.z)<1e-6)
 }
 assert.equal(sundayAt(900,later.w).x,slip.x+outer)
})
test('Carpenters tend a marked hull under fire only after the shipwright signs on',()=>{
 const world=new World(),p=member(world,'Mend'),{w}=world,s=p.ship
 p.shipless=false;p.travel=null;p.atYard=false
 w.time=710;w.yearStart=yearStartFor(w.time,7,9)
 Object.assign(s,{x:slip.x-10,z:slip.z+179,active:true,hp:34,hitAt:w.time,order:'pump',anchor:true,grace:1e6,rune:'tell'})
 p.jobs.orders.wakewrights.standing=19
 tickNavy(world)
 assert.equal(s.hp,34)
 p.jobs.orders.wakewrights.standing++
 tickNavy(world)
 assert.ok(s.hp>34)
})
test('The stern hand takes a shipmate at the wheel out with them. A third member on shore still gets a launch',()=>{
 const world=new World(),{w}=world,id='sunday.launch',state=w.province.sites.state
 const a=member(world,'Stern'),b=member(world,'Wheel'),c=member(world,'Ashore')
 w.time=720;w.yearStart=yearStartFor(w.time,7,9)
 state[planks]=true
 w.clans=[{id:++w.serial,name:'Three hands',lead:a.id,with:[a.id,b.id,c.id],asked:[]}]
 for(const p of [a,b,c]){
  p.jobs.orders.wakewrights.standing=20
  p.jobs.open[id]={s:2,b:[]}
  here(world,p,{x:slip.x+slip.axis,y:deckY,z:slip.z+slip.mid+(p===a?-20:8)})
  if(p!==c)assert.ok(carryOnMovingSite(p.travel,w.time,state))
 }
 here(world,c,{x:slip.x-22,z:slip.z+51,y:1.1})
 act(world,a,id,'step')
 assert.equal(b.jobs.open[id].s,3)
 assert.equal(c.jobs.open[id].s,2)
 const off=state[passage].off
 act(world,b,id,'step')
 assert.equal(b.jobs.open[id].s,3)
 for(let j=0;j<200;j++){
  w.time+=.1
  for(const p of [a,b])assert.ok(carryOnMovingSite(p.travel,w.time,state))
 }
 act(world,b,id,'step')
 assert.equal(a.jobs.open[id].s,4)
 assert.equal(state[passage].off,off)
 assert.equal(c.jobs.open[id].s,2)
})

test('Launch Sunday starts at the stern and lands an invited hand on the moving ship',async()=>{
 const {buildStart,starts,placePlayer}=await import('../server/starts.js')
 const point=starts.get('sunday'),world=buildStart(point,[{key:'rowan',name:'Rowan'}]),{w}=world
 const id='sunday.launch',state=w.province.sites.state
 const a=world.add('rowan','Rowan')
 assert.equal(hullStage(w),20)
 assert.equal(a.travel.rideSite.id,'sunday')
 act(world,a,id,'step')
 assert.equal(a.jobs.open[id].s,3)
 const off=state[passage].off
 w.time+=12
 const b=world.add('iris','Iris')
 placePlayer(world,b,1,point)
 assert.equal(b.travel.rideSite.id,'sunday')
 assert.ok(b.travel.z>a.travel.z+15)
 act(world,b,id,'step')
 assert.equal(b.jobs.open[id].s,3)
 assert.equal(state[passage].off,off)
})

test('A hand reading the log rides the whole vertical drop and the return to the quay',()=>{
 const state={[planks]:true,[passage]:{off:700,gate:696}}
 const q={x:slip.x+slip.axis,z:slip.z+slip.mid-20,y:deckY,yaw:0}
 assert.ok(carryOnMovingSite(q,700,state))
 for(const t of [720,890]){
  assert.ok(carryOnMovingSite(q,t,state))
  const pose=sundayAt(t,{province:{sites:{state}}})
  assert.equal(q.y,deckY+pose.y)
  assert.equal(q.z,pose.z-20)
  assert.equal(q.x,pose.x)
 }
})
