import {treadCartPos,sawPos,churnPos} from '../shared/pair.js'
import {handles,climbing} from './peerPose.js'
import {Vector3} from 'three'
import {poses} from './folk.js'
import {single,has} from './props.js'
import {errand} from './errands.js'
// What a friend is doing when they are not walking about: sitting on a bench,
// kneeling over somebody, lying where they fell. Laid over the walking figure
// after it has moved, and measured from the ground they stand on.
const {sin,PI,min,max}=Math
const step=(t,a,b)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
// Sat on the ground with their back to nothing, one hand to their ribs.
function down(o,b,t,k,help){
 const s=sin(t*1.5),fall=step(k,0,.55),lie=1-fall,lift=help*.16
 b.hips.position.y+=(.13+lift-b.hips.position.y)*fall;b.hips.position.z=.06*fall;b.hips.rotation.set(.34*fall-.1*help,0,.05*fall)
 b.chest.rotation.set((.2+.05*s-.35*help)*fall,.1*fall,-.09*fall);b.head.rotation.set((-.52+.09*s+.4*help)*fall,.2*sin(t*.4)*fall,.16*fall)
 const [[tr,cr,fr],[tl,cl,fl]]=b.legs
 tr.rotation.x=1.2*fall;cr.rotation.x=-.12*fall;fr.rotation.set(-.2,-.25,0);tr.rotation.z=-.16*fall
 tl.rotation.x=(1.78+.03*s)*fall;cl.rotation.x=-1.32*fall;fl.rotation.set(.1,0,0);tl.rotation.z=.12*fall
 b.armR.rotation.set(-.5*fall,0,-.3-.1*lie);b.elbR.rotation.set(.06,0,0);b.handR.rotation.set(1.25*fall,0,0)
 b.armL.rotation.set((.58+.04*s)*fall+help*.8,-.1,.2);b.elbL.rotation.set((1.62-help*.9)*fall,.95*(1-help),0);b.handL.rotation.set(-.2,0,0)
 o.grasp(-1,.1);o.grasp(1,.35-.2*help)
}
// On one knee, with both arms under somebody.
function kneel(o,b,t,k){
 const s=sin(t*2.4)*.03
 b.hips.position.y+=(.47-b.hips.position.y)*k;b.hips.position.z=.05*k
 const [[tr,cr,fr],[tl,cl,fl]]=b.legs
 tr.rotation.x=.12*k;cr.rotation.x=-1.62*k;fr.rotation.x=-.35*k;tl.rotation.x=1.5*k;cl.rotation.x=-1.52*k;fl.rotation.x=.04
 b.chest.rotation.set((-.5+s)*k,0,0);b.head.rotation.set(-.12*k,.1*sin(t*.9),0)
 b.armR.rotation.set((1.0+s*2)*k,0,-.12);b.elbR.rotation.set(.3,0,0);b.armL.rotation.set((1.08-s*2)*k,0,.12);b.elbL.rotation.set(.34,0,0);o.grasp(-1,.5);o.grasp(1,.5)
}
function asleep(o,b,t){
 const s=sin(t*1.1)
 b.hips.position.set(0,.13,.1);b.hips.rotation.set(PI/2-.02,0,0);b.chest.rotation.set(.02+.012*s,0,0);b.head.rotation.set(.12,.5,0)
 for(const [i,[a,c,f]] of b.legs.entries()){a.rotation.set(.1+.16*i,0,(i?1:-1)*.05);c.rotation.x=-.2-.2*i;f.rotation.x=-.5}
 b.armR.rotation.set(.25,0,-.12);b.elbR.rotation.set(1.35,-.9,0);b.armL.rotation.set(.1,0,.14);b.elbL.rotation.set(.3,0,0);o.grasp(-1,.3);o.grasp(1,.3)
}
const across=new Vector3(),at=new Vector3(),way=new Vector3(),knuckles=new Vector3()
// In a skiff, with an oar in each fist, or as a guest in the stern.
function afloat(o,b,t,{oars:m,bucket}){
 poses.sit(b,t)
 // The floorboards are only a foot below the thwart. Brace both
 // heels forward so the boots meet the boards instead of passing through.
 for(const [thigh,calf,foot] of b.legs){
  thigh.rotation.x=1.60
  calf.rotation.x=-.95
  foot.rotation.x=-.62
 }
 const reach=bucket?.reach||0
 if(!m){b.armL.rotation.x=.5;b.armR.rotation.x=.46}
 if(!m&&!reach)return
 const s=m?sin(m.beat)*max(Math.abs(m.l),Math.abs(m.r))*(m.l+m.r<0?-1:1):0
 b.chest.rotation.set(-.1-.24*s-.18*reach,0,-.19*reach*(bucket?.side||0))
 b.head.rotation.set(.06+.2*s,.12*sin(t*.4),0);o.group.updateMatrixWorld(true)
 m?.root.grips.forEach((g,i)=>{const e=i?1:-1;g.getWorldPosition(at);o.group.worldToLocal(at);o.grasp(e,1)
  g.parent.getWorldPosition(way);o.group.worldToLocal(way);way.subVectors(at,way).normalize()
  // The shaft sits inside the fingers, a radius below the palm.
  knuckles.set(-e*.12,-.42,-.9)
  at.addScaledVector(across.crossVectors(knuckles,way).normalize(),e*.024)
  o.hold(e,at,way,1,knuckles)})
 if(reach){
  const e=bucket.side
  bucket.handle.getWorldPosition(at);o.group.worldToLocal(at)
  o.hold(e,at,way.set(0,0,-1),reach,knuckles.set(-e*.21,-.93,-.17))
  o.grasp(e,1)
 }
}
// Where the figure should be put, before it is posed: a seat is not where the
// feet were, and the boards hold a person by the neck.
export const placed=(p,q)=>{const d=p.doing;return d&&!p.down&&['sit','sleep'].includes(d.k)?{...q,x:d.x,z:d.z,yaw:d.yaw}:q}
export function posture(o,p,t,q,thief,w){
 const b=handles(o),d=p.doing
 o.tale??={k:'',at:t}
 const k=p.down?'down':q?.rung?'climb':o.aboard?'row':p.lifting?'help':p.justice?.boards?'boards':d?.k||(p.tuneEnd>(o.time??0)?'lute':p.sign?'sign'+p.sign.n:'')
 if(k!==o.tale.k){o.tale={k,at:t};if(o.lute)o.lute.visible=false}
 const since=t-o.tale.at
 if(k==='climb')climbing(o,b,o.group.position.y)
 else if(k==='down')down(o,b,t,since*1.4,o.help=(o.help||0)+((p.down.by?.35+.65*p.down.k:0)-(o.help||0))*.12)
 else if(k==='help')kneel(o,b,t,step(since,0,.35))
 else if(k==='boards')thief?.lock({group:o.group,b,grasp:o.grasp,get bend(){return o.bend},set bend(v){o.bend=v},hit:-9},t)
 else if(k==='sit'){poses.sit(b,t+p.id*3);b.hips.position.y=max(.2,d.y-q.y+.09);if(d.table){b.chest.rotation.x=-.16;b.armL.rotation.x=.85;b.armR.rotation.x=.8;b.elbL.rotation.x=.75;b.elbR.rotation.x=.8}
  // A hand on either knee.
  else if(o.hold){o.group.updateMatrixWorld(true);for(const [e,n] of [[-1,0],[1,1]]){b.legs[n][1].getWorldPosition(at);o.group.worldToLocal(at);at.y+=.122;at.z+=.05;o.hold(e,at,way.set(-e,.05,.12),1,knuckles.set(-e*.12,-.3,-.94));o.grasp(e,.18)}}}
 else if(k==='dance'){
  if(d?.track?.pair!=null||d?.track?.solo)poses.waltz(b,t,o,{role:d.track.role||0,time:o.time??t,scale:o.group?.scale?.y||1})
  else poses.dance(b,t,o)
 }
 else if(k==='witness')poses.witness(b,t,o,{role:d?.track?.role||0})
 else if(k==='duet')poses.duet(b,t,o,{role:d?.track?.role||0})
 else if(k==='signal')poses.signal(b,t,o,{role:d?.track?.role||0})
 else if(k==='treadCart'){const hc=treadCartPos(w?.province?.sites?.state?.[d?.track?.site+'.trolley'],o.time??t);poses.treadCart(b,t,o,{role:d?.track?.role||0,beam:hc.beam,brake:hc.brake,scale:o.group?.scale?.y||1})}
 else if(k==='saw'){const sw=sawPos(w?.province?.sites?.state?.[d?.track?.site+'.saw'],o.time??t);poses.saw(b,t,o,{role:d?.track?.role||0,sawX:sw.x,cut:sw.c,scale:o.group?.scale?.y||1})}
 else if(k==='churn'){const ch=churnPos(w?.province?.sites?.state?.[d?.track?.site+'.churn'],o.time??t);poses.churn(b,t,o,{role:d?.track?.role||0,crank:ch.crank,scale:o.group?.scale?.y||1})}
 else if(k==='row')afloat(o,b,t,o.aboard)
 else if(p.sign&&k==='sign'+p.sign.n){
  // Up out of whatever they stood like, and back down into it.
  (o.habit??=errand(o.group)).do(p.sign.k,min(step(since,0,.35),step(p.sign.until-(o.time??0),0,.35)),since,{since})
  o.grasp(1,p.sign.k==='cheer'?1:.05);o.grasp(-1,p.sign.k==='cheer'?.8:.1)
 }
 else if(k==='sleep'){asleep(o,b,t);b.hips.position.y+=max(0,d.y-q.y)}
 else if(k==='lute'){
  if(!o.lute&&has('lute')){const m=o.lute=single('lute');m.position.set(-.02,.09,-.225);m.rotation.set(0,PI,-1.2,'YXZ');b.chest.add(m)}
  if(o.lute)o.lute.visible=true;poses.lute(b,t,o,{sits:false});o.mirror();o.grasp(1,.35);o.grasp(-1,.75)
  o.hold(-1,at.set(-.35+.03*sin(t*1.7),1.29-.01*sin(t*1.7),-.3),way.set(.3,.9,-.4))
 }
 return k
}
