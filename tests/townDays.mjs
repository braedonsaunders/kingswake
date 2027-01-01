import {nest,birdPath} from '../src/fishingBirds.js'
import {streetPlan} from '../shared/streetLife.js'
// VITE_DIAG built game. Use the actual town transform, even when the shore moves.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {yearStartFor} from '../shared/season.js'
const shots=[],what=process.env.CASE||'stalls'
const v=await voyage('townDays',({w,p,world,ashore})=>{
 const d=district(world.atlas,world.atlas.ports.find(h=>h.id===(process.env.PORT_ID||'west')))
 const shot=(label,t,x,y,z,X,Y,Z)=>{
  const at=(x,y,z)=>{const a=d.world(x,z);return [a.x,y,a.z]}
  shots.push({label,t,cam:[at(x,y,z),at(X,Y,Z)]})
 }
 if(what==='stalls'){
  const f=d.front.list.find(p=>p.kind==='floating')
  for(const [label,t] of [['noon',580],['closed',1680],['dawn',10]]){
   if(f){const [u,z]=f.stalls[0],x=f.f*(f.q+u);shot(label,t,x+f.f*3,2.5,z+1,x,1.3,z)}
   else{const {x,y,z}=d.lots.find(p=>p.type==='stall'&&p.local);shot(label,t,x+4,y+1.6,z+1,x,y+1.35,z)}
  }
 }
 const job=streetPlan(d)
 let r
 do r=job.next();while(!r.done)
 const list=r.value.list
 if(what==='glass'){
  const p=d.lots.find(l=>l.room),f=-p.room.endWall||1
  const x=p.x+f*(p.w/2-.38)
  for(const [name,t] of [['day',630],['night',1900]])shot(name,t,x-f*1.68,p.y+1.62,p.z+1.1,x,p.y+1.66,p.z+1.33)
  shot('slant',630,x-f*1.67,p.y+1.62,p.z-.12,x,p.y+1.66,p.z+1.33)
 }
 if(what==='curfew'){
  const pier=d.piers.find(p=>p.x&&p.y===p.end)
  for(const [label,t] of [['day',680],['night',1620]]){
   if(pier)shot(label+'Pier',t,pier.x-2,pier.y+2,pier.front-5,pier.x,pier.y+1,pier.front)
   shot(label+'Street',t,2,d.level(2,1)+3,1,-1,3,d.street)
  }
 }
 if(what==='edge'){
  const {x,z,a}=list.find(q=>q.kind==='edge'),y=d.level(x,z)
  shot('seats',580,x-Math.sin(a)*3,y+.65,z+2.6,x,y+.32,z+.5)
 }
 if(what==='well'){
  const {x,z,y}=d.spring,t=120+list.find(q=>q.kind==='water').route.length/1.15
  for(const [name,at] of [['lower',2],['water',6.5],['lift',13.6],['home',18]])shot(name,t+at,x-3.2,y+2.05,z+3,x-.6,y+1,z)
 }
 if(what==='plaque'){
  const {x,y,z}=d.lots.find(p=>p.type==='well'),a=x>0?-.95:.95
  shot('engraved',580,x+2.82*Math.sin(a),y+1.59,z+2.82*Math.cos(a),x,y+.29,z)
 }
 if(what==='watch')for(const {x,y,z,f} of d.watches)
  shot(f<0?'log':'flags',580,x+f*3.4,y+2.1,z+3.2,x+f*.35,y+1.25,z)
 if(what==='birds'){
  const n=nest(world.atlas,d.port),from=d.local(n.x,n.z)
  for(const [label,t,h] of [['dry',590,false],['dive',600.35,false],['hover',582,true],['catch',587.15,true]]){
   const r=birdPath(h,t,n.y+.225)
   const x=from.x+r.x,z=from.z+r.z+(h?19:0),y=r.y+(h?0:n.y+.225)
   shot(label,t,x+1.65,y+.25,z+1.36,x,y,z)
  }
 }
 assert.ok(shots.length)
 p.shipless=false;w.time=shots[0].t;w.yearStart=yearStartFor(w.time,7,5)
 ashore(d.spawn.x,d.spawn.z,d.spawn.y,d.yaw)
},{framed:true,width:1280,height:720,quality:'high',options:{resolution:'full'}})
try{
 await v.key('F2')
 for(const s of shots){
  await v.frame.evaluate(s=>{
   kw.night.pose=c=>{c.position.set(...s.cam[0]);c.lookAt(...s.cam[1]);kw.w.time=s.t;return false}
  },s)
  await wait(s===shots[0]?3200:1800)
  await v.snap(s.label)
  if(what==='stalls')assert.ok(await v.frame.evaluate(closed=>kw.scenery.getObjectsByProperty('name',closed?'covers':'wares').some(m=>m.visible),s.label==='closed'))
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
