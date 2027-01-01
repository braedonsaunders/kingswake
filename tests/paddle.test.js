import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {poseOf} from '../server/galleys.js'
import {pilotTick} from '../server/paddle.js'
import {afloat,atHelm,paddleDrive,bridge} from '../shared/paddle.js'
import {toWorld,Y2} from '../shared/galleyDeck.js'
import {berthOf} from '../shared/galleys.js'
const id='augusta',act=(w,p,op,a={})=>w.action(p,{type:'galley',op,...a})
function setup(){
 const w=new World(),p=w.add('one','One'),q=w.add('two','Two')
 w.w.time=560
 const s=poseOf(w,id)
 for(const t of [p,q]){
  const x=0,z=9.55,y=Y2;t.first={s:3};t.district=''
  t.travel={...toWorld(s,x,z),y,deck:{id,x,z,y,yaw:0},yaw:s.yaw,pitch:0,steps:0};t.line={paid:id}
 }
 return {w,p,q,s,b:()=>w.w.province.galley[id]||{}}
}
test('only the player inside the stern castle can steer and passengers stay free to walk',()=>{
 const {w,p,q,s,b}=setup(),d=p.travel.deck
 d.x=1.3;assert.ok(!atHelm(d));act(w,p,'pilot');assert.ok(!b().drive)
 d.x=0;act(w,p,'pilot');act(w,q,'pilot')
 assert.equal(b().drive.pilot,p.id)
 assert.equal(d.z,bridge.z)
 assert.equal(poseOf(w,id).x,s.x)
 for(let i=0;i<20;i++){
  act(w,p,'steer',{fwd:1,right:.65});act(w,q,'steer',{fwd:-1,right:-1})
  act(w,p,'steer',{fwd:Infinity,right:1});w.tick()
 }
 const h=poseOf(w,id)
 assert.ok(h.yaw>s.yaw+.05&&h.speed<=13&&h.speed>s.speed)
 assert.equal(q.travel.x,toWorld(h,0,9.55).x)
 assert.equal(p.travel.z,toWorld(h,0,bridge.z).z)
 act(w,q,'release');assert.equal(b().drive.pilot,p.id)
 act(w,p,'release');assert.equal(b().drive.returning,true)
 const restarted=new World(JSON.parse(JSON.stringify(w.save())))
 home(restarted)
})
// Let go of, she comes about and takes up her round bow first, without a jump.
function home(w){
 let from=poseOf(w,id),astern=0,n=0
 for(;w.w.province.galley[id].drive&&n<9000;n++){
  const a=poseOf(w,id);w.w.time+=.1;pilotTick(w);const q=poseOf(w,id)
  assert.ok(Math.hypot(a.x-q.x,a.z-q.z)<1.9,'she jumped')
  assert.ok(Math.abs(Math.atan2(Math.sin(q.yaw-a.yaw),Math.cos(q.yaw-a.yaw)))<.02,'she spun')
  assert.ok(w.atlas.height(q.x,q.z)<-1.6,'she ran aground')
  astern+=Math.max(0,-((q.x-a.x)*Math.sin(q.yaw)-(q.z-a.z)*Math.cos(q.yaw)))
 }
 assert.ok(n<9000,'she never came home')
 assert.equal(w.galleyTracks[id],undefined)
 const a=poseOf(w,id);w.w.time+=.1;const q=poseOf(w,id);assert.ok(Math.hypot(a.x-q.x,a.z-q.z)<1.9)
 return {astern,off:Math.hypot(from.x-q.x,from.z-q.z),secs:n/10}
}
test('the crew bring her round and home bow first from well off her course',()=>{
 const {w,p,b}=setup();act(w,p,'pilot')
 // Out of the harbour, then a hard turn away and a long straight.
 for(let i=0;i<1100;i++){act(w,p,'steer',{fwd:1,right:i>350&&i<640?.9:0});w.tick()}
 act(w,p,'release');assert.ok(b().drive.returning)
 const {astern}=home(w);assert.ok(astern<60,'she backed '+astern+' m')
})
test('disconnection returns the galley to its run, active guards keep the wheel',()=>{
 const {w,p,b}=setup()
 w.w.province.galley[id]={alarm:{until:600}}
 w.w.province.enemies.push({group:'galley:'+id,hp:80})
 act(w,p,'pilot');assert.equal(b().drive,undefined)
 w.w.province.enemies.pop();act(w,p,'pilot')
 assert.ok(b().drive);w.remove(p);pilotTick(w);assert.ok(b().drive?.returning);home(w)
})
test('shallow water stops either end, and the paddles can brake and go astern',()=>{
 const {w,s}=setup()
 assert.ok(afloat(w.atlas,s))
 for(const z of [-20,20])assert.ok(!afloat({height:(x,y)=>y===z?0:-10},{x:0,z:0,yaw:0}))
 let p={x:0,z:0,yaw:0,v:12,turn:0,rudder:0}
 for(let i=0;i<40;i++)p=paddleDrive(p,{stop:true,right:0},.1)
 assert.equal(p.v,0)
 for(let i=0;i<40;i++)p=paddleDrive(p,{fwd:-1,right:0},.1)
 assert.equal(p.v,-4)
 for(const port of w.atlas.ports)assert.ok(afloat(w.atlas,berthOf(w.atlas,port.id)),port.id)
})
