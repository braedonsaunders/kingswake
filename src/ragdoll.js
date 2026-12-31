import * as T from 'three'

// A body with nobody left in it. Fourteen joints on sticks, thrown by the blow
// that did it, folded over whatever ground there is, and put back on the bones
// each frame. What was in the hand comes loose and lands by itself.
const {max,min,hypot,sqrt}=Math
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const down=V(0,-1,0),ahead=V(0,0,-1),up=V(0,1,0)
const names=['thigh-1','thigh1','arm-1','arm1','head','crown','elbow-1','elbow1','hand-1','hand1','calf-1','calf1','foot-1','foot1']
const id=Object.fromEntries(names.map((n,i)=>[n,i]))
const girth=[.115,.115,.1,.1,.09,.1,.05,.05,.04,.04,.065,.065,.07,.07]
const mass=[3,3,2.4,2.4,1.6,1.3,1,1,.7,.7,1.4,1.4,1,1]
const trunk=['thigh-1','thigh1','arm-1','arm1','head'].map(n=>id[n])
const sticks=[]
for(let i=0;i<trunk.length;i++)for(let j=0;j<i;j++)sticks.push([trunk[i],trunk[j],i>1===j>1?1:.62])
sticks.push([id.head,id.crown,1],[id.crown,id['arm-1'],.3],[id.crown,id.arm1,.3])
for(const s of ['-1','1'])for(const [a,b] of [['arm','elbow'],['elbow','hand'],['thigh','calf'],['calf','foot']])sticks.push([id[a+s],id[b+s],1])
const every=names.flatMap((_,i)=>names.slice(0,i).map((_,j)=>[i,j]))
// Joints that may come no nearer than this: a knee to a shoulder, a heel to a hip.
const apart=[['calf-1','calf1',.15],['foot-1','foot1',.14],...['-1','1'].flatMap(s=>[['foot'+s,'thigh'+s,.4],['calf'+s,'arm'+s,.44],['hand'+s,'arm'+s,.2],['elbow'+s,'thigh'+s,.16],['hand'+s,'head',.17]])].map(([a,b,d])=>[id[a],id[b],d])
const STEP=1/120

export function ragdoll({group,bones,weapon,grasp},{x=0,z=0,force=2.4,high=1.3,lift=.7,twist=0,support=0,knee=0,vx=0,vz=0,up:rise=0,random=Math.random}={},height){
 group.updateMatrixWorld(true)
 // The sticks know only the ends of each limb. Keep the twist of the
 // last pose for the first few steps, especially for riders and seats.
 const start=new Map()
 for(const b of Object.values(bones))if(b.isBone)start.set(b,b.quaternion.clone())
 const first=group.quaternion.clone().multiply(bones.hips.quaternion)
 start.set(bones.hips,first)
 const hip=bones.hips.getWorldPosition(V())
 const pts=names.map(n=>n==='crown'?bones.head.localToWorld(V(0,.2,0)):bones[n].getWorldPosition(V()))
 const travel=pts.map(()=>V()),old=pts.map(p=>p.clone()),rest=sticks.map(([a,b])=>pts[a].distanceTo(pts[b])),shape=every.map(([a,b])=>pts[a].distanceTo(pts[b]))
 const base=Math.min(pts[id['foot-1']].y,pts[id.foot1].y)-.07,sign=Math.sign(bones.thigh1.position.x)||1
 const d=V(),mid=V(),top=V(),X=V(),Y=V(),Z=V(),f=V(),v=V(),basis=new T.Matrix4()
 front()
 // A rider has no planted foot to catch their weight.
 if(base>height(mid.x,mid.z)+.24)support=0
 const standing=mid.y
 // The blow: hardest where it landed, and enough of a turn to spin him.
 for(const [i,p] of pts.entries()){
  const h=p.y-base,near=max(0,1-Math.abs(h-high)/1.15),k=force*(.28+.9*near)*(i>9?.5:1)
  const side=twist*force*.42*near*(i===id.arm1||i===id.elbow1||i===id.hand1?1:i===id['arm-1']||i===id['elbow-1']||i===id['hand-1']?-1:0)
  old[i].x-=STEP*(vx+x*k-z*.2*twist*k+(random()-.5)*.35+x*side)
  old[i].z-=STEP*(vz+z*k+x*.2*twist*k+(random()-.5)*.35+z*side)
  old[i].y-=STEP*(rise+lift*force*.36*near)
  if(i===10||i===11){
   const buckle=(i===10?-1:1)===knee?2.9:.65+random()*.6
   old[i].x-=STEP*f.x*buckle;old[i].z-=STEP*f.z*buckle
  }
 }
 // The weapon, let go of.
 let arm=null
 if(weapon){
  const size=(weapon.geometry.boundingBox||(weapon.geometry.computeBoundingBox(),weapon.geometry.boundingBox)),reach=max(.35,-size.min.z)
  const root=group.parent,g=weapon.localToWorld(V()),t=weapon.localToWorld(V(0,0,-reach)),q=weapon.getWorldQuaternion(new T.Quaternion())
  weapon.removeFromParent();root.add(weapon)
  arm={g,t,g0:g.clone().addScaledVector(V(x*force*.35+(random()-.5),1+random(),z*force*.35+(random()-.5)),-STEP),t0:t.clone().addScaledVector(V(x*force*.5+(random()-.5)*3,1.6*random(),z*force*.5+(random()-.5)*3),-STEP),reach,q,dir:t.clone().sub(g).normalize()}
 }
 grasp?.(-1,.3);grasp?.(1,.25)
 const hipsQ=new T.Quaternion(),chestQ=new T.Quaternion(),q=new T.Quaternion(),p1=new T.Quaternion(),inv=new T.Quaternion(),root=new T.Quaternion()
 const seat=bones.thigh1.position.clone().add(bones['thigh-1'].position).multiplyScalar(.5)
 const loose=new T.Quaternion().setFromEuler(new T.Euler(-.5,0,0)),limp=new T.Quaternion().setFromEuler(new T.Euler(-.35,0,0))
 let age=0,spare=0,still=0,landed=false
 function pull(a,b,want,k){
  d.subVectors(pts[b],pts[a]);const l=d.length()||1e-5,w=mass[a]+mass[b],e=(l-want)/l*k
  pts[a].addScaledVector(d,e*mass[b]/w);pts[b].addScaledVector(d,-e*mass[a]/w)
 }
 function front(){
  mid.addVectors(pts[0],pts[1]).multiplyScalar(.5);top.addVectors(pts[2],pts[3]).multiplyScalar(.5)
  X.subVectors(pts[1],pts[0]).multiplyScalar(sign);Y.subVectors(top,mid);Z.crossVectors(X,Y).normalize();f.copy(Z).negate()
 }
 function step(){
  age+=STEP
  const brace=support?min(1,max(0,(support+.1-age)/.14)):0
  const hold=.16*max(0,1-age/(.19+support*.65))**2,thick=.9965
  for(const [i,p] of pts.entries()){
   const o=old[i];v.subVectors(p,o).multiplyScalar(thick);o.copy(p)
   // Let the trunk stagger over the supporting foot before it gives
   // way. Lose height gradually, never lock the direction of travel.
   if(brace&&i<2)v.y+=brace*max(0,min(.002,(standing-.27*age-p.y)*.11-v.y))
   v.y-=9.81*STEP*STEP
   travel[i].copy(v)
   p.add(v)
  }
  for(let n=0;n<7;n++){
   if(hold>.002)for(const [i,[a,b]] of every.entries())pull(a,b,shape[i],hold)
   for(const [i,[a,b,k]] of sticks.entries())pull(a,b,rest[i],k)
   for(const [a,b,near] of apart)if(pts[a].distanceTo(pts[b])<near)pull(a,b,near,.5)
   // Knees fold one way only, and a hip does not swing far behind.
   front()
   for(const s of [0,1]){
    const h=pts[s],k=pts[10+s],a=pts[12+s]
    let c=d.addVectors(h,a).multiplyScalar(-.5).add(k).dot(f)
    if(c<0){k.addScaledVector(f,-c*.5);h.addScaledVector(f,c*.15);a.addScaledVector(f,c*.35)}
    c=d.subVectors(k,h).dot(f)+.2
    if(c<0){k.addScaledVector(f,-c*.7);h.addScaledVector(f,c*.2)}
   }
   for(const [i,p] of pts.entries()){const g=height(p.x,p.z)+girth[i];if(p.y<g)p.y=g}
  }
  let moving=0
  for(const [i,p] of pts.entries()){
   const o=old[i]
   // Separating an elbow from the hip or a boot from the ground is
   // a pose correction. Feeding it back as speed can vault the body
   // over its head, particularly when both hands start below the waist.
   if(age<.1){
    v.subVectors(p,o).sub(travel[i])
    o.addScaledVector(v,.92*(1-age/.1))
   }
   if(p.y<height(p.x,p.z)+girth[i]+.004){
    if(!landed&&i<6&&o.y-p.y>.6*STEP){landed=true;body.thud=o.y-p.y}
    o.x+=(p.x-o.x)*.13;o.z+=(p.z-o.z)*.13;o.y=p.y+min(0,(p.y-o.y)*.2)
   }
   if(landed&&i>=10&&p.y>o.y)o.y+=(p.y-o.y)*.28
   moving=max(moving,p.distanceTo(o))
  }
  still=moving<.35*STEP?still+STEP:0
  if(arm){
   for(const [p,o] of [[arm.g,arm.g0],[arm.t,arm.t0]]){
    v.subVectors(p,o).multiplyScalar(.998);o.copy(p);p.add(v);p.y-=9.81*STEP*STEP
   }
   for(let n=0;n<3;n++){
    d.subVectors(arm.t,arm.g);const l=d.length()||1e-5;d.multiplyScalar((l-arm.reach)/l*.5);arm.g.add(d);arm.t.sub(d)
    for(const [p,o] of [[arm.g,arm.g0],[arm.t,arm.t0]]){
     const g=height(p.x,p.z)+.035
     if(p.y>=g)continue
     const fall=o.y-p.y;p.y=g
     if(!arm.rang&&fall>1.2*STEP){arm.rang=true;body.clang=true}
     o.x+=(p.x-o.x)*.12;o.z+=(p.z-o.z)*.12
     if(!n)o.y=g-max(0,fall)*.32
    }
   }
  }
 }
 function limb(bone,parentQ,a,b,relax){
  d.subVectors(pts[b],pts[a]).normalize();v.copy(down).applyQuaternion(parentQ)
  q.setFromUnitVectors(v,d).multiply(parentQ)
  bone.quaternion.copy(inv.copy(parentQ).invert().multiply(q))
  return q
 }
 function pose(){
  front();Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z).normalize();Y.normalize()
  hipsQ.setFromRotationMatrix(basis.makeBasis(X,Y,Z))
  // The root goes along, so that he is still drawn if he rolls off somewhere.
  group.position.set(mid.x,mid.y-.4,mid.z);group.quaternion.identity()
  bones.hips.quaternion.copy(hipsQ)
  bones.hips.position.copy(mid).sub(group.position).divide(group.scale).sub(v.copy(seat).applyQuaternion(hipsQ))
  X.subVectors(pts[3],pts[2]).multiplyScalar(sign);Y.subVectors(pts[4],mid);Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z).normalize();Y.normalize()
  chestQ.setFromRotationMatrix(basis.makeBasis(X,Y,Z))
  bones.chest.quaternion.copy(root.copy(hipsQ).invert().multiply(chestQ))
  d.subVectors(pts[5],pts[4]).normalize()
  q.setFromUnitVectors(Y,d);root.identity().slerp(q,min(1,1.05/max(.01,2*Math.acos(min(1,Math.abs(q.w))))))
  bones.head.quaternion.copy(inv.copy(chestQ).invert().multiply(root.multiply(chestQ)))
  const ease=min(1,age*2.4)
  for(const [n,s] of ['-1','1'].entries()){
   p1.copy(limb(bones['arm'+s],chestQ,2+n,6+n));limb(bones['elbow'+s],p1,6+n,8+n)
   bones['hand'+s].quaternion.slerp(limp,.05*ease)
   p1.copy(limb(bones['thigh'+s],hipsQ,n,10+n));limb(bones['calf'+s],p1,10+n,12+n)
   bones['foot'+s].quaternion.slerp(loose,.05*ease)
  }
  for(const k of ['mantle','hem'])if(bones[k])bones[k].rotation.set(bones[k].rotation.x*.9,bones[k].rotation.y*.9,bones[k].rotation.z*.9)
  if(age<.12){
   const k=(1-age/.12)**2
   for(const [b,q] of start)b.quaternion.slerp(q,k)
   bones.hips.position.lerp(v.copy(hip).sub(group.position).divide(group.scale),k)
  }else if(start.size)start.clear()
  if(bones.lids)bones.lids.scale.set(1+min(1,age*3),1.35,1)
  if(bones.jaw)bones.jaw.rotation.x=-.035*ease
  if(bones.shield)bones.shield.rotation.y*=.96
  if(arm){
   d.subVectors(arm.t,arm.g).normalize();q.setFromUnitVectors(arm.dir,d);arm.q.premultiply(q).normalize();arm.dir.copy(d)
   weapon.position.copy(arm.g);weapon.quaternion.copy(arm.q)
  }
 }
 const body={group,points:pts,age:0,asleep:false,thud:0,clang:false,update(dt){
  body.age+=dt
  if(body.asleep)return
  spare=min(.1,spare+dt)
  while(spare>=STEP){spare-=STEP;step()}
  pose()
  if(still>.6||age>7)body.asleep=true
 },sink(y){group.position.y-=y;if(weapon)weapon.position.y-=y},
 dispose(){group.removeFromParent();weapon?.removeFromParent();group.traverse(m=>m.skeleton?.dispose())}}
 return body
}
