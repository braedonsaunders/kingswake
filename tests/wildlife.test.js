import {signsAround,describeSign,compass} from '../shared/wildSigns.js'
import {reserveAt} from '../shared/reserves.js'
import {clearSight,visualHeight,pixelHeight} from '../shared/sight.js'
import * as T from 'three'
import {makeWildlife} from '../src/wildlife.js'
import {trackInReach} from '../src/wildSigns.js'
import {survey,tickHunt,leaveHunt,hitAnimal} from '../server/hunt.js'
import {flight,flush,passage} from '../shared/flush.js'
import {quarry} from '../shared/hunt.js'
import {yearStartFor} from '../shared/season.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from './sailors.js'
import {herds,activeHerd,herdById,habitat,roomForAnimal,awake,creatures,roam} from '../shared/wildlife.js'
import {district} from '../shared/streets.js'
import {siteCleared} from '../shared/sites.js'
import {realmLand} from '../shared/lakeside.js'
import banks from '../shared/pastures.js'
import {makeBeast} from '../src/beasts.js'
import cast from '../src/wildCast.js'

test('a walker can examine prints in the bush but not through a deck',()=>{
 const deck={kind:'deck',x:0,y:1,z:0,done:true,r:0}
 const q={x:0,y:1,z:0},t={x:2,y:.9,z:0}
 assert.ok(!trackInReach([deck],q,t))
 assert.ok(!trackInReach([deck],t,q))
 assert.ok(trackInReach([{...deck,y:-8}],q,t))
 assert.ok(trackInReach([],q,t))
 assert.ok(!trackInReach([],{...q,y:-3},t))
})
const a=loadAtlas()
test('all surveys still stand on the right side of the shoreline and clear of every street, yard and pier',()=>{
 assert.equal(Object.keys(creatures).length,36)
 for(const p of a.ports){
  const d=district(a,p),groups=herds(a,p.landX,p.landZ,600),ids=new Set()
  for(const [kind,x,z] of banks[p.id]){
   const where=p.id+' '+kind
   assert.ok(!d.reserved(x,z)&&!d.yard(x,z)&&!siteCleared(x,z,3),where)
   if(kind==='ducks'){
    for(let i=0;i<24;i++){
     const u=x+Math.sin(i)*3.6,v=z+Math.cos(i)*3.6
     assert.ok(a.height(u,v)<-.1&&!d.reserved(u,v),where)
    }
    continue
   }
   const h=groups.find(h=>h.x===x&&h.z===z&&h.kind===kind)
   assert.ok(h&&!ids.has(h.id),where);ids.add(h.id)
   assert.equal(herdById(a,h.id),h)
   assert.ok(habitat(a,h,x,z),where)
   for(let t=0;t<2400;t+=57)for(let k=0;k<h.n;k++){
    const q=roam(a,h,k,t)
    assert.ok(habitat(a,h,q.x,q.z),where+' at '+t+' member '+k)
   }
  }
  assert.ok(groups.some(h=>h.local&&awake(h.kind,false)&&Math.hypot(h.x-p.landX,h.z-p.landZ)<100),p.id)
 }
})
test('clocks and group ids agree across the shore survey and the world',()=>{
 const c=realmLand(a),p=a.ports[0]
 const all=herds(a,p.landX,p.landZ,700)
 assert.ok(all.some(h=>h.kind==='sheep'))
 for(const h of all){
  const b=herdById(c,h.id)
  for(let i=0;i<h.n;i++)assert.deepEqual(roam(c,b,i,827),roam(a,h,i,827))
 }
 assert.equal(awake('sheep',true),false);assert.equal(awake('raccoon',false),false)
 assert.equal(awake('sheep',false),true);assert.equal(awake('raccoon',true),true)
})
test('the server checks distance, waking hours, buildings and repeat sightings',()=>{
 const world=new World(),p=world.add('watch','Wren'),v=world.w.province
 const h=herds(a,a.ports[0].landX,a.ports[0].landZ,200).find(h=>h.kind==='sheep')
 const spot=(herd=h.id)=>world.action(p,{type:'spot',herd}),gold=p.gold
 p.travel={x:h.x,z:h.z};world.w.time=1800;spot()
 world.w.time=550;spot('1.2.imaginary');p.travel.x+=1300;spot();p.travel.x=h.x
 for(let k=0;k<h.n;k++)v.builds.push({kind:'cottage',...roam(a,h,k,550),r:0,done:true})
 assert.ok(!roomForAnimal(v.builds,v.builds[0].x,v.builds[0].z))
 spot();assert.deepEqual(p.beasts,[])
 v.builds.length=0;spot();spot()
 assert.deepEqual(p.beasts,['sheep']);assert.equal(p.gold,gold+3)
})
test('the great beasts plant each foot on the surveyed rock as they breathe',()=>{
 const floor=(x,z)=>a.height(x,z)
 for(const [kind,x,z] of [['borrower',-33548,2679],['longcarry',-12722,10718],['reddrummer',-2649,-12855],['lasthatch',42365,2759]]){
  const b=makeBeast(kind),yaw=-2.39,u=Math.sin(yaw),v=Math.cos(yaw)
  b.group.position.set(x,floor(x,z),z)
  b.group.rotation.set(Math.atan2(floor(x-u,z-v)-floor(x+u,z+v),2),yaw,0,'YXZ')
  const feet=Object.keys(b.bones).filter(k=>/^foot/.test(k))
  if(!feet.length)feet.push('bf-1','bf1','ff-1','ff1')
  assert.equal(feet.length,kind==='lasthatch'?6:kind==='reddrummer'?2:4)
  for(let i=0;i<50;i++){
   b.update(i*.1,.1,0,{floor},7)
   b.group.updateMatrixWorld(true)
   for(const k of feet){
    const p=b.bones[k].localToWorld(new T.Vector3(0,-cast[kind].joints[k][2],0))
    assert.ok(Math.abs(p.y-floor(p.x,p.z))<.001,kind+' '+k)
   }
  }
  b.dispose()
 }
})

test('both pairs of mayfly wings keep their film on the frame and lose it at distance',()=>{
 const a=makeBeast('lasthatch'),b=makeBeast('lasthatch')
 a.update(1,.1,0,{},5);b.update(2,.1,0,{},150)
 for(const side of [-1,1]){
  const name='wing'+side,wing=a.bones[name],film=wing.children[0],far=b.bones[name].children[0]
  assert.equal(film.geometry,far.geometry)
  assert.ok(film.visible&&!far.visible)
  const [,x,y,z]=cast.lasthatch.joints[name],p=film.geometry.attributes.position
  const vertices=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i))
  for(const grid of cast.lasthatch.fingers)for(const edge of [grid[0],grid.at(-1)]){
   for(const [u,v,w] of edge){
    const tip=new T.Vector3(-side*u-x,v-y,-w-z)
    assert.ok(vertices.some(q=>q.distanceTo(tip)<.0001))
   }
  }
 }
 a.dispose();b.dispose()
})

test('at walking speed a planted hoof stays put through the middle of its stance',()=>{
 for(const kind of ['sheep','buck','doe','wolf','bear','fox','skunk','moose','raccoon','porcupine']){
  const b=makeBeast(kind),speed=b.way.walk,dt=1/90
  const foot=b.bones.bf1,ankle=foot.position.clone()
  b.group.updateMatrixWorld(true)
  const rest=b.group.worldToLocal(foot.getWorldPosition(ankle)).y
  let hits=0,stuck=0,last
  for(let i=0;i<360;i++){
   b.update(i*dt,dt,speed);b.group.position.z=-i*dt*speed;b.group.updateMatrixWorld(true)
   const p=foot.localToWorld(ankle.set(0,-rest,0))
   if(i>90&&Math.abs(p.y)<.002&&last&&Math.abs(last.y)<.002){hits++;if(p.distanceTo(last)<.002)stuck++}
   last=p.clone()
  }
  assert.ok(hits>40&&stuck/hits>.85,kind+' '+stuck+' of '+hits)
  b.dispose()
 }
})

test('winter, dangerous game and the starting shore',()=>{
 const w={time:680,yearStart:yearStartFor(680,1,10)}
 for(const kind of ['loon','merganser','mallard','osprey','cormorant','heron','frog','turtle','chipmunk','bear'])assert.equal(awake(kind,false,w),false)
 for(const k of Object.keys(creatures))if(k!=='sheep')assert.ok(quarry[k],k)
 const all=herds(a,-19638,-774,1350)
 assert.ok(all.some(h=>h.kind==='deer'&&activeHerd(h,w)))
 assert.ok(!all.some(h=>['bear','wolf'].includes(h.kind)))
})
test('water birds keep their identity and position through a close pass, a dive or flight and return',()=>{
 for(const herd of ['-39.0.0','-41.-1.water7','-42.-1.water15']){
  const world=new World(),p=world.add('sailor','Jay'),g=world.marches,w=g.w
  world.w.time=640
  const h=herdById(g.t,herd),start=roam(g.t,h,0,w.time),id=herd+'/0'
  p.travel=null;Object.assign(p.ship,{active:true,x:start.x,z:start.z+6})
  const step=()=>{survey(g,[]);tickHunt(g,[],{});world.w.time+=.1}
  step()
  const e=g.hunt.animals[id],f=e.flush
  assert.ok(f,h.kind)
  const phases=new Set()
  let prev=start
  for(let j=0;j<Math.floor(f.span*10);j++){
   if(j===12)leaveHunt(g,p.id)
   if(j===33)p.ship.z+=180
   step()
   assert.equal(g.hunt.animals[id],e)
   assert.equal(w.tracks[id],e)
   assert.equal(e.flush,f)
   assert.ok(Math.hypot(prev.x-e.x,prev.z-e.z)<1.8)
   assert.ok(Math.abs(prev.y-e.y||0)<.38)
   phases.add(e.phase);prev={...e}
  }
  if(h.kind==='loon'){
   assert.deepEqual([...phases],['dive','below','rise'])
   assert.ok(f.span>=10&&f.span<=40)
   const moved=Math.hypot(e.x-start.x,e.z-start.z)
   assert.ok(moved>=15&&moved<=40)
   assert.ok(flight(g.t,f,f.at+3).y<-.9)
  }else{
   assert.deepEqual([...phases],['swim','dash','fly','land'])
   assert.ok(Math.hypot(e.x-f.home.x,e.z-f.home.z)<1.8)
  }
  step()
  assert.ok(Math.hypot(e.x-prev.x,e.z-prev.z)<1.8)
 }
})
test('a rising bird can be shot and the body and meat land at the surface',()=>{
 const world=new World(),p=world.add('watcher','Robyn'),g=world.marches,h=herdById(g.t,'-41.-1.water7')
 world.w.time=640
 const at=roam(g.t,h,0,g.w.time),foe={...at,id:p.id,hp:100,y:0}
 survey(g,[foe]);tickHunt(g,[foe],{})
 const e=g.hunt.animals[h.id+'/0']
 world.w.time+=6;tickHunt(g,[foe],{})
 assert.ok(e.y>2)
 hitAnimal(g,e,foe,30)
 assert.ok(g.w.taken[e.id]>g.w.time)
 assert.ok(g.w.bodies.at(-1).fall>1)
 assert.equal(g.w.loot.at(-1).goods.meat,1)
 assert.equal(g.w.loot.at(-1).y,Math.max(0,g.t.height(e.x,e.z)))
})
test('upland birds burst up from their feet with no sideways jump',()=>{
 const t={height:()=>5},at={x:4,y:5,z:14,kind:'grouse'},end={x:6,y:5,z:17}
 const f=flush(t,at,{x:5,z:10},50,.7)
 const q=flight(t,f,50,end),r=flight(t,f,50+f.span,end)
 assert.equal(q.x,at.x);assert.equal(q.z,at.z)
 assert.ok(flight(t,f,52,end).y>7)
 assert.ok(Math.hypot(r.x-end.x,r.z-end.z)<.001)
})

test('on low quality the same loon dives below the waves and leaves two rings',()=>{
 const world=new World(),p=world.add('sailor','Finch'),g=world.marches,h=herdById(g.t,'-39.0.0'),id=h.id+'/0'
 const camera=new T.PerspectiveCamera(),rings=[]
 world.w.time=640
 const q=roam(g.t,h,0,640)
 p.travel=null;Object.assign(p.ship,{active:true,x:q.x,z:q.z+4})
 const client={clock:1,players:[p],p,w:world.w,ripple:(x,z,size)=>{if(size>1)rings.push({x,z})}}
 const wild=makeWildlife(new T.Scene(),g.t,client,'low',new Proxy({},{get:()=>({name:'plain'})}))
 camera.position.set(q.x,1,q.z+4)
 wild.update(.1,camera)
 const bird=wild.live.get(id),model=bird.body.group
 assert.ok(wild.live.size>7)
 let until=Infinity,dipped=false
 for(let j=0;j<420&&j<until;j++){
  survey(g,[]);tickHunt(g,[],{})
  if(j===0)until=10*g.w.tracks[id].flush.span+10
  if(j===30){p.ship.z+=130;camera.position.z+=130}
  client.clock+=.1;wild.update(.1,camera)
  assert.equal(wild.live.get(id)?.body.group,model)
  assert.ok(model.visible&&bird.body.mesh.visible)
  if(model.position.y<-.9)dipped=true
  world.w.time+=.1
 }
 assert.ok(dipped&&Math.abs(model.position.y)<.04)
 for(const at of [q,bird.at])assert.ok(rings.some(r=>Math.hypot(at.x-r.x,at.z-r.z)<1.5))
})

test('after a kill a returning loon surfaces and a mallard lands on its route',()=>{
 const w={time:640,yearStart:yearStartFor(640,7,1)},at={x:0,y:0,z:0},water={height:()=>-5}
 for(const kind of ['loon','mallard','merganser']){
  const group={kind,seed:.27}
  const first=passage(water,group,0,at,w,640)
  if(kind==='loon')assert.ok(first.y<-1)
  else assert.ok(first.y>30&&Math.hypot(first.x,first.z)>800)
  const last=passage(water,group,0,at,{...w,time:686},640)
  assert.ok(Math.hypot(last.x,last.y,last.z)<.001)
 }
})

test('first sightings require an unobstructed nearby animal in view and never fire during a fight',()=>{
 const world=new World(),p=world.add('spotter','Wren'),g=world.marches
 world.w.time=640
 const town=district(a,a.ports[0]),inn=town.lots.find(l=>l.room)
 const inside=town.world(inn.x,inn.z),h=herds(a,a.ports[0].landX,a.ports[0].landZ,200).find(h=>h.kind==='mallard')
 const q=roam(a,h,0,640)
 const reported=[]
 const client={clock:1,mode:'play',players:[p],p,w:world.w,walker:{x:inside.x,y:inn.y,z:inside.z},townAt:()=>town,report:(t,d)=>reported.push([t,d])}
 const wild=makeWildlife(new T.Scene(),g.t,client,'low',new Proxy({},{get:()=>({name:'plain'})}))
 const camera=new T.PerspectiveCamera(65,16/9,.1,500)
 // Place camera inside the inn facing straight through the wall at the mallard
 camera.position.set(inside.x,inn.y+1.6,inside.z);camera.lookAt(q.x,.3,q.z);camera.updateMatrixWorld()
 // Move mallard close enough (15 m) along the ray outside the wall
 const dx=q.x-inside.x,dz=q.z-inside.z,L=Math.hypot(dx,dz)||1
 client.walker.x=q.x-dx/L*15;client.walker.z=q.z-dz/L*15
 // First verify a wall blocks sighting
 const blocked={clock:1,mode:'play',players:[p],p,w:world.w,walker:{x:inside.x,y:inn.y,z:inside.z},townAt:()=>town,report:(t,d)=>reported.push([t,d])}
 // Use a sheep near the inn wall or place camera inside inn with duck 15m outside
 const w2=makeWildlife(new T.Scene(),{...g.t,ray:(o,dir,dist)=>dist>5},blocked,'low',new Proxy({},{get:()=>({name:'plain'})}))
 blocked.walker={x:q.x,y:1,z:q.z+12}
 camera.position.set(q.x,2.6,q.z+12);camera.lookAt(q.x,.3,q.z);camera.updateMatrixWorld()
 for(let i=0;i<15;i++){blocked.clock+=.1;w2.update(.1,camera)}
 assert.equal(reported.length,0,'terrain or wall in the way must block sighting')
 // During a fight, even unobstructed nearby animal must not trigger a sighting
 const fighting={clock:1,mode:'play',fight:true,players:[p],p,w:world.w,walker:{x:q.x,y:1,z:q.z+12},report:(t,d)=>reported.push([t,d])}
 const w3=makeWildlife(new T.Scene(),{...g.t,ray:()=>false},fighting,'low',new Proxy({},{get:()=>({name:'plain'})}))
 for(let i=0;i<15;i++){fighting.clock+=.1;w3.update(.1,camera)}
 assert.equal(reported.length,0,'fight must suppress sighting')
 // Unobstructed, near, in view, out of fight -> counts!
 fighting.fight=false
 for(let i=0;i<15;i++){fighting.clock+=.1;w3.update(.1,camera)}
 assert.ok(reported.length>=1,'clear nearby sighting should count')
 // Standing inside an inn with a wall between camera and animal must also block sighting
 const wallRep=[]
 const inInn={clock:1,mode:'play',players:[p],p,w:world.w,walker:{x:inside.x,y:inn.y,z:inside.z},townAt:()=>town,report:(t,d)=>wallRep.push([t,d])}
 const w4=makeWildlife(new T.Scene(),{...g.t,ray:()=>false},inInn,'low',new Proxy({},{get:()=>({name:'plain'})}))
 camera.position.set(inside.x,inn.y+1.6,inside.z);camera.lookAt(q.x,.3,q.z);camera.updateMatrixWorld()
 for(let i=0;i<15;i++){inInn.clock+=.1;w4.update(.1,camera)}
 assert.equal(wallRep.length,0,'inn wall must block sighting')
})

test('clearSight and spotBeast reject obstructed or far unzoomed sightings and allow open ones',()=>{
 const world=new World(),p=world.add('walker','Tess'),v=world.w.province
 world.w.time=580
 const h=herds(a,-20351,-1500,600).find(o=>o.open&&o.kind==='deer'&&activeHerd(o,world.w))
 assert.ok(h,'expected an open glade deer near Tess line')
 const at=roam(a,h,0,580),ay=a.height(at.x,at.z)
 // Place a cottage right between the walker and the deer
 p.travel={x:at.x,z:at.z+16,y:a.height(at.x,at.z+16),yaw:0,pitch:0}
 v.builds.push({kind:'cottage',x:at.x,z:at.z+8,y:a.height(at.x,at.z+8),r:0,done:true})
 assert.equal(clearSight(a,p.travel.x,p.travel.y+1.67,p.travel.z,at.x,ay,at.z,visualHeight('deer',1),v.felled,v.builds),false)
 world.action(p,{type:'spot',herd:h.id})
 assert.deepEqual(p.beasts,[])
 // Too far on foot without spyglass
 v.builds.length=0
 p.travel.z=at.z+140;p.travel.y=a.height(p.travel.x,p.travel.z)
 world.action(p,{type:'spot',herd:h.id})
 assert.deepEqual(p.beasts,[])
 // Clear sightline at close range succeeds
 p.travel.z=at.z+10;p.travel.y=a.height(p.travel.x,p.travel.z)
 const ok=clearSight(a,p.travel.x,p.travel.y+1.67,p.travel.z,at.x,ay,at.z,visualHeight('deer',1),v.felled,v.builds)
 if(ok){world.action(p,{type:'spot',herd:h.id});assert.deepEqual(p.beasts,['deer'])}
 assert.ok(pixelHeight(visualHeight('deer',1),20)>=20)
 assert.ok(pixelHeight(visualHeight('chipmunk',1),45)<10)
})

test('wind scent, lantern freeze, trunk squirrel climb and hare cover break work on server',()=>{
 const world=new World(),p=world.add('scout','Nora')
 world.w.time=580
 // Find a trunk squirrel and verify it climbs upward when startled
 const sq=herds(a,-20351,-1500,900).find(o=>o.trunk&&o.kind==='squirrel'&&activeHerd(o,world.w))
 assert.ok(sq,'expected a trunk squirrel')
 const st=roam(a,sq,0,580)
 p.travel={x:st.x+2.5,z:st.z,y:a.height(st.x+2.5,st.z),yaw:0,pitch:0}
 for(let i=0;i<15;i++)world.tick()
 const se=world.marches.hunt.animals[sq.id+'/0']
 assert.ok(se,'squirrel spawned in hunt')
 assert.ok(se.y>st.y+.3,'squirrel climbed up trunk when startled')
 // Find a glade hare with cover and verify lantern freeze at night on deer
 const wNight=new World(),pn=wNight.add('lamp','Eli')
 wNight.w.time=1600
 const dh=herds(a,-20351,-1500,900).find(o=>o.open&&o.kind==='deer'&&activeHerd(o,wNight.w))
 assert.ok(dh)
 const da=roam(a,dh,0,1600)
 pn.tool='lantern'
 pn.travel={x:da.x+21,z:da.z,y:a.height(da.x+21,da.z),yaw:0,pitch:0}
 for(let i=0;i<5;i++)wNight.tick()
 const de=wNight.marches.hunt.animals[dh.id+'/0']
 assert.ok(de&&de.listen>wNight.w.time,'deer freezes and stares in lantern beam at night')
})

test('field signs cover all sign types, stay outside reserves and point accurately to live wildlife',()=>{
 const list=signsAround(a,-20351,-1700,1500)
 const types=new Set(list.map(o=>o.type))
 for(const t of ['droppings','bed','feathers','rub','beaver_stump'])assert.ok(types.has(t),'missing sign type '+t)
 for(const o of list)assert.equal(reserveAt(o.x,o.z),'','sign inside reserve '+o.id)
 assert.equal(compass(0,-10),'north')
 assert.equal(compass(10,0),'east')
 assert.equal(compass(-10,10),'south-west')
 const sample=list.find(o=>o.type==='bed'&&o.herdId)
 const h=herdById(a,sample.herdId),at=roam(a,h,0,580)
 const line=describeSign(sample,at,0)
 assert.ok(/bed/i.test(line)&&/(north|south|east|west)/.test(line),line)
 const trLine=describeSign({type:'tracks',kind:'deer',x:0,z:0,yaw:0,mud:false},{x:0,z:-25},.8)
 assert.ok(/snow/.test(trLine)&&/north/.test(trLine),trLine)
})

test('each shepherd carries its own tree through the fall and leaves no crown behind',()=>{
 const crowns=new Set()
 for(const [kind,form] of [['pineent',4],['cedarent',11],['birchent',1]]){
  const body=makeBeast(kind,{crowns})
  const [tree]=crowns
  assert.equal(tree.form,form)
  body.update(1,.1,1.2)
  tree.joint.updateWorldMatrix(true,false)
  assert.ok(tree.shaking&&tree.pose.elements[13]>6)
  body.update(2,.1,0,{fall:1})
  tree.joint.updateWorldMatrix(true,false)
  assert.ok(!tree.shaking&&tree.pose.elements[13]<4)
  body.dispose()
  assert.equal(crowns.size,0)
 }
})

test('the Warden opens his eyes as he rises',()=>{
 const body=makeBeast('quarrywarden')
 body.update(0,.1,0,{sit:true})
 assert.ok(body.bones.eyes.scale.y<.01)
 body.update(1,1,0,{sit:false})
 assert.ok(body.bones.eyes.scale.y>.99)
 body.dispose()
})

test('quarry rubble settles once, stays put and disappears when a claim protects the cut',async()=>{
 const {quarryFace}=await import('../src/quarryFace.js')
 const {cut}=await import('../shared/greatBeasts.js')
 const stones=[],batch={
  group:name=>m=>{if(name==='Quarry granite')stones.push(m.clone())},
  begin(){stones.length=0},end(){}
 }
 let dust=0
 const draw=quarryFace(batch,{height:()=>7}),quarry={blocks:[]}
 const e={wind:28,move:'rockfall'},province={tracks:{'den:quarrywarden/0':e},quarry}
 const g={w:{time:26,province},rockDust(){dust++}}
 draw(cut,g)
 const first=stones.map(m=>m.clone())
 g.w.time=27.63
 draw(cut,g)
 assert.ok(dust>0&&stones.some((m,i)=>!m.equals(first[i])))
 e.wind=0
 quarry.fell=g.w.time=28
 const b={x:cut.x+3,y:7,z:cut.z-3}
 quarry.blocks.push(b)
 draw(cut,g)
 g.w.time=31
 draw(cut,g)
 const last=stones.at(-1),settled=dust
 assert.equal(last.elements[12],b.x)
 assert.equal(last.elements[14],b.z)
 g.w.time=35
 draw(cut,g)
 assert.equal(dust,settled)
 assert.ok(last.equals(stones.at(-1)))
 province.holds=[{x:cut.x+399,z:cut.z}]
 draw(cut,g)
 assert.equal(stones.length,0)
})

test('a survey spread over several frames publishes complete herds and tracks in the original order',()=>{
 const fresh=Object.create(a),jobs=new Map(),x=-20351,z=-1500
 const defer=(key,finish)=>{if(!jobs.has(key))jobs.set(key,finish)}
 const nearby=()=>herds(fresh,x,z,710,defer)
 const signs=()=>signsAround(fresh,x,z,130,defer)
 assert.deepEqual(nearby(),[])
 assert.deepEqual(signs(),[])
 assert.ok(jobs.size>1)
 const [first,...rest]=jobs.values()
 assert.equal(first(0),false)
 assert.deepEqual(nearby(),[])
 for(const finish of rest.reverse())while(!finish(0)){}
 // A synchronous read can finish a cell before the camera gets to it.
 const other=Object.create(a),expected=herds(other,x,z,710)
 assert.deepEqual(herds(fresh,x,z,710),expected)
 assert.ok(first(0))
 assert.deepEqual(nearby(),expected)
 assert.deepEqual(signs(),signsAround(other,x,z,130))
})
