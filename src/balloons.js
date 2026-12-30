import {warmLayout} from './webgpu/warmLayout.js'
import * as T from 'three'
import './balloon.css'
import {makeBalloon,burning,burnerY} from './balloon.js'
import {makeFolk} from './folk.js'
import {makePerson} from './people.js'
import {curve} from './masonry.js'
import {route,aloft,gone,back} from '../shared/flight.js'
import {siteById} from '../shared/sites.js'
import {pilots} from './siteBalloons.js'
const {sin,cos,PI,abs,min,max,hypot,floor,atan2}=Math
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// Everything up there. The three that carry people, and the Wednesday Club,
// who go round and round the lake and have never been known to land.
const clubs=[
 {id:'club0',long:1500,phase:.12,high:95,pts:[[-21500,1900],[-24800,2600],[-28200,2300],[-30800,3000],[-32400,1300],[-33700,-300],[-31500,-1500],[-27500,-700],[-23500,-900]]},
 {id:'club2',long:1700,phase:.6,high:150,pts:[[-20500,2300],[-23600,1000],[-27300,1700],[-31500,2300],[-34600,700],[-33200,-1900],[-28600,-1700],[-24300,-200]]},
 {id:'club1',long:2600,phase:.3,high:130,pts:[[-15500,300],[-9500,-1800],[-2500,-5200],[3000,-3000],[9500,-4200],[14500,-2200],[9500,2600],[1500,2000],[-6500,1700]]},
 {id:'club0',long:2300,phase:.72,high:160,pts:[[20500,-700],[24500,-3300],[27500,-5600],[33000,-5200],[36500,-1800],[38600,1900],[36000,5400],[30000,4300],[24000,3600]]}
]
const loops=clubs.map(c=>{const n=c.pts.length,p=curve([...c.pts,...c.pts,...c.pts].map(([x,z])=>[x,z,0]),16);return p.slice(n*16,n*32+1)})
const clubAt=(i,time)=>{const c=clubs[i],l=loops[i],u=((time/c.long+c.phase)%1+1)%1*(l.length-1),k=floor(u),f=u-k,p=l[k],q=l[min(k+1,l.length-1)];return {x:p[0]+(q[0]-p[0])*f,z:p[1]+(q[1]-p[1])*f,y:c.high+18*sin(time*.021+i*2)+7*sin(time*.05+i)}}

export function makeBalloons(scene,chart,g,palette){
 const up=new Map(),flown=new Map()
 let clock=0,ride=null,lined=false
 const caption=document.createElement('div');caption.id='remark';caption.setAttribute('role','status');document.body.append(caption)
 const dark=document.createElement('div');dark.id='doze';document.body.append(dark)
 const doze=(s,then)=>{dark.style.transition='none';dark.style.opacity=1;void dark.offsetWidth;dark.style.transition=`opacity ${s}s ease-in .25s`;dark.style.opacity=0;then?.()}
 function tick(dt){
  const now=g.w.time,off=now-clock
  if(abs(off)>1.2)clock=now;else clock+=dt+(off-dt*.5)*min(1,dt*1.6)
 }
 const kitOf=root=>({root,site:{id:'aloft',get yaw(){return root.rotation.y}},palette,toWorld:(x,z)=>{const a=root.rotation.y;return {x:root.position.x+cos(a)*x+sin(a)*z,z:root.position.z-sin(a)*x+cos(a)*z}}})
 function launch(key,id){
  const b=makeBalloon(id,palette);scene.add(b.root)
  // Only a close pass sees inside the envelope. Use the first balloon's
  // cloth and maps, but keep the sample when that balloon departs.
  if(!lined){
   const lining=b.top.children.find(m=>m.material.side===T.BackSide)
   warmLayout(scene,new T.Mesh(new T.PlaneGeometry(),lining.material.clone()))
   lined=true
  }
  const who=pilots[id]||{as:'merchant',dye:0x5a4a6b}
  const e={b,id,crew:new Map(),folk:makeFolk(kitOf(b.root),[{...who,id:'pilot',x:-.52,z:-.58,y:.02,a:.25,far:160,holds:[],pose:pilots[id]?undefined:'lean',turns:true}])}
  up.set(key,e);return e
 }
 function drop(key){const e=up.get(key);e.folk.dispose();for(const m of e.crew.values())m.group.removeFromParent();e.b.dispose();up.delete(key)}
 const place=(e,q,a,t)=>{const r=e.b.root;r.position.set(q.x,q.y,q.z);r.rotation.set(.012*sin(t*.5),a,.014*cos(t*.37))}
 // Once it is up it turns to face the way it is going.
 const heading=(plan,t)=>{
  const a=siteById.get(plan.from).yaw||0,k=min(t,plan.time-34),p=aloft(plan,max(16,k-10)),q=aloft(plan,max(30,k+10)),b=atan2(q.x-p.x,q.z-p.z)
  return a+atan2(sin(b-a),cos(b-a))*smooth((t-13)/22)
 }
 // Where the owner of this screen is standing, worked out before the camera is.
 const lean={x:.3,z:.8,vx:0,vz:0},reach={x:1.42,z:1.2}
 function carry(dt,q){
  tick(dt)
  const f=g.p.flight,plan=f&&route(f.key)
  document.body.classList.toggle('aloft',!!plan)
  if(!plan){if(ride){ride=null;caption.classList.remove('on')}return false}
  const t=clock-f.at
  if(!ride||ride.key!==f.key){ride={key:f.key,at:f.at,said:-1,t};lean.x=.35-.9*((f.seat||0)%3===1);lean.z=.56-.7*((f.seat||0)%3===2);doze(.8)}
  if(abs(ride.at-f.at)>1){ride.at=f.at;ride.said=plan.says.findLastIndex(s=>s.t<t);doze(2.6);caption.classList.remove('on')}
  ride.t=t;ride.plan=plan
  const i=g.mode==='play'&&g.lean||{fwd:0,right:0},yaw=q.yaw,a=heading(plan,t),k=1-Math.exp(-9*dt)
  // Along the way they are looking, and then into the turned basket.
  const wx=1.5*(i.fwd*sin(yaw)+i.right*cos(yaw)),wz=1.5*(i.right*sin(yaw)-i.fwd*cos(yaw))
  lean.vx+=(cos(a)*wx-sin(a)*wz-lean.vx)*k;lean.vz+=(sin(a)*wx+cos(a)*wz-lean.vz)*k
  lean.x+=lean.vx*dt;lean.z+=lean.vz*dt
  // Round the pilot, who does not move over.
  const dx=lean.x+.52,dz=lean.z+.58,d=hypot(dx,dz)||1;if(d<.62){lean.x=-.52+dx/d*.62;lean.z=-.58+dz/d*.62}
  // As far out over the rail as anybody sensible would go, and then a little.
  lean.x=max(-reach.x,min(reach.x,lean.x));lean.z=max(-reach.z,min(reach.z,lean.z))
  const p=aloft(plan,t),was=q.steps;ride.at3=p
  q.x=p.x+cos(a)*lean.x+sin(a)*lean.z;q.z=p.z-sin(a)*lean.x+cos(a)*lean.z;q.y=p.y+.02;q.swim=false;q.lift=0;q.depth=0
  q.steps=was+hypot(lean.vx,lean.vz)*dt*.6
  // The pilot has said all of this before, and is going to say it again.
  const say=plan.says.findLastIndex(s=>s.t<=t)
  if(say>ride.said){ride.said=say;const s=plan.says[say];if(t-s.t<4){caption.innerHTML=`<b>${pilots[plan.from].name}</b><span>${s.line}</span>`;caption.classList.add('on');ride.off=t+max(5.5,2.6+s.line.length*.062);g.sound?.say(s.line,{voice:pilots[plan.from].name,rank:4,subtitle:false})}}
  if(ride.off&&t>ride.off){caption.classList.remove('on');ride.off=0}
  caption.hidden=g.mode==='menu'||g.mode==='dialog'
  return true
 }
 const lamp={at:new T.Vector3(),colour:0xff9a48,power:0,reach:16}
 let lit=0
 function update(dt,camera){
  if(!ride)tick(dt)
  const eye=camera.position,day=g.day??1,seen=new Set()
  lit=0
  for(const p of g.players){
   const f=p.id===g.p.id?g.p.flight:p.flight,plan=f&&route(f.key)
   if(!plan)continue
   flown.set(plan.from,max(flown.get(plan.from)??-1e9,f.at))
   const key=f.key+'@'+f.at,t=clock-f.at,q=aloft(plan,t),d=hypot(q.x-eye.x,q.y-eye.y,q.z-eye.z)
   if(t<-.1&&p.id!==g.p.id||d>9000)continue
   seen.add(key)
   const e=up.get(key)||launch(key,plan.from)
   if(e.stamp!==g.clock){
    e.stamp=g.clock;e.last=q;place(e,q,heading(plan,t),t)
    const k=burning(t);e.b.update({t:g.clock,k,day,d});e.folk.update({t:g.clock,g,camera,night:1-day})
    if(k>.05&&d<40){lit=max(lit,k*(1-d/40));lamp.at.set(q.x,q.y+burnerY+.5,q.z)}
    if(k>.5&&!e.roar){e.roar=true;g.sound?.near?g.sound.near('burner',{x:q.x,y:q.y+burnerY,z:q.z},g.walker||g.p.ship):0}
    if(k<.05)e.roar=false
   }
   if(p.id===g.p.id)continue
   // Somebody else, holding on.
   let m=e.crew.get(p.id)
   if(!m){m=makePerson('player');e.b.root.add(m.group);e.crew.set(p.id,m);const s=(f.seat||0)%3;m.group.position.set(s===1?-.4:.55,.02,s===2?-.3:.45)}
   m.group.rotation.y=-(p.travel?.yaw||0)-e.b.root.rotation.y;m.group.visible=d<200;m.update(g.clock,0,0,false,p,g.w.time);e.crewed=g.clock
  }
  // One that has been left behind goes up again on its own, still arguing.
  for(const [key,e] of up){
   if(seen.has(key)||key.startsWith('club'))continue
   e.since??=clock
   for(const [id,m] of e.crew){m.group.removeFromParent();e.crew.delete(id)}
   const t=clock-e.since,q=e.last,h=smooth(t/46);if(t>46||!q){drop(key);continue}
   const k=burning(max(0,t+.4));place(e,{x:q.x+70*h*sin(q.x)*h,y:q.y+230*h*h**.35,z:q.z+70*h*cos(q.x)*h},e.b.root.rotation.y,t)
   const d=e.b.root.position.distanceTo(eye);e.b.update({t:g.clock,k,day,d});e.folk.update({t:g.clock,g,camera,night:1-day})
   if(k>.5&&!e.roar&&d<120){e.roar=true;g.sound?.near?.('burner',e.b.root.position,g.walker||g.p.ship)}if(k<.05)e.roar=false
  }
  for(let i=0;i<clubs.length;i++){
   const key='club'+i,q=clubAt(i,clock),d=hypot(q.x-eye.x,q.y-eye.y,q.z-eye.z),e=up.get(key)
   if(d>6500){if(e)drop(key);continue}
   const o=e||launch(key,clubs[i].id);place(o,q,i+clock*.006,clock+i*9);o.b.update({t:g.clock+i*3,k:burning(20+(clock+i*5)%465),day,d});if(d<200)o.folk.update({t:g.clock,g,camera,night:1-day});else o.folk.all[0].group.visible=false
  }
 }
 function shine(){if(lit<.02)return null;lamp.power=26*lit*(1+.12*sin(g.clock*27));return lamp}
 // Where the balloon that lives at a mooring has got to. 0 is on its berth.
 function height(id){
  const s=clock-(flown.get(id)??-1e9)
  if(s<=0||s>=gone+back)return 0
  return s<gone?Infinity:190*(1-smooth((s-gone)/back))**1.3
 }
 const ends=()=>ride&&{t:ride.t,left:ride.plan.time-ride.t,name:{westair:'West Reach',roundair:'Round Bay',eastair:'Callander'}[ride.plan.to]}
 return {carry,update,shine,height,away:id=>height(id)>.3,ends,get riding(){return !!ride},burning}
}
