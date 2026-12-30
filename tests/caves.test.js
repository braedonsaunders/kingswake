import {shoreGrid} from '../src/shoreGrid.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {caves,caveById,caveMouthSpot,caveClear} from '../shared/caves/index.js'
import {survey} from '../shared/caves/stone.js'
import {mesh as buildMesh} from '../shared/caves/mesh.js'
import {hollow,caveStep,caveSafeSpot,caveRay,caveDoorSolid,caveLiftAt} from '../shared/caves/ground.js'
import {cartDepth,cartPose,liftLevels,liftY} from '../shared/caves/rails.js'
import {nearbyGround} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'
import {DAY} from '../shared/skies.js'
import {World} from '../server/world.js'
import {caveState,tickCaveEnemy,tickCaves} from '../server/caves.js'
import {carry} from '../server/marches.js'

const {abs,hypot,min,max,floor,sqrt}=Math

// Deterministic PRNG so 20,000-spot checks are reproducible.
function rng(seed){
 let s=seed>>>0
 return ()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}
}

// Fast vertical raycast against triangle soup (points, indices) inside a 2D spatial hash.
function makeMeshGrid(c){
 const {points,indices}=buildMesh(c)
 const cell=3,bins=new Map()
 const key=(ix,iz)=>`${ix},${iz}`
 for(let i=0;i<indices.length;i+=3){
  const i0=indices[i]*3,i1=indices[i+1]*3,i2=indices[i+2]*3
  const x0=points[i0],z0=points[i0+2],x1=points[i1],z1=points[i1+2],x2=points[i2],z2=points[i2+2]
  const minX=floor(min(x0,x1,x2)/cell),maxX=floor(max(x0,x1,x2)/cell)
  const minZ=floor(min(z0,z1,z2)/cell),maxZ=floor(max(z0,z1,z2)/cell)
  for(let ix=minX;ix<=maxX;ix++)for(let iz=minZ;iz<=maxZ;iz++){
   const k=key(ix,iz);let list=bins.get(k);if(!list)bins.set(k,list=[])
   list.push(i)
  }
 }
 // Return highest floor <= y and lowest ceiling >= y from actual rendered mesh triangles.
 return (lx,ly,lz)=>{
  const list=bins.get(key(floor(lx/cell),floor(lz/cell)))
  if(!list)return null
  let flo=-Infinity,cei=Infinity
  for(const i of list){
   const i0=indices[i]*3,i1=indices[i+1]*3,i2=indices[i+2]*3
   const ax=points[i0],ay=points[i0+1],az=points[i0+2]
   const bx=points[i1],by=points[i1+1],bz=points[i1+2]
   const cx=points[i2],cy=points[i2+1],cz=points[i2+2]
   // 2D barycentric test in XZ.
   const v0x=cx-ax,v0z=cz-az,v1x=bx-ax,v1z=bz-az,v2x=lx-ax,v2z=lz-az
   const d00=v0x*v0x+v0z*v0z,d01=v0x*v1x+v0z*v1z,d11=v1x*v1x+v1z*v1z
   const denom=d00*d11-d01*d01
   if(abs(denom)<1e-8)continue
   const d20=v2x*v0x+v2z*v0z,d21=v2x*v1x+v2z*v1z
   const u=(d11*d20-d01*d21)/denom,v=(d00*d21-d01*d20)/denom
   if(u<-1e-4||v<-1e-4||u+v>1+1e-4)continue
   const y=ay+u*(cy-ay)+v*(by-ay)
   // Cross product Y component determines whether triangle faces up (floor) or down (ceiling).
   const ny=(bz-az)*(cx-ax)-(bx-ax)*(cz-az)
   if(y<=ly+.25&&ny>0&&y>flo)flo=y
   if(y>=ly-.25&&ny<0&&y<cei)cei=y
  }
  return {flo,cei}
 }
}

// Walk a bot smoothly from point A to point B inside cave c using shared caveStep.
function botWalk(c,start,goal,w,opts={}){
 const p={x:c.x+start[0],y:c.y+start[1],z:c.z+start[2],cave:c.id,posture:opts.crouch?1:0,swim:false,pool:0,depth:opts.depth||0}
 const s0=hollow(p.x,p.y,p.z,1.2)
 if(!s0)return {ok:false,reason:'no start hollow',at:start}
 caveStep(p,p.x,p.z,s0,w)
 const gx=c.x+goal[0],gz=c.z+goal[2]
 const dist=hypot(gx-p.x,gz-p.z),steps=max(4,Math.ceil(dist/.35))
 for(let i=1;i<=steps;i++){
  const u=i/steps,tx=c.x+start[0]+(goal[0]-start[0])*u,tz=c.z+start[2]+(goal[2]-start[2])*u
  const s=hollow(tx,p.y,tz,1.4)
  if(!s)return {ok:false,reason:`no hollow at step ${i}/${steps} (${(tx-c.x).toFixed(1)},${(p.y-c.y).toFixed(1)},${(tz-c.z).toFixed(1)})`}
  if(!caveStep(p,tx,tz,s,w)){
   // Allow small lateral wiggle (±0.25m) around noise bumps, same as real player steering.
   let nudged=false
   for(const [ox,oz] of [[.22,0],[-.22,0],[0,.22],[0,-.22]]){
    const ns=hollow(tx+ox,p.y,tz+oz,1.4)
    if(ns&&caveStep(p,tx+ox,tz+oz,ns,w)){nudged=true;break}
   }
   if(!nudged)return {ok:false,reason:`blocked at step ${i}/${steps} (${(tx-c.x).toFixed(1)},${(p.y-c.y).toFixed(1)},${(tz-c.z).toFixed(1)})`}
  }
  assert.ok(Number.isFinite(p.y)&&p.y>c.y+c.bounds[1]-2,'never fell out of world')
 }
 return {ok:true,end:p}
}

test('server and client agree on floor and ceiling across 20,000 random spots in both caves',t=>{
 const game=new World(),atlas=game.atlas
 const rand=rng(20261229)
 let total=0,meshChecked=0,meshFloorMax=0,meshCeilMax=0
 const meshFloorErrs=[],meshCeilErrs=[]
 for(const c of caves){
  const g=survey(c)
  const [x0,y0,z0,x1,y1,z1]=c.bounds
  const meshHit=makeMeshGrid(c)
  let found=0,tries=0
  while(found<10000&&tries<500000){
   tries++
   const lx=x0+rand()*(x1-x0),ly=y0+rand()*(y1-y0),lz=z0+rand()*(z1-z0)
   const local=g.span(lx,ly,lz)
   if(!local||local.hi-local.lo<1.8)continue
   const wx=c.x+lx,wy=c.y+local.lo+.15,wz=c.z+lz
   const srv=hollow(wx,wy,wz)
   assert.ok(srv,`server hollow missing at ${c.id} (${lx.toFixed(2)},${local.lo.toFixed(2)},${lz.toFixed(2)})`)
   const clientLo=c.y+local.lo,clientHi=c.y+local.hi
   assert.ok(abs(srv.lo-clientLo)<1e-6,`floor mismatch ${srv.lo} vs ${clientLo}`)
   assert.ok(abs(srv.hi-clientHi)<1e-6,`ceiling mismatch ${srv.hi} vs ${clientHi}`)
   // Client nearbyGround agrees with server cave floor when standing inside the cave.
   const probe={x:wx,y:clientLo,z:wz,cave:c.id,posture:0}
   const lift=caveLiftAt(c,wx,clientLo,wz,game.w.province)
   const expectedGround=lift!==null?max(clientLo,lift):clientLo
   const ground=nearbyGround(atlas,probe,wx,wz,game.w.province)
   assert.ok(abs(ground-expectedGround)<1e-5,`nearbyGround mismatch ${ground} vs ${expectedGround}`)
   // Sample rendered marching-cubes mesh triangles vs SDF span at 400 interior spots per cave.
   if(found<400&&local.hi-local.lo>2.2){
    const hit=meshHit(lx,(local.lo+local.hi)*.5,lz)
    if(hit&&Number.isFinite(hit.flo)&&Number.isFinite(hit.cei)){
     // Skip spots directly over a sky shaft opening or mouth cutout where ceiling opens to sky.
     const nearSky=(c.shafts||[]).some(sh=>sh.sky&&hypot(lx-sh.x,lz-sh.z)<sh.r+1.5)
     const nearMouth=(c.mouths||[]).some(m=>hypot(lx-m.x,lz-m.z)<(m.d||4)+2.5)
     if(!nearSky&&!nearMouth){
      const fe=abs(hit.flo-local.lo),ce=abs(hit.cei-local.hi)
      meshFloorErrs.push(fe);meshCeilErrs.push(ce)
      if(fe>meshFloorMax)meshFloorMax=fe
      if(ce>meshCeilMax)meshCeilMax=ce
      meshChecked++
     }
    }
   }
   found++;total++
  }
  assert.equal(found,10000,`found 10,000 open spots in ${c.id}`)
 }
 assert.equal(total,10000*caves.length)
 meshFloorErrs.sort((a,b)=>a-b);meshCeilErrs.sort((a,b)=>a-b)
 const fP50=meshFloorErrs[floor(meshFloorErrs.length*.5)],cP50=meshCeilErrs[floor(meshCeilErrs.length*.5)]
 t.diagnostic(`20,000 spots server/client exact match (0.000m); mesh vs SDF (${meshChecked} spots): floor p50=${fP50.toFixed(3)}m, ceil p50=${cP50.toFixed(3)}m`)
 assert.ok(fP50<.05,`mesh floor p50 ${fP50.toFixed(3)}m < 5 cm`)
 assert.ok(cP50<.05,`mesh ceiling p50 ${cP50.toFixed(3)}m < 5 cm`)
})

test('bot walks every passage in both directions in Tally Lake and Copper Vein Mine',()=>{
 const game=new World(),w=game.w.province
 for(const c of caves){
  // Test with doors open for full-passage traversal (closed door blocking is tested separately below).
  const openState={...w,caves:{...(w.caves||{}),[c.id]:{doors:Object.fromEntries((c.doors||[]).map(d=>[d.id,1])),pumps:Object.fromEntries((c.pumps||[]).map(p=>[p.id,1]))}}}
  for(let pi=0;pi<(c.passages||[]).length;pi++){
   // Walk the shoulder of the haulage drift around the parked cart.
   const pts=c.id==='westbay'&&pi===1?[[0,-5,15],[1.1,-5,19],[1.1,-5,23],[0,-5,46]]:c.passages[pi].path
   const isFallSpout=(c.falls||[]).some(f=>pts.some(pt=>hypot(pt[0]-f.at[0],pt[2]-f.at[2])<3.5&&abs(pt[1]-f.at[1])<3.5))
   if(isFallSpout)continue
   for(let i=1;i<pts.length;i++){
    let a=pts[i-1],b=pts[i]
    // Pull segment endpoints slightly back from open vertical drop shafts (where floor drops 6-15 m straight down).
    const trim=(p,q)=>{const sh=(c.shafts||[]).find(o=>!o.sky&&hypot(p[0]-o.x,p[2]-o.z)<o.r+.1&&p[1]>o.y0+2);if(!sh)return p;const dx=q[0]-p[0],dz=q[2]-p[2],d=hypot(dx,dz)||1,pull=min(d*.45,sh.r+.35);return [p[0]+dx/d*pull,p[1],p[2]+dz/d*pull]}
    a=trim(a,b);b=trim(b,a)
    const fwd=botWalk(c,a,b,openState)
    assert.ok(fwd.ok,`${c.id} passage ${pi} seg ${i-1}->${i} fwd failed: ${fwd.reason}`)
    const rev=botWalk(c,b,a,openState)
    assert.ok(rev.ok,`${c.id} passage ${pi} seg ${i}->${i-1} rev failed: ${rev.reason}`)
   }
  }
 }
 // Copper Vein Mine special routes:
 const mine=caveById.get('westbay')
 // 1. Flooded Sump Gallery is swimmable/divable BEFORE pump is activated!
 const diveFwd=botWalk(mine,[-18,-11.5,50],[-18,-11.5,72],{caves:{westbay:{pumps:{}}}},{depth:1.6})
 assert.ok(diveFwd.ok,'flooded sump dive forward: '+diveFwd.reason)
 const diveRev=botWalk(mine,[-18,-11.5,72],[-18,-11.5,50],{caves:{westbay:{pumps:{}}}},{depth:1.6})
 assert.ok(diveRev.ok,'flooded sump dive reverse: '+diveRev.reason)
 // 2. Collapsed Ore Seam is SOLID before blasting, and OPEN both ways after blasting!
 const closedBlocked=botWalk(mine,[10,-11.5,72],[0,-15.0,91],{caves:{westbay:{doors:{}}}})
 assert.equal(closedBlocked.ok,false,'closed blast seam must block passage before powder blast')
 assert.ok(caveDoorSolid(mine,mine.x+3,mine.y-10,mine.z+81,{caves:{westbay:{doors:{}}}}))
 assert.equal(caveDoorSolid(mine,mine.x+3,mine.y-10,mine.z+81,{caves:{westbay:{doors:{seam:1}}}}),false)
 // 3. Winch lift supports standing player at all 3 levels (Level 1, Level 2, Level 3).
 const winch=mine.lifts[0]
 for(const ly of liftLevels(winch)){
  const st={caves:{westbay:{lifts:{winch:{y:ly,target:ly,dir:-1}}}}}
  const deck=caveLiftAt(mine,mine.x+winch.x,mine.y+ly+.1,mine.z+winch.z,st)
  assert.ok(deck!==null&&abs(deck-(mine.y+ly))<.01,`winch deck missing at level ${ly}`)
 }
})

test('mine cart, winch lift, sump pump, blast wall, bandits, reload, death safety, and 3-day respawn',()=>{
 const game=new World(),w=game.w.province
 const a=game.add('caveA','Alder'),b=game.add('caveB','Birch')
 const mine=caveById.get('westbay'),tally=caveById.get('tally')
 const act=(p,op,extra={})=>game.action(p,{type:'cave',cave:'westbay',op,...extra})
 const tick=n=>{for(let i=0;i<n;i++)game.tick()}

 // Place Alder and Birch at Level 1 haulage right by the mine cart.
 a.travel={x:mine.x,y:mine.y-5.0,z:mine.z+21.0,yaw:Math.PI,pitch:0,steps:0,cave:'westbay'}
 b.travel={x:mine.x+.6,y:mine.y-5.0,z:mine.z+21.0,yaw:Math.PI,pitch:0,steps:0,cave:'westbay'}
 tick(5)

 // Gang should spawn automatically when players enter the mine.
 const gang=()=>w.enemies.filter(e=>e.group==='cave:westbay')
 assert.equal(gang().length,6,'6 mine bandits spawned including Bramwell the Hammer')
 const boss=gang().find(e=>e.caveId==='captain')
 assert.ok(boss&&boss.danger==='hammer'&&boss.kind==='mauler'&&boss.hp===196&&boss.helm,'Bramwell the Hammer spawned with heavy hammer')

 // 1. Two players board the 2-seat mine cart (seat 0 driver/brake, seat 1 passenger) and ride down the rails!
 act(a,'cart',{id:'main'})
 act(b,'cart',{id:'main'})
 assert.equal(a.travel.cart?.seat,0,'Alder in seat 0')
 assert.equal(b.travel.cart?.seat,1,'Birch in seat 1')
 const z0=a.travel.z
 act(a,'cartInput',{fwd:1,brake:false})
 tick(40)
 assert.ok(a.travel.z>z0+10,'cart rolled down steel-rail incline')
 assert.ok(hypot(a.travel.x-b.travel.x,a.travel.z-b.travel.z)<1.5,'both riders travel together in cart')
 // Dismount places both cleanly on solid mine floor.
 act(a,'cart',{id:'main'});act(b,'cart',{id:'main'})
 assert.equal(a.travel.cart,null)
 assert.equal(b.travel.cart,null)

 // 2. Take black powder from magazine -> plant charge on blast wall -> fuse burns 3.2s -> opens wall + LOS!
 a.travel={x:mine.x-12.0,y:mine.y-5.0,z:mine.z+28.2,yaw:0,pitch:0,steps:0,cave:'westbay'}
 act(a,'thing',{id:'powder_tin'})
 assert.ok((a.goods.powder||0)>=2,'powder picked up from magazine')
 const rayA={x:mine.x+5,y:mine.y-10.2,z:mine.z+78},rayB={x:mine.x+1,y:mine.y-12.5,z:mine.z+86}
 assert.ok(caveRay(rayA,rayB,w),'closed blast wall blocks line of sight')
 a.travel={x:mine.x+4.2,y:mine.y-11.5,z:mine.z+79.5,yaw:0,pitch:0,steps:0,cave:'westbay'}
 act(a,'door',{id:'seam'})
 const st=caveState(game,'westbay')
 assert.ok(st.fuses.seam>game.w.time,'fuse burning')
 // Advance 4 seconds of ticks so fuse detonates.
 tick(45)
 assert.ok(st.doors.seam,'blast wall blown open')
 assert.equal(caveRay(rayA,rayB,w),null,'opened blast seam clears line of sight')

 // 3. Sump pump toggles draining state.
 a.travel={x:mine.x-4.5,y:mine.y-11.5,z:mine.z+59.0,yaw:0,pitch:0,steps:0,cave:'westbay'}
 act(a,'pump',{id:'sump'})
 assert.ok(st.pumps.sump>0,'sump pump running')

 // 4. Winch lift carries standing rider from Level 1 (-5.0) down to Level 2 (-11.5).
 a.travel={x:mine.x-10.0,y:mine.y-5.0,z:mine.z+46.0,yaw:0,pitch:0,steps:0,cave:'westbay'}
 act(a,'lift',{id:'winch'})
 tick(35)
 assert.ok(abs((a.travel.y-mine.y)-(-11.5))<.35,`winch carried rider to L2, got ${(a.travel.y-mine.y).toFixed(2)}`)

 // 5. Save & reload + disconnect/rejoin keeps players inside cave (or at mouth if invalid), NEVER on top of hill!
 a.travel={x:tally.x+2.0,y:tally.y-24.68,z:tally.z-44.5,yaw:0,pitch:0,steps:0,cave:'tally'}
 b.travel={x:mine.x,y:mine.y-20.5,z:mine.z+103,yaw:0,pitch:0,steps:0,cave:'westbay',cart:{cave:'westbay',id:'main',seat:0}}
 const saved=JSON.parse(JSON.stringify(game.save()))
 const reloaded=new World(saved)
 const ra=reloaded.add('caveA','Alder')
 const rb=reloaded.add('caveB','Birch')
 const hillA=reloaded.atlas.height(ra.travel.x,ra.travel.z)
 const hillB=reloaded.atlas.height(rb.travel.x,rb.travel.z)
 assert.equal(ra.travel.cave,'tally','Alder restored inside Tally Lake Cavern')
 assert.ok(ra.travel.y<hillA-5,'Alder stayed underground, not on hilltop')
 assert.equal(rb.travel.cave,'westbay','Birch restored inside Great Bottom Stope')
 assert.equal(rb.travel.cart,undefined,'rejoin clears stale cart seat cleanly')
 assert.ok(rb.travel.y<hillB-10,'Birch stayed underground, not on hilltop')
 // Invalid buried spot inside cave falls back to cave mouth, never hilltop.
 const bad=caveSafeSpot(reloaded.atlas,{x:mine.x+20,y:mine.y-18,z:mine.z+20,cave:'westbay'},reloaded.w.province)
 const mouth=caveMouthSpot(mine,reloaded.atlas)
 assert.equal(bad.cave,'')
 assert.ok(hypot(bad.x-mouth.x,bad.z-mouth.z)<.5,'invalid cave spot recovers to mouth')

 // 6. Death inside cave respawns at cave mouth (NOT on hilltop above cave!).
 ra.travel={x:mine.x,y:mine.y-20.5,z:mine.z+103,yaw:0,pitch:0,steps:0,cave:'westbay',cart:{cave:'westbay',id:'main',seat:0}}
 ra.hp=0;carry(reloaded,ra)
 assert.equal(ra.travel.cave,'','death clears cave flag')
 assert.equal(ra.travel.cart,null,'death clears cart flag')
 assert.ok(hypot(ra.travel.x-mouth.x,ra.travel.z-mouth.z)<1.2,'death in cave respawns at cave mouth')

 // 7. Clearing gang and leaving for 3+ days respawns the mine cleanly!
 for(const e of gang())e.hp=0
 a.travel={x:mine.x,y:mine.y-20.5,z:mine.z+103,yaw:0,pitch:0,steps:0,cave:'westbay'}
 tick(3)
 assert.ok(st.clearedAt>0,'mine marked cleared')
 // Move both players far away (>140 m) and advance 3.2 days.
 a.travel={x:0,y:1,z:0,yaw:0,pitch:0,steps:0,cave:''}
 b.travel={x:0,y:1,z:0,yaw:0,pitch:0,steps:0,cave:''}
 game.w.time+=DAY*3.2
 tick(3)
 assert.equal(st.clearedAt,0,'clearedAt reset after 3 days')
 assert.equal(st.doors.seam,undefined,'blast wall reset on 3-day respawn')
 assert.equal(st.pumps.sump,undefined,'sump pump reset on 3-day respawn')
 assert.equal(st.taken.strongbox,undefined,'cycle strongbox reset on 3-day respawn')
})

test('cave metadata obeys world rules (no reserves, starter lantern, no em dashes)',()=>{
 for(const c of caves){
  assert.equal(reserveAt(c.x,c.z),'',`${c.id} must not lie on a reserve`)
  assert.ok((c.mouths||[]).length>=1,`${c.id} needs at least one mouth`)
  assert.ok((c.lamps||[]).some(l=>l.take),`${c.id} needs a takeable starter lantern`)
  const blob=JSON.stringify({name:c.name,kind:c.kind,text:c.text,things:c.things,texts:c.texts,people:c.people,doors:c.doors,pumps:c.pumps})
  assert.ok(!blob.includes('—'),`${c.id} must not contain em dashes in game text`)
 }
})

test('the skirt of a terrain tile stops above the pay room and still covers ordinary seams',()=>{
 const n=64,x=-28992,z=2432,size=32,row=n+1,edge=[58*row],samples=new Float32Array((n+3)**2).fill(4.15)
 const roof=hollow(x,.45,z+29).hi
 const lower=x=>{
  const {packed}=shoreGrid(null,n,edge,{samples,x,z,size})()
  return new Float32Array(packed.buffer)[row*row*4]
 }
 assert.ok(lower(x)>roof)
 assert.ok(lower(x+320)<roof)
})

test('the turn below the mine gate is clear without clearing the woods beside it',()=>{
 const c=caveById.get('secondShaft'),[dx,dz]=c.mouths[0].dir
 assert.ok(caveClear(c.x-21*dx,c.z-21*dz,2))
 assert.ok(!caveClear(c.x-21*dx-8*dz,c.z-21*dz+8*dx,2))
})

test('West Bay guards can pass the cart on either leg and it stops for foot traffic',()=>{
 const c=caveById.get('westbay'),rail=c.rails[0],pose=cartPose(c,rail)
 const e={x:pose.x,y:pose.y,z:pose.z+4,hp:70,cave:c.id,leg:0,index:1,patrol:[{x:pose.x,z:pose.z-4},{x:pose.x,z:pose.z+4}]}
 const w={time:1,enemies:[e]}
 for(const dest of e.patrol){
  for(let i=0;i<130&&abs(e.z-dest.z)>.45;i++){
   w.time+=.1
   tickCaveEnemy({w},e,[],{})
   assert.ok(cartDepth(pose,e.x,e.y,e.z)<=0)
  }
  assert.ok(abs(e.z-dest.z)<.45)
 }
 const rec={s:2,v:3,riders:[0,0]}
 w.caves={westbay:{carts:{main:rec}}}
 e.z=pose.z+1.45
 tickCaves({w:{time:1,province:w},active:new Map()})
 assert.equal(rec.s,2)
 assert.equal(rec.v,0)
 const saved=caveSafeSpot(null,{...pose.seats[0],cave:c.id,cart:{id:rail.id}},w)
 assert.ok(saved.cave===c.id&&!saved.cart&&cartDepth(pose,saved.x,saved.y,saved.z)<=0)
 const p={x:pose.x,y:pose.y,z:pose.z-1.5}
 assert.equal(caveStep(p,p.x,p.z+.25,hollow(p.x,p.y,p.z+.25),w),false)
})
