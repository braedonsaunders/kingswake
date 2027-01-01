// A ship and a pier, and getting home through a crowded yard.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {testDock} from '../tools/testyard-dock.mjs'
import {barriers,fend,touching,bruise} from '../shared/fending.js'
import {hulls,specs,offset,range,wrap} from '../shared/navy.js'
import {comeIn,castOff,pose,lasts,end} from '../shared/pilotage.js'
import {mooring,harbour} from '../shared/harbours.js'
import {moored,takeShip} from '../server/flotilla.js'
const water={height:()=>-9,nearest:()=>null},wharf={kind:'harbour',done:true,x:0,z:0,r:0,jetty:20,y:.8}
const slide=(hull,q,secs)=>{
 const h=specs({hull,fit:{}}),s={sway:0,turn:0,...q};let hard=0
 for(let i=0;i<secs*30;i++){Object.assign(s,offset(s,s.sway/30,-s.speed/30));s.yaw+=s.turn/30;s.turn*=.95;s.sway*=.95;const m=fend(barriers(water,s,h.L,[wharf]),s,h);if(m)hard=Math.max(hard,m.hard);assert.ok(touching(barriers(water,s,h.L,[wharf]),s,h)<.02,hull+' is in the pier')}
 return {s,hard}
}
test('a glancing touch slides along the pier, and only driving into it costs anything',()=>{
 for(const hull in hulls){
  // Along the head of the pier, which runs across x at z about 27, pointing a little into it.
  const h=specs({hull,fit:{}}),{s,hard}=slide(hull,{x:-20,z:29.6+h.B/2,yaw:Math.PI/2-.16,speed:4},7)
  assert.ok(s.speed>2.2,hull+' kept '+s.speed);assert.equal(bruise(hard),0,hull+' '+hard);assert.ok(s.x>-2,hull+' stopped at '+s.x)
  const into=slide(hull,{x:0,z:60,yaw:0,speed:8},8);assert.ok(bruise(into.hard)>8,hull);assert.ok(Math.abs(into.s.speed)<1.5)
 }
})
test('water beside a narrow bow is water',()=>{
 const h=specs({hull:'frigate',fit:{}}),post={x:h.B*.47,z:-h.L*.46,w:.3,d:.3,a:0}
 assert.equal(touching([post],{x:0,z:0,yaw:0},h),0)
 assert.ok(touching([{...post,x:0}],{x:0,z:0,yaw:0},h)>0)
})
test('every ship in a full yard leaves it and comes home through open water only',()=>{
 const game=new World(),p=game.add('wayfarer','Wayfarer'),v=game.w.province,t=game.atlas
 p.shipless=false;game.w.serial=30
 v.holds=[{id:3,owner:p.id,x:-19638.5,z:-774.5,grade:1,name:'Bear Landing'}]
 v.builds=[{id:30,kind:'deck',x:-19627,z:-760.5,y:1.33,r:0,done:true,owner:p.id}]
 testDock(game,p)
 for(const s of p.ships.filter(s=>s.yardHull)){
  const port=harbour(v,s.port),h=specs(s),ships=moored(game,s,true),land=v,trip=(plan,what)=>{
   assert.ok(plan,what+' has no way');let was=pose(plan,plan.at)
   for(let at=0;at<=lasts(plan)+.1;at+=.25){const q=pose(plan,plan.at+at);assert.equal(touching(barriers(t,q,h.L,v.builds,ships,s),q,h),0,what+' at '+at.toFixed(1)+' s');assert.ok(range(q,was)<3&&Math.abs(wrap(q.yaw-was.yaw))<.3,what+' jumps');was=q}
  }
  const off=castOff(t,port,s,0,{land,ships});trip(off,s.name+' leaving')
  for(const [x,z,yaw] of [[-19660,-600,2.8],[-19450,-700,-1.6],[-19430,-860,.4]]){
   const from={...s,x,z,yaw,speed:3,active:true};if(!(t.height(x,z)<-2.2))continue
   const plan=comeIn(t,port,from,0,{land,ships});trip(plan,s.name+' from '+x);assert.ok(range(end(plan),mooring(port,s,t))<.8)
  }
 }
})
test('the dock order brings her back to her own slip',()=>{
 const said=[],w=new World(undefined,m=>said.push(m)),p=w.add('wayfarer','Wayfarer'),v=w.w.province
 p.shipless=false;w.w.serial=30;v.holds=[{id:3,owner:p.id,x:-19638.5,z:-774.5,grade:1,name:'Bear Landing'}]
 v.builds=[{id:30,kind:'deck',x:-19627,z:-760.5,y:1.33,r:0,done:true,owner:p.id}];testDock(w,p)
 assert.ok(takeShip(w,p,p.ships.find(o=>o.hull==='frigate')))
 const s=p.ship,port=s.port;assert.ok(harbour(v,port));p.travel=null;p.atYard=false
 Object.assign(s,{active:true,x:-19660,z:-640,yaw:1.2,speed:2,anchor:false,sail:0,canvas:0,waiting:false,grace:1e9,ambush:1e9});delete s.rented
 w.action(p,{type:'navy',op:'dock',rev:s.rev});assert.equal(s.pilotage?.kind,'in',JSON.stringify(said.filter(m=>m.text).slice(-3)))
 assert.equal(s.pilotage.port,port)
 for(let i=0;i<700&&s.active;i++)w.tick()
 assert.ok(!s.active)
 for(const o of p.ships)assert.ok(range(o,s)>4,o.name)
})
test('At 30 m/s the bow stops at moored hulls, narrow piers, rocks and log booms',()=>{
 const h=specs({hull:'packet',fit:{}})
 for(const material of ['moored','pier','rock','raft']){
  const s={x:0,z:23,yaw:0,speed:30,sway:0,turn:0}
  const list=material==='moored'?barriers(water,s,30,[],[{x:0,z:0,id:123,L:6,B:2,yaw:Math.PI/2}]):[{x:0,z:0,w:4,d:.15,a:0,material}]
  let hit
  for(let i=0;i<90&&!hit;i++){s.z-=s.speed/90;hit=fend(list,s,h)}
  assert.equal(hit?.material,material)
  assert.ok(hit.hard>25&&s.speed<=0&&s.z>12,material)
 }
})
