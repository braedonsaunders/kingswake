import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Vector3} from 'three'
import {World} from './sailors.js'
import {byRoad} from '../shared/marches.js'
import {district} from '../shared/streets.js'
import {guns} from '../shared/arms.js'
import {nearbyGrove} from '../shared/grove.js'
import {makePerson} from '../src/people.js'
import {makeBeast} from '../src/beasts.js'
import {sight} from '../src/shotView.js'
import {ownShot} from '../src/ownShot.js'

// The level ground beside the camp near Ash, with the trees down.
const camp=byRoad.get('road-ash')
function meadow(){
 const events=[],game=new World(null,e=>events.push(structuredClone(e))),p=game.add('crew','Kestrel'),w=game.w.province
 for(const n of nearbyGrove(game.atlas.source,camp.x,camp.z,40))w.felled[n.id]=-1
 w.encounters[camp.id].spawned=w.encounters[camp.id].looted=w.encounters[camp.id].cleared=true
 const x=camp.x-6,z=camp.z+9,y=game.atlas.height(x,z)
 p.travel={x,z,y,yaw:0,pitch:0,steps:0};p.district='';p.aim=true
 for(let i=0;i<4;i++)game.tick()
 return {events,game,p,w,y,x,z}
}
// What a page knows of the same lake.
function page({game,p,w}){
 const g={p:{...p,...p.travel,id:p.id},w:{...w,time:game.w.time},t:game.marches.t,clock:1,mode:'play'}
 return Object.assign(g,{own:ownShot(g)})
}
const drawn=(e,who,scene)=>{
 const {group,bones}=who
 group.shotBones=bones;group.shotId=e.id;group.position.set(e.x,e.y,e.z);group.rotation.y=(e.angle||0)+Math.PI
 if(e.beast)who.update(1,.05,0,{},5);else who.update(1,0,0,false,e,1)
 scene.add(group)
}

test('a shot lands on the page where the server says it did, and nobody waits for the tick',()=>{
 let hit=0,missed=0,heads=0,turned=0
 for(const k of Object.keys(guns))for(let n=0;n<24;n++){
  const set=meadow(),{events,game,p,w,x,y,z}=set,scene=new Scene(),camera=new PerspectiveCamera(),far=2.5+(n*3.7)%14
  p.tool=k;p.gear[k]=true;p.loaded={[k]:guns[k].holds}
  const crowd=[-1,0,1].map(i=>{
   const X=x+i*(n%3?1.3:.45),Z=z-far-i*.4,kind=n%5===4&&!i?'vanguard':'bandit'
   const e={id:++game.w.serial,hp:120,kind,wild:true,index:0,group:camp.id,x:X,z:Z,y:game.atlas.height(X,Z),angle:n%2?0:Math.PI,walk:0,next:0,wind:0,beat:0,target:p.id,alert:3}
   if(n%6===2&&!i)Object.assign(e,{danger:'brute',size:1.1,width:1.1,full:300,hp:300,plate:9})
   w.enemies.push(e);return e
  })
  for(let i=0;i<3;i++){game.marches.combat.frames=[];game.tick()}
  crowd.forEach(e=>drawn(e,makePerson(e.kind),scene))
  scene.updateMatrixWorld(true)
  const eye={x:x,y:p.travel.y+1.67,z:z},to=crowd[1],aim=new Vector3(to.x+.35*Math.sin(n*2.1),to.y+(n%4?1.2:1.62)+(n%7===5?2.4:0),to.z)
  camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(aim);camera.updateMatrixWorld(true)
  const look=sight(scene,camera,game.w.time,k),seed=n*977+13,g=page(set)
  p.travel.yaw=look.yaw;p.travel.pitch=look.pitch
  const seen=g.own.fire({k,seed,sight:look,steady:true,skill:false})
  events.length=0
  game.action(p,{type:'combat',move:'attack',shot:n+1,seed,sight:JSON.parse(JSON.stringify(look))})
  // Nothing has ticked.
  const report=events.find(m=>m.kind==='report'),struck=events.filter(m=>['pierce','deflect'].includes(m.kind))
  if(process.env.SHOW)console.log(k,n,seen.report.what,seen.events.map(m=>m.kind),struck.map(m=>m.kind))
  assert.ok(report,k+' was not settled at once')
  assert.equal(seen.report.what,report.what,k+' '+n);assert.deepEqual(seen.report.far,report.far)
  assert.deepEqual(seen.events.map(m=>[m.kind,m.enemy]).sort(),struck.map(m=>[m.kind,m.enemy]).sort())
  g.own.answer(report)
  for(const m of struck){
   const told=g.own.shown(m)
   assert.ok(told&&told.enemy===m.enemy);assert.equal(!!told.head,!!m.head,k+' head '+n)
   if(m.head)heads++
   if(m.kind==='deflect')turned++
  }
  // Shown once, and only once.
  for(const m of struck)assert.equal(g.own.shown(m),null)
  struck.length?hit++:missed++
 }
 console.log(hit,'hit',missed,'missed',heads,'heads',turned,'turned')
 assert.ok(hit>40&&missed>3&&heads>5)
})

test('an animal is hit on the page as well, and a child, a ghost or a friend never is',()=>{
 const set=meadow(),{game,p,x,z}=set,scene=new Scene(),camera=new PerspectiveCamera(),g=page(set)
 const look=(who,id,as)=>{
  scene.clear();const {group,bones}=who,Z=z-8
  group.shotBones=bones;group.shotId=id;group.shotAs=as;group.position.set(x,game.atlas.height(x,Z),Z)
  scene.add(group);scene.updateMatrixWorld(true)
  const at=bones.chest.getWorldPosition(new Vector3())
  camera.position.set(x,p.travel.y+1.67,z);camera.lookAt(at);camera.updateMatrixWorld(true)
  return g.own.fire({k:'musket',seed:4,sight:sight(scene,camera,game.w.time,'musket'),steady:true,skill:false}).events
 }
 assert.equal(look(makeBeast('buck'),'herd/0',{kind:'deer',scale:1}).length,1)
 assert.equal(look(makePerson('settler','goodwife'),'town.west.2').length,1)
 assert.equal(look(makePerson('settler','goodwife'),false).length,0)
 assert.equal(look(makePerson('settler','goodwife'),undefined).length,0)
})

test('a shot in the street meets the people of the town at once',()=>{
 const set=meadow(),{events,game,p}=set,watch=game.watch
 const d=district(game.atlas,game.atlas.ports[0])
 p.travel={...d.spawn,steps:0,pitch:0}
 for(let i=0;i<3;i++)game.tick()
 const post=watch.posts.get(d.port.id);assert.ok(post?.people.includes(p))
 const t=d.emissary,front=d.world(1.6,d.tip-5)
 Object.assign(p.travel,front)
 p.tool='pistol';p.gear.pistol=true;p.loaded={pistol:6}
 const time=game.w.time
 Object.assign(p.travel,{yaw:Math.atan2(t.x-front.x,front.z-t.z),pitch:0})
 events.length=0
 game.action(p,{type:'combat',move:'attack',shot:1,seed:3})
 assert.equal(game.w.time,time)
 assert.ok(events.some(m=>m.type==='struck'),'nobody was struck '+JSON.stringify(events.map(m=>m.kind||m.type)))
 assert.equal(game.w.province.enemies.filter(e=>e.contact).length,0)
 assert.equal(watch.contacts.size,0)
 assert.ok(post.alarm,'the watch did not hear')
})

import {homeAt} from '../shared/farms.js'
import {keeperAt} from '../shared/yardKeepers.js'
import {journeys} from '../shared/wayfarers.js'
import {roadTargets,start} from '../server/wayfarers.js'
import {neighbours} from '../server/citizens.js'
import {sit} from '../src/rides.js'
test('a musket round finds the same sheep keeper or seated wagon driver on the page and in the world',()=>{
 for(const road of [false,true]){
  const events=[],game=new World(null,m=>events.push(m)),p=game.add('shot','Fisher'),w=game.w.province
  game.w.time=630
  let t
  if(road){
   const j=journeys.find(j=>j.role==='carrier'),a=start(j,630)
   game.traffic=new Map([[j.id,a]])
   t=roadTargets(game,a.v)[0]
  }else{
   let pen
   for(let i=-245;i<=245&&!pen;i++)for(let j=-50;j<=50&&!pen;j++)pen=homeAt(game.atlas,i,j)?.pens.find(b=>b.kind==='sheepfold')
   const spot=keeperAt(pen,630)
   t=neighbours(game,spot).find(o=>o.key===spot.key)
  }
  const id=road?t.id:t.key
  p.travel={x:t.x,y:game.atlas.height(t.x,t.z+3),z:t.z+3,steps:0}
  p.tool='musket';p.gear.musket=true;p.loaded={musket:1};p.aim=true
  const scene=new Scene(),camera=new PerspectiveCamera(),who=makePerson('settler',t.as)
  drawn({...t,id:8},who,scene)
  who.group.shotId=id
  if(road){
   sit(who,[0,1.19,0])
   who.group.position.add(new Vector3(t.x,t.y-.36,t.z))
  }
  scene.updateMatrixWorld(true)
  camera.position.set(t.x,p.travel.y+1.61,t.z+3);camera.lookAt(who.bones.chest.getWorldPosition(new Vector3()));camera.updateMatrixWorld(true)
  const aim=sight(scene,camera,630,'musket'),g=page({game,w,p}),seed=51
  p.travel.yaw=aim.yaw;p.travel.pitch=aim.pitch
  if(road)g.w.traffic=[game.traffic.get(id).v]
  const prediction=g.own.fire({k:p.tool,seed,sight:aim,steady:true})
  assert.equal(prediction.events[0]?.enemy,id,JSON.stringify({aim,prediction}))
  game.action(p,{type:'combat',move:'attack',shot:1,seed,sight:JSON.parse(JSON.stringify(aim))})
  const confirmed=events.find(m=>m.type==='combat'&&m.enemy===id)
  assert.ok(confirmed?.fatal,JSON.stringify(events.filter(m=>m.type==='combat')))
  assert.equal(confirmed.wound.part,prediction.events[0].wound.part)
  assert.equal(w.bodies.filter(b=>b.actor===id).length,1)
 }
})
