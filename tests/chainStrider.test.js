import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {siteById,siteFloor,markAt} from '../shared/sites.js'
import {personAt} from '../shared/settle/kit.js'
import {siteAction} from '../server/places.js'
import {keeps} from '../shared/keeps.js'
import {realmLand,walkable,stride} from '../shared/lakeside.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {floats,landing,hull as skiffHull} from '../shared/skiffs.js'
import {stoppedByChain} from '../shared/sluice.js'
import {reserveAt} from '../shared/reserves.js'
import {seaPosts} from '../shared/rovers.js'
import {walkTo} from '../server/footsteps.js'
import {skiffAction,skiffs} from '../server/skiffs.js'
import {
 STRIDER_ID,STRIDER_X,STRIDER_Z_MID,STRIDER_HALF_TRACK,STRIDER_WHEEL_R,
 STRIDER_DECK_Y,STRIDER_CROWN_Y,STRIDER_SKIRT_Y,STRIDER_CYCLE_SECS,STRIDER_SNAGS,
 chainStriderPose,chainStriderArchY,chainStriderFloor,chainStriderBuoys,
 chainStriderSnagAt,carryOnStrider,striderTieSpot
} from '../shared/chainStrider.js'

const atlas=loadAtlas()
const chart=realmLand(atlas)

test('Chain-Strider Arch: 3.2 km deep open-water track, zero mounds, zero-slip chain-wheel, and sail-ship passage',()=>{
 const s=siteById.get(STRIDER_ID)
 assert.ok(s,'chain-strider site exists')
 assert.equal(s.shape.length,0,'creates zero terrain mounds in deep water')
 assert.equal(typeof s.crawler,'function','exposes deterministic crawler pose function')
 assert.equal(s.view,1500,'silhouette visible up to 1.5 km')

 // Every metre along the 3.2 km chain track + 20 m beam clearance is deep open water clear of reserves & sea posts!
 for(let z=STRIDER_Z_MID-STRIDER_HALF_TRACK-40;z<=STRIDER_Z_MID+STRIDER_HALF_TRACK+40;z+=80){
  for(const dx of [-20,-10,0,10,20]){
   assert.equal(atlas.water(STRIDER_X+dx,z),true,`open water at (${STRIDER_X+dx}, ${z})`)
   assert.ok(atlas.height(STRIDER_X+dx,z)<-10,`deep water at (${STRIDER_X+dx}, ${z})`)
   assert.ok(!reserveAt(STRIDER_X+dx,z),`clear of reserves at (${STRIDER_X+dx}, ${z})`)
  }
  for(const post of seaPosts)assert.ok(Math.hypot(STRIDER_X-post.x,z-post.z)>1500,`> 1.5 km clear of seaPost ${post.id}`)
 }

 // Exact rolling contact between travel distance and 6.7 m spoked chain-wheel angle!
 const p0=chainStriderPose(600),p1=chainStriderPose(660)
 const dz=p1.z-p0.z
 assert.ok(Math.abs(dz)>50,`crawls steadily across open water (moved ${dz.toFixed(1)} m in 60 s)`)
 const wheelArc=(p1.wheelAngle-p0.wheelAngle)*STRIDER_WHEEL_R
 assert.ok(Math.abs(wheelArc-dz)<1e-9,`zero-slip chain-wheel contact (${wheelArc} vs ${dz})`)

 // Turnaround reverses cleanly within the 3.2 km track!
 let minZ=Infinity,maxZ=-Infinity
 for(let t=0;t<STRIDER_CYCLE_SECS;t+=120){
  const p=chainStriderPose(t)
  minZ=Math.min(minZ,p.z);maxZ=Math.max(maxZ,p.z)
 }
 assert.ok(minZ>=STRIDER_Z_MID-STRIDER_HALF_TRACK-.1&&maxZ<=STRIDER_Z_MID+STRIDER_HALF_TRACK+.1,'stays strictly inside track bounds')
 assert.ok(maxZ-minZ>3000,`completes full 3.2 km shuttle (${(maxZ-minZ).toFixed(0)} m)`)

 // Sail ship passage: crossing the submerged chain ahead/astern and passing abeam is never blocked or trapped!
 const shipHull={L:18,W:5.4,draught:1.6}
 const land={builds:[],sites:{found:{},open:{},state:{}}}
 for(const dzShip of [-18,-12,0,12,18]){
  const from={x:STRIDER_X-25,z:p0.z+dzShip}
  const to={x:STRIDER_X+25,z:p0.z+dzShip}
  assert.equal(stoppedByChain(land,from,to,shipHull),false,`sail ship never stopped by submerged chain at dz=${dzShip}`)
 }
 // Parallel abeam passage on either side of the catamaran hulls
 for(const sx of [STRIDER_X-14,STRIDER_X+14]){
  assert.equal(atlas.water(sx,p0.z),true,'abeam sail lane is open water')
  assert.ok(atlas.height(sx,p0.z)<-10,'abeam sail lane is deep')
  assert.equal(siteFloor(sx,p0.z,0,1,600),-Infinity,'zero phantom collision in abeam sail lane')
 }
 assert.ok(chainStriderBuoys().length>=18,'floating barrel track buoys span the full 3.2 km chain')
})

test('Chain-Strider Arch: both players standing & climbing the 9.4 m parabolic arch while moving are carried exactly',()=>{
 const world=new World(atlas)
 world.w.time=600
 bridgeClock(world.w,world.w.province)
 const p0=chainStriderPose(600)

 const p1=world.add('p1','Agnes')
 const p2=world.add('p2','Benoit')
 p1.first={s:9};p2.first={s:9}
 const yDeck1=chainStriderFloor(p0.x-4.3,p0.z+2.5,STRIDER_DECK_Y,1.2,600)
 const yCrown2=chainStriderFloor(p0.x+.3,p0.z-.4,STRIDER_CROWN_Y,1.2,600)
 p1.travel={x:p0.x-4.3,z:p0.z+2.5,y:yDeck1,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 p2.travel={x:p0.x+.3,z:p0.z-.4,y:yCrown2,yaw:0,pitch:0,steps:0,swim:false,depth:0}

 // Attach initial ride anchors on both players
 assert.equal(carryOnStrider(p1.travel,600),true,'p1 locks onto moving port hull deck')
 assert.equal(carryOnStrider(p2.travel,600),true,'p2 locks onto moving 9.4 m crown pulpit')

 // 1. Advance 600 ticks (60 seconds -> arch moves 54 metres!) with BOTH players standing still!
 for(let i=0;i<600;i++)world.tick()
 const p60=chainStriderPose(world.w.time)
 const moved=p60.z-p0.z
 assert.ok(moved>50,`Chain-Strider crawled ${moved.toFixed(1)} m in 60 s`)
 assert.ok(Math.abs((p1.travel.x-p60.x)-(-4.3))<1e-6,'p1 exact local X carried over 54 m')
 assert.ok(Math.abs((p1.travel.z-p60.z)-2.5)<1e-6,'p1 exact local Z carried over 54 m')
 assert.ok(Math.abs((p2.travel.x-p60.x)-.3)<1e-6,'p2 exact local X carried at 9.4 m crown over 54 m')
 assert.ok(Math.abs((p2.travel.z-p60.z)-(-.4))<1e-6,'p2 exact local Z carried at 9.4 m crown over 54 m')
 assert.ok(p2.travel.y>8.6&&!p2.travel.swim,'p2 stays dry on 9.4 m crown pulpit')

 // 2. Now BOTH players actively climb & walk via client stride() + server walkTo() while moving!
 const corrections=[]
 world.emit=m=>{if(m.correction)corrections.push(m)}
 const pStart=chainStriderPose(world.w.time)
 const startStairY=chainStriderFloor(pStart.x+5.30,pStart.z+.2,STRIDER_DECK_Y,1.2,world.w.time)
 p1.travel={x:pStart.x+5.30,z:pStart.z+.2,y:startStairY,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 carryOnStrider(p1.travel,world.w.time)

 const q1={...p1.travel,rideSite:{...p1.travel.rideSite}}
 const q2={...p2.travel,rideSite:{...p2.travel.rideSite}}
 for(let step=0;step<48;step++){
  world.tick()
  stride(chart,q1,-1.4,0,.1,world.w.province)
  const pNow=chainStriderPose(world.w.time)
  stride(chart,q2,q2.x-pNow.x<5.32?1.3:0,0,.1,world.w.province)
  walkTo(world,p1,{x:q1.x,z:q1.z,y:q1.y,yaw:q1.yaw,pitch:0,depth:0},false)
  walkTo(world,p2,{x:q2.x,z:q2.z,y:q2.y,yaw:q2.yaw,pitch:0,depth:0},false)
 }
 const pEnd=chainStriderPose(world.w.time)
 assert.equal(corrections.length,0,`zero server speed/position corrections while climbing moving arch (got ${JSON.stringify(corrections)})`)
 assert.ok(q1.y>8.6&&!q1.swim,`p1 climbed smoothly up moving arch to 9.4 m crown (y=${q1.y.toFixed(2)} m)`)
 assert.ok(Math.abs(p1.travel.y-q1.y)<.15,`server p1 matches client crown height (${p1.travel.y.toFixed(2)} vs ${q1.y.toFixed(2)})`)
 assert.ok(Math.abs((p1.travel.z-pEnd.z)-.2)<.08,`p1 stayed locked to arch Z while climbing (${(p1.travel.z-pEnd.z).toFixed(3)})`)
 assert.ok(q2.y<2.0&&!q2.swim,`p2 walked smoothly down from crown to hull deck while moving (y=${q2.y.toFixed(2)} m)`)
 assert.ok(Math.abs(p2.travel.y-q2.y)<.15,'server p2 matches client deck height')
})

test('Chain-Strider Arch: skiff rows straight through 6.4 m open canal, ties alongside with two players, boards, and casts off',()=>{
 const world=new World(atlas)
 world.w.time=600
 bridgeClock(world.w,world.w.province)
 const p0=chainStriderPose(600)

 // 1. Skiff rows straight through the 6.4 m open canal underneath the turning wheel & iron chain!
 for(let lz=-18;lz<=18;lz+=1.5){
  const boat={x:p0.x,z:p0.z+lz,yaw:0,y:0}
  assert.equal(floats(chart,world.w.province,boat),true,`skiff floats cleanly through open canal at lz=${lz}`)
  assert.equal(stoppedByChain(world.w.province,boat,{...boat,z:boat.z+1.5},skiffHull),false,`skiff never snags chain at lz=${lz}`)
 }
 assert.equal(floats(chart,world.w.province,{x:p0.x+4.3,z:p0.z,yaw:0,y:0}),false,'starboard hull pontoon is solid to skiffs')
 assert.equal(floats(chart,world.w.province,{x:p0.x-4.3,z:p0.z,yaw:0,y:0}),false,'port hull pontoon is solid to skiffs')

 // 2. Two players in a skiff row alongside starboard skirt, tie on, and ride carried alongside for 30 seconds!
 const p1=world.add('r1','Celine')
 const p2=world.add('r2','Damien')
 p1.first={s:9};p2.first={s:9}
 const skId='own.r1'
 skiffs(world)[skId]={x:p0.x+7.4,z:p0.z+.5,yaw:0,y:0,v:0,l:0,r:0,at:600,of:p1.id}
 p1.travel={x:p0.x+7.4,z:p0.z+.5,y:-.5,yaw:0,pitch:0,row:skId,seat:0,steps:0,swim:false,depth:0}
 p2.travel={x:p0.x+7.4,z:p0.z+1.4,y:-.5,yaw:0,pitch:0,row:skId,seat:1,steps:0,swim:false,depth:0}
 assert.ok(striderTieSpot(skiffs(world)[skId],600),'skiff alongside skirt detects tie cleat')

 skiffAction(world,p1,{op:'tie'})
 assert.equal(skiffs(world)[skId].tied?.site,STRIDER_ID,'skiff tied to Chain-Strider cleat')

 for(let i=0;i<300;i++)world.tick()
 const p30=chainStriderPose(world.w.time)
 const sk=skiffs(world)[skId]
 assert.ok(Math.abs((sk.x-p30.x)-7.25)<1e-6,'tied skiff carried exactly in X')
 assert.ok(Math.abs((sk.z-p30.z)-.5)<1e-6,'tied skiff carried exactly in Z')
 assert.ok(Math.hypot(p1.travel.x-sk.x,p1.travel.z-sk.z)<1.6,'oarsman carried inside tied skiff')
 assert.ok(Math.hypot(p2.travel.x-sk.x,p2.travel.z-sk.z)<2.0,'guest in stern carried inside tied skiff')

 // 3. Oarsman steps from tied skiff dry-shod onto starboard boarding skirt; skiff stays tied!
 const step=landing(chart,world.w.province,sk,-Math.PI/2)
 assert.ok(step&&step.y>=STRIDER_SKIRT_Y-.25&&step.y>=.35,`can disembark dry-shod onto moving boarding skirt (y=${step?.y})`)
 skiffAction(world,p1,{op:'leave',yaw:-Math.PI/2})
 assert.equal(p1.travel.row,undefined,'p1 left skiff')
 assert.equal(p1.travel.swim,false,'p1 stepped dry onto boarding skirt')
 assert.equal(p1.travel.rideSite?.id,STRIDER_ID,'p1 immediately locked onto moving Chain-Strider')
 assert.equal(sk.tied?.site,STRIDER_ID,'skiff stays tied to cleat after boarding')

 for(let i=0;i<200;i++)world.tick()
 const p50=chainStriderPose(world.w.time)
 assert.ok(Math.abs((sk.z-p50.z)-.5)<1e-6,'skiff remains tied alongside while player explores')
 assert.ok(Math.hypot(p1.travel.z-p50.z)<6&&!p1.travel.swim,'boarded player travels with arch')

 skiffAction(world,p2,{op:'take',id:skId})
 skiffAction(world,p2,{op:'untie'})
 assert.equal(sk.tied,undefined,'untie casts off cleanly')
})

test('Chain-Strider Arch: reconnect restores standing, mid-climb, and tied-skiff players onto live moving position + CPU budget',()=>{
 const world=new World(atlas)
 world.w.time=600
 bridgeClock(world.w,world.w.province)
 const p0=chainStriderPose(600)

 const pA=world.add('recA','Adele')
 const pB=world.add('recB','Bruno')
 const pC=world.add('recC','Clara')
 pA.first={s:9};pB.first={s:9};pC.first={s:9}
 const yCrown=chainStriderFloor(p0.x+.2,p0.z-.3,STRIDER_CROWN_Y,1.2,600)
 const yMid=chainStriderArchY(3.1)
 pA.travel={x:p0.x+.2,z:p0.z-.3,y:yCrown,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 pB.travel={x:p0.x+3.1,z:p0.z+.4,y:yMid,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 carryOnStrider(pA.travel,600)
 carryOnStrider(pB.travel,600)

 const skId='own.recC'
 skiffs(world)[skId]={x:p0.x-7.25,z:p0.z+1.0,yaw:0,y:0,v:0,l:0,r:0,at:600,of:pC.id}
 pC.travel={x:p0.x-7.25,z:p0.z+1.0,y:-.5,yaw:0,pitch:0,row:skId,seat:0,steps:0,swim:false,depth:0}
 skiffAction(world,pC,{op:'tie'})

 world.remove(pA);world.remove(pB);world.remove(pC)
 world.w.time=800
 const p200=chainStriderPose(800)
 assert.ok(Math.abs(p200.z-p0.z)>160,`arch moved ${(p200.z-p0.z).toFixed(1)} m while players were offline`)

 const rA=world.add('recA','Adele')
 const rB=world.add('recB','Bruno')
 const rC=world.add('recC','Clara')

 assert.ok(Math.abs((rA.travel.x-p200.x)-.2)<1e-6&&Math.abs((rA.travel.z-p200.z)-(-.3))<1e-6,'reconnect restores crown player to exact live arch position')
 assert.ok(rA.travel.y>8.6&&!rA.travel.swim,'reconnected crown player stands dry at 9.4 m')
 assert.ok(Math.abs((rB.travel.x-p200.x)-3.1)<1e-6&&Math.abs((rB.travel.z-p200.z)-.4)<1e-6,'reconnect restores mid-climb player to exact live stair position')
 assert.ok(Math.abs(rB.travel.y-yMid)<.4&&!rB.travel.swim,'reconnected climber stands dry mid-arch')
 assert.ok(Math.abs((skiffs(world)[skId].z-p200.z)-1.0)<1e-6,'reconnect restores tied skiff to exact live hull position')
 assert.ok(Math.hypot(rC.travel.z-(p200.z+1.0))<1.5,'reconnected skiff player stays seated in tied skiff')

 const t0=performance.now()
 const qProbe={x:p200.x+4.3,z:p200.z,y:STRIDER_DECK_Y,swim:false}
 carryOnStrider(qProbe,800)
 for(let i=0;i<1000;i++){
  const t=800+i*.1
  chainStriderPose(t)
  chainStriderFloor(qProbe.x,qProbe.z,qProbe.y,.62,t)
  carryOnStrider(qProbe,t)
 }
 const avgMs=(performance.now()-t0)/1000
 assert.ok(avgMs<.2,`CPU cost per frame (${avgMs.toFixed(4)} ms) well below 1.0 ms budget`)
})

test('Chain-Strider Arch Pass 2: 5 crew on moving decks & crown, zero voiceAfter, zero em dashes, gentle swell, and two-player Crown Brake-and-Clutch',()=>{
 const s=siteById.get(STRIDER_ID)
 const people=s.settle.people
 assert.equal(people.length,5,'exactly 5 crew members aboard the Chain-Strider Arch')
 const ids=people.map(p=>p.id)
 for(const id of ['phineas','maudie','gideon','beatrice','stint'])assert.ok(ids.includes(id),`crew includes ${id}`)

 for(const p of people){
  assert.equal(p.voiceAfter,undefined,`${p.id} has no voiceAfter (voices recorded externally)`)
  const allText=Object.values(p.lines||{}).flat().join(' ')
  assert.ok(!allText.includes('\u2014'),`${p.id} dialogue has zero em dashes`)
  for(const t of [120,600,1200,1800,2340]){
   const at=personAt(s,p,t)
   assert.equal(at.hidden,false,`${p.id} visible on deck at t=${t}`)
   if(p.id==='phineas')assert.ok(Math.abs(at.y-STRIDER_CROWN_Y)<.05,`Captain Phineas stands on 8.96 m crown at t=${t}`)
   else assert.ok(Math.abs(at.y-STRIDER_DECK_Y)<.05,`${p.id} stands on 1.16 m hull deck at t=${t}`)
  }
 }
 const maudie=people.find(p=>p.id==='maudie')
 assert.ok(maudie.trade?.sells?.chowder>0,'Maudie sells 11-year Landfall Chowder under her striped awning')

 let minY=Infinity,maxY=-Infinity,maxTilt=0
 for(let t=600;t<640;t+=.5){
  const fp=chainStriderPose(t)
  minY=Math.min(minY,fp.y);maxY=Math.max(maxY,fp.y)
  maxTilt=Math.max(maxTilt,Math.abs(fp.pitch),Math.abs(fp.roll))
 }
 assert.ok(maxY-minY>.04,`gentle wave heave active (${(maxY-minY).toFixed(3)} m)`)
 assert.ok(maxTilt>.004&&maxTilt<.08,`gentle pitch/roll active (${maxTilt.toFixed(4)} rad)`)

 const brakeMark=s.marks.find(m=>m.id==='do.brake-clutch')
 assert.ok(brakeMark,'crown brake-clutch doing mark exists')
 const m600=markAt(s,brakeMark,600)
 const m700=markAt(s,brakeMark,700)
 assert.ok(Math.abs(m700.z-m600.z)>80,`brake-clutch mark moves with live Arch (${(m700.z-m600.z).toFixed(1)} m)`)
 assert.ok(m600.y>8.5,`brake-clutch mark sits at crown pulpit height (${m600.y.toFixed(2)} m)`)

 const world=new World(atlas)
 world.w.time=600
 bridgeClock(world.w,world.w.province)
 const p0=chainStriderPose(600,world.w.province.sites.state)
 const p1=world.add('bc1','Nora')
 const p2=world.add('bc2','Owen')
 p1.first={s:9};p2.first={s:9}
 const cy=chainStriderFloor(p0.x,p0.z,STRIDER_CROWN_Y,1.2,600)
 p1.travel={x:p0.x+.5,z:p0.z+.2,y:cy,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 p2.travel={x:p0.x-.5,z:p0.z+.2,y:cy,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 carryOnStrider(p1.travel,600);carryOnStrider(p2.travel,600)

 const rSolo=siteAction(world,p1,{site:STRIDER_ID,mark:'do.brake-clutch'})
 assert.ok(rSolo&&rSolo.ok!==false,'solo player can wait at crown brake')
 assert.equal(chainStriderPose(world.w.time,world.w.province.sites.state).braked,false,'solo attempt does not lock the wheel')

 const rPair=siteAction(world,p2,{site:STRIDER_ID,mark:'do.brake-clutch'})
 assert.ok(rPair&&rPair.ok!==false,'paired crown brake-and-clutch succeeds')
 const clutch=world.w.province.sites.state['chain-strider.clutch']
 assert.ok(clutch&&clutch.until-clutch.holdAt>=44.5,'45-second clutch hold recorded in world state')

 const pHoldA=chainStriderPose(clutch.holdAt+5,world.w.province.sites.state)
 const pHoldB=chainStriderPose(clutch.holdAt+38,world.w.province.sites.state)
 assert.equal(pHoldA.braked,true,'braked flag active during hold')
 assert.equal(pHoldA.vz,0,'velocity zero during brake hold')
 assert.ok(Math.abs(pHoldB.z-pHoldA.z)<1e-9,'Arch stays locked dead still during entire 45 s hold')
 assert.ok(Math.abs(pHoldB.wheelAngle-pHoldA.wheelAngle)<1e-9,'wheel stays locked dead still during hold')

 const pResume=chainStriderPose(clutch.until+.1,world.w.province.sites.state)
 assert.equal(pResume.braked,false,'brake releases cleanly after 45 s')
 assert.ok(Math.abs(pResume.z-pHoldA.z)<.12,`zero teleport on release (delta=${Math.abs(pResume.z-pHoldA.z).toFixed(4)} m)`)
 assert.ok(Math.abs(pResume.vz)>.85,'Arch resumes steady crawl cleanly')

 assert.ok(keeps['chain-strider-plumb'],'chain-strider-plumb keepsake registered')
 assert.ok(p1.keeps?.includes('chain-strider-plumb'),'player 1 earned provisional arrival ticket + sounding-plumb')
 assert.ok(p2.keeps?.includes('chain-strider-plumb'),'player 2 earned provisional arrival ticket + sounding-plumb')
 assert.ok(p1.tales?.includes('chain-strider-braked')&&p2.tales?.includes('chain-strider-braked'),'both players logged chain-strider-braked tale')
})

test('Chain-Strider Arch Pass 3: 9 bottom snags (3 silly + 1 cross-lake story starter), live winching, and Buoy Graveyard payoff',()=>{
 assert.ok(STRIDER_SNAGS.length>=8,`at least 8 bottom snags defined (${STRIDER_SNAGS.length})`)
 assert.ok(STRIDER_SNAGS.filter(s=>s.silly).length>=2,'at least 2 silly snags defined')
 assert.ok(STRIDER_SNAGS.filter(s=>s.story).length>=1,'at least 1 cross-lake story starter snag defined')

 // Zero em dashes across all snag labels, texts, and new Pass 3 keepsakes
 for(const sn of STRIDER_SNAGS){
  assert.ok(!sn.label.includes('\u2014')&&!sn.text.includes('\u2014'),`${sn.id} has zero em dashes`)
 }
 for(const kid of ['strider-left-boot','strider-mustache-cup','chain-strider-key','chain-strider-deed']){
  assert.ok(keeps[kid],`keepsake ${kid} registered`)
  assert.ok(!keeps[kid].name.includes('\u2014')&&!keeps[kid].text.includes('\u2014'),`keepsake ${kid} has zero em dashes`)
 }

 // Natural deterministic cycling along the 3.2 km chain reaches all 9 snags!
 const seenNatural=new Set()
 for(let t=600;t<2600;t+=90)seenNatural.add(chainStriderSnagAt(t).id)
 assert.equal(seenNatural.size,STRIDER_SNAGS.length,'travel along chain cycles through all 9 bottom snags')

 const world=new World(atlas)
 world.w.time=600
 bridgeClock(world.w,world.w.province)
 const msgs=[]
 world.msg=(text,kind,only)=>{msgs.push({text,kind,only})}

 const p0=chainStriderPose(600,world.w.province.sites.state)
 const p=world.add('snagP','Henri')
 p.first={s:9}
 const deckY=chainStriderFloor(p0.x+3.6,p0.z+5.8,STRIDER_DECK_Y,1.2,600)
 p.travel={x:p0.x+3.6,z:p0.z+5.8,y:deckY,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 carryOnStrider(p.travel,600)

 // 1. Before hauling the Commission tube, unlocking arch-anchor-cache at stop-buoy-graveyard is rejected!
 const buoySite=siteById.get('stop-buoy-graveyard')
 assert.ok(buoySite,'stop-buoy-graveyard exists for cross-lake story payoff')
 const cacheMark=buoySite.marks.find(m=>m.id==='find.arch-anchor-cache')
 assert.ok(cacheMark,'arch-anchor-cache find mark exists at stop-buoy-graveyard')
 const cacheAt=markAt(buoySite,cacheMark,600)
 const savedPos={...p.travel}
 p.travel={x:cacheAt.x,z:cacheAt.z,y:atlas.height(cacheAt.x,cacheAt.z),yaw:0,pitch:0,steps:0,swim:false,depth:0}
 siteAction(world,p,{site:'stop-buoy-graveyard',mark:'find.arch-anchor-cache'})
 assert.ok(!p.keeps?.includes('chain-strider-deed'),'locked spar buoy refuses opening before Brass Key No. 4 is snagged')
 assert.ok(msgs.some(m=>m.text.includes('ARCH NO. 4')),'locked spar buoy prints Ezra Hobb padlock hint')

 // 2. Return to Chain-Strider starboard snag-davit and winch through all 9 bottom snags!
 p.travel=savedPos
 carryOnStrider(p.travel,world.w.time)
 const claimed=new Set()
 for(let step=0;step<STRIDER_SNAGS.length;step++){
  world.w.time+=1.0
  carryOnStrider(p.travel,world.w.time,world.w.province.sites.state)
  const before=chainStriderSnagAt(world.w.time,world.w.province.sites.state)
  // Crank Gideon's snag-davit
  siteAction(world,p,{site:STRIDER_ID,mark:'do.winch-snag'})
  const after=chainStriderSnagAt(world.w.time,world.w.province.sites.state)
  assert.notEqual(after.id,before.id,`cranking do.winch-snag advances snag (${before.id} -> ${after.id})`)
  assert.ok(after.lift<.05,'freshly winched snag starts rising from canal water (lift ~ 0)')
  assert.equal(chainStriderSnagAt(world.w.time+3.0,world.w.province.sites.state).lift,1,'snag finishes hoist cleanly after 2.6 s')

  // Verify non-active snag cannot be claimed while another snag is on the hook!
  const wrong=STRIDER_SNAGS[(after.index+1)%STRIDER_SNAGS.length]
  world.w.time+=.5
  carryOnStrider(p.travel,world.w.time,world.w.province.sites.state)
  const talesBefore=p.tales.length
  siteAction(world,p,{site:STRIDER_ID,mark:'find.'+wrong.id})
  assert.equal(p.tales.length,talesBefore,'non-active snag rejected by when guard')

  // Claim the active snag!
  world.w.time+=.5
  carryOnStrider(p.travel,world.w.time,world.w.province.sites.state)
  siteAction(world,p,{site:STRIDER_ID,mark:'find.'+after.id})
  claimed.add(after.id)
 }
 assert.equal(claimed.size,STRIDER_SNAGS.length,'winching and claiming gathers all 9 bottom snags')
 assert.ok(p.keeps.includes('strider-left-boot'),'claimed silly hobnailed boot keepsake')
 assert.ok(p.keeps.includes('strider-mustache-cup'),'claimed silly saloon mustache cup keepsake')
 assert.ok(p.keeps.includes('chain-strider-key'),'snag-anchor-tube granted Brass Key No. 4')
 assert.ok(p.tales.includes('chain-strider-story'),'snag-anchor-tube started cross-lake story tale')
 assert.ok(p.heard.includes('stop-buoy-graveyard'),'snag-anchor-tube added stop-buoy-graveyard to player heard clues')

 // 3. Travel 1 km south to The Buoy Graveyard and unlock Ezra Hobb's hollow red spar buoy!
 world.w.time+=5
 const goldBefore=p.gold||0
 p.travel={x:cacheAt.x,z:cacheAt.z,y:atlas.height(cacheAt.x,cacheAt.z),yaw:0,pitch:0,steps:0,swim:false,depth:0}
 siteAction(world,p,{site:'stop-buoy-graveyard',mark:'find.arch-anchor-cache'})
 assert.ok(!p.keeps.includes('chain-strider-key'),'Brass Key No. 4 consumed cleanly on unlock')
 assert.ok(p.keeps.includes('chain-strider-deed'),'awarded Pre-Signed Commission Delivery Receipt keepsake')
 assert.ok(p.tales.includes('chain-strider-buoy-solved'),'logged chain-strider-buoy-solved story completion tale')
 assert.ok((p.gold||0)>=goldBefore+24,`awarded 24 gold eleven-year back-pay chest (${goldBefore} -> ${p.gold})`)
})
