import {tierOf} from '../shared/ladder.js'
import {finishGear} from './tierSurface.js'
// A gun in front of one's own eyes: at the hip, along the sights, in the kick of a
// shot, and in both hands while it is being loaded. The numbers are in gunPoses.js.
import * as T from 'three'
import {firearm} from './firearms.js'
import {gunHand} from './gunHands.js'
import {kicks} from './gunPlay.js'
import {poses,acts,unit,size,soft,span} from './gunPoses.js'
import {followThrough} from './followThrough.js'
import {bayonet} from '../shared/arms.js'

const {sin,cos,PI,min,max}=Math,V=(x,y,z)=>new T.Vector3(x,y,z),{damp}=T.MathUtils
const cuff=V(.1,-.05,.99).normalize()
function blaze(){
 const c=document.createElement('canvas'),n=128;c.width=c.height=n
 const g=c.getContext('2d'),im=g.createImageData(n,n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x-63.5)/63.5,v=(y-63.5)/63.5,r=Math.hypot(u,v),a=Math.atan2(v,u)
  const petals=.42+.3*cos(a*5+1.3)*cos(a*2-.7)+.16*sin(a*11+2),k=max(0,1-r/max(.16,petals+.28)),b=min(1,k*k*2.6+max(0,1-r*3.4)*.9)
  im.data.set([255,190+65*min(1,b*1.2),90+165*b*b,255*min(1,b)],(y*n+x)*4)
 }
 g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const between={pistol:[[.14,'gun-hammer',1]]}
export function makeGunView(scene,pool,arms,reach){
 const mount=new T.Group(),held=new Map(),hands=[]
 mount.visible=false;scene.add(mount)
 for(const side of [1,-1]){
  const root=new T.Group(),shapes={}
  root.visible=false;scene.add(root)
  hands.push({side,root,shapes,sleeve:arms[side>0?0:1],p:root.position,q:root.quaternion,show(h){
   if(!shapes[h]){const g=shapes[h]=gunHand(h);g.scale.set(size*side,size,size);root.add(g)}
   for(const n in shapes)shapes[n].visible=n===h
  }})
 }
 const [right,left]=hands
 const fire=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:typeof document==='undefined'?null:blaze(),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}))
 fire.visible=false;fire.name='Muzzle flash';fire.renderOrder=5;scene.add(fire)
 // Spent cases on their way down.
 const base={p:V(),q:new T.Quaternion()},stage={p:V(),q:new T.Quaternion()},a={p:V(),q:new T.Quaternion()},b={p:V(),q:new T.Quaternion()},was={p:V(),q:new T.Quaternion()}
 const v=V(),u=V(),e=new T.Euler(0,0,0,'YXZ'),turn=new T.Quaternion(),heel=V(),side=V(),none={visible:false}
 const move={},blank=()=>({x:0,y:0,z:0,turn:0,turnY:0,spin:0,push:0})
 let seated=-1,k=null,gun=null,act=null,work=0,open=0,focus=0,run=0,last=-1,flashed=-9,stroke=null
 function take(kind){
  if(k===kind)return
  if(gun)mount.remove(gun.group)
  k=kind;act=null;work=open=0;stroke=null;last=seated=-1
  if(!held.has(k)){const g=firearm(k);g.group.scale.setScalar(unit);held.set(k,g)
   if(k==='musket'){const q=g.parts.grasp=new T.Group();q.userData.home=g.parts.rod.userData.home}}
  gun=held.get(k);mount.add(gun.group)
  for(const n in gun.parts)move[n]??=blank()
 }
 // Where a hand is that holds this, now, in front of the eye.
 function place(g,o){
  o.p.copy(g.p);o.q.copy(g.q)
  if(g.on==='view')return o
  const part=g.on&&gun.parts[g.on]
  if(part){
   v.copy(part.userData.home).multiplyScalar(unit);o.p.sub(v).applyQuaternion(part.quaternion).add(u.copy(part.position).multiplyScalar(unit));o.q.premultiply(part.quaternion)
  }
  o.p.applyQuaternion(mount.quaternion).add(mount.position);o.q.premultiply(mount.quaternion)
  return o
 }
 function track(hand,keys,t){
  let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++
  const [ta,ga]=keys[i],[tb,gb]=keys[i+1],s=ga===gb?0:soft(t,ta,tb)
  place(ga,a)
  if(s>0){
   place(gb,b);const d=a.p.distanceTo(b.p);a.p.lerp(b.p,s);a.q.slerp(b.q,s)
   // Hands go round things, not through them.
   a.p.y+=.1*d*sin(PI*s)*(ga.on==='view'||gb.on==='view'?.4:1);a.p.x+=.08*d*sin(PI*s)*hand.side
  }
  hand.p.copy(a.p);hand.q.copy(a.q);return (s<.5?ga:gb).hold
 }
 function carry(piece,hand,g,spot){
  const pinned=gun.parts[piece];turn.copy(g.q).invert().premultiply(hand.q)
  if(spot)v.set(...spot);else v.copy(pinned.userData.home)
  v.multiplyScalar(unit).sub(g.p).applyQuaternion(turn).add(hand.p)
  b.q.copy(mount.quaternion).invert();pinned.position.copy(v.sub(mount.position).applyQuaternion(b.q).multiplyScalar(1/unit));pinned.quaternion.copy(turn).premultiply(b.q)
 }
 function update(dt,g,play,o){
  const {p}=g,clock=g.clock??g.w?.time??0,{aim,x,lower,sway,step,breath,yawLag,pitchLag,fall,running}=o
  const kind=o.kind;take(kind);finishGear(gun.group,kind,tierOf(p,kind));const pos=poses[kind],kick=kicks[kind],age=clock-play.fired,load=play.load?.k===kind?play.load:null,A=acts[kind]
  // --- what the hands are doing
  if(load){act=load;work=min(1,work+dt*30)}
  else if(work>0){const quick=age<.35;work=max(0,work-dt*(quick?14:kind==='scatter'?9:7))}
  if(work<=0)act=null
  const t=act?act.t:0,w=soft(work,0,1)
  focus=damp(focus,aim&&!load&&!running?1:0,o.quick?40:kick.aim,dt);run=damp(run,running?1:0,9,dt)
  const f=focus*focus*(3-2*focus)
  // --- the pieces
  for(const n in gun.parts){const q=move[n];q.x=q.y=q.z=q.turn=q.turnY=q.spin=q.push=0}
  const loaded=play.left(kind)>0
  if(gun.parts.cock){
   const release=loaded?1-soft(age,.13,.24):1
   move.cock.turn=-.62*release*soft(age,0,.03)
   move.frizzen.turn=-.95*release*soft(age,.01,.05)
  }
  // What the gun says of itself between two shots.
  for(const [when,what,rate] of between[kind]||[])if(age>=when&&age-dt<when)g.sound?.emit?.(what,{rate,v:.8})
  if(act&&w>.02)A.move?.(t,move)
  move.trigger.turn=-.3*span(age,-.02,.01,.08,.16)
  for(const n in gun.parts){
   const q=gun.parts[n],d=move[n];q.position.copy(q.userData.home);q.position.x+=d.x;q.position.y+=d.y;q.position.z+=d.z;q.rotation.set(d.turn,d.turnY,d.spin)
  }
  // --- where the gun is
  const narrow=min(1,x/2.4)
  base.p.copy(pos.hip.p).setX(pos.hip.p.x*narrow).lerp(pos.run.p,run*(1-f)).lerp(pos.aim.p,f);base.q.copy(pos.hip.q).slerp(pos.run.q,run*(1-f)).slerp(pos.aim.q,f)
  const loose=1-f
  base.p.x+=(.075*sway-yawLag*1.1)*loose;base.p.y+=(.055*step+.028*breath-pitchLag*1.1-fall)*loose
  turn.setFromEuler(e.set((.012*step-pitchLag*.5+.004*breath)*loose+.0011*sin(clock*1.7)*f,(yawLag*.7+.018*sway)*loose+.0013*sin(clock*1.1)*f,(.02*sway+yawLag*.5)*loose+yawLag*.12*f));base.q.multiply(turn)
  if(act&&w>0){
   let i=0;const S=A.stage;while(i<S.length-2&&t>=S[i+1][0])i++
   const s=S[i][1]===S[i+1][1]?0:soft(t,S[i][0],S[i+1][0]),from=S[i][1]||base,to=S[i+1][1]||base
   stage.p.lerpVectors(from.p,to.p,s);stage.q.slerpQuaternions(from.q,to.q,s)
   stage.p.y+=(.04*step+.02*breath-fall*.6);stage.p.x+=.05*sway-yawLag*.5
   base.p.lerp(stage.p,w);base.q.slerp(stage.q,w)
  }
  mount.position.copy(base.p);mount.quaternion.copy(base.q)
  const punch=play.gun.x,rise=play.rise?.x??punch,calm=o.calm?.25:1
  mount.position.z+=kick.back*punch*calm*(1-.35*f);mount.position.y+=.12*kick.up*rise*calm*(1-f)
  turn.setFromEuler(e.set(kick.up*rise*calm*(1-.45*f),play.lean*.3*kick.up*rise*calm,kick.roll*rise*calm));mount.quaternion.multiply(turn)
  // Let a seated round or a closing breech reach the wrist.
  if(load&&seated>=0){
   const u=max(0,t-seated)*33,press=u*Math.exp(1-u)*calm
   mount.position.y-=.047*press
   turn.setFromEuler(e.set(-.018*press,0,.014*press));mount.quaternion.multiply(turn)
  }
  if(lower>0){mount.position.y-=5.6*lower;mount.position.z+=.5*lower;turn.setFromEuler(e.set(-.75*lower,.2*lower,.2*lower));mount.quaternion.multiply(turn)}
  if(gun.parts.blade){
   const fixed=!!bayonet(p);gun.parts.blade.visible=fixed
   if(fixed&&g.w)followThrough(gun,kind,mount,none,g,0)
  }
  // --- the hands on it
  const trigger=f>.4||age<.5?pos.fire:pos.rest;let R=trigger.hold,Lh=pos.left.hold
  place(trigger,a);right.p.copy(a.p);right.q.copy(a.q);place(pos.left,a);left.p.copy(a.p);left.q.copy(a.q)
  if(act&&w>0){
   for(const h of hands){
    was.p.copy(h.p);was.q.copy(h.q);const now=track(h,h===right?A.right:A.left,t)
    if(w<1){h.p.lerp(was.p,1-w);h.q.slerp(was.q,1-w)}
    if(w>.5)h===right?R=now:Lh=now
   }
  }
  for(const n in A.held){
   const [who,from,to,g,on,spot]=A.held[n],q=gun.parts[n],busy=act&&w>.5&&load
   const carried=busy&&t>=from&&t<to;q.visible=!!(busy&&t>=from&&(t<to||on))
   if(carried)carry(n,who==='right'?right:left,g,spot)
   else if(on&&q.visible){const d=gun.parts[on];q.position.copy(q.userData.home).sub(d.userData.home).applyQuaternion(d.quaternion).add(d.position);q.quaternion.copy(d.quaternion)}
  }
  // --- what falls out and what is heard
  if(load){
   const now=t;if(stroke!==load){stroke=load;last=seated=-1}
   // A server correction can put the hands a little earlier in the
   // same stroke. It must not seat the same round twice.
   for(const [when,what,vol] of A.say)if(when>last&&when<=now){
    if(what==='gun-ram')seated=when
    const rate=what==='gun-ram'&&when>1.4?.86:1
    g.sound?.emit?.(what,{v:vol??1,rate})
   }
   last=max(last,now)
  }else{stroke=null;seated=last=-1}
  // --- fire at the muzzle, for two frames or three
  fire.visible=age>=0&&age<.055&&!o.calm
  if(fire.visible){
   const s=1-age/.055;if(flashed!==play.shots){flashed=play.shots;fire.userData.a=Math.random()*6.28}
   fire.position.copy(gun.points.muzzle).multiplyScalar(unit).applyQuaternion(mount.quaternion).add(mount.position)
   fire.rotation.set(0,0,fire.userData.a);fire.scale.setScalar((kind==='pistol'?2:kind==='scatter'?4.2:3.2)*(.75+.5*s));fire.material.opacity=.4+.6*s;fire.material.color.setScalar(1.6+2.4*s)
   pool.color.setHex(0xffa54a);pool.position.copy(fire.position).multiplyScalar(.8);pool.position.y+=.6;pool.intensity=max(pool.intensity,2.4*s)
  }
  right.show(R);left.show(Lh)
  mount.visible=right.root.visible=true;left.root.visible=left.p.y>-4.6
  const up=act?w:0;arm(right,right.p.x+1.5-.4*f,right.p.y-1.7-1.9*f-1.3*up*(1-f)-2*lower,right.p.z+3-1.2*f-.9*up);arm(left,-x-.5-.6*up,-4.3-.9*up-3*lower,-1.2-.5*up)
  right.sleeve.visible=true;left.sleeve.visible=left.root.visible
  return f
 }
 function arm(hand,ex,ey,ez){
  heel.set(.07*hand.side,-.04,.8).applyQuaternion(hand.q).add(hand.p)
  reach(hand.sleeve,heel,ex,ey,ez,hand.q,hand.side,1,cuff)
 }
 // The muzzle on the screen, from -1 to 1, for whatever leaves it into the world.
 function tip(camera,o){return gun&&mount.visible?o.copy(gun.points.muzzle).multiplyScalar(unit).applyQuaternion(mount.quaternion).add(mount.position).project(camera):o.set(0,0,0)}
 function hide(){mount.visible=right.root.visible=left.root.visible=fire.visible=false;k=gun?k:null}
 return {update,hide,tip,mount,get gun(){return gun},hands,get focus(){return focus}}
}
