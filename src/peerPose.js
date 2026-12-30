const {min,max,sin}=Math
const step=(t,a,b)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
// One slow frame can consume several reports, or most of a take-off.
// Catch up to the latest point without queuing stale steps behind it.
export function approachFriend(at,q,lift=0,limit=.29){
 const x=q.x-at.x,y=q.y+lift-at.y,z=q.z-at.z,d=Math.hypot(x,y,z)
 if(d<=limit||d>8){at.set(q.x,q.y+lift,q.z);return false}
 const k=limit/d
 at.set(at.x+x*k,at.y+y*k,at.z+z*k)
 return true
}
// The body already supplies both hands for these activities.
export const pairedHands=d=>!!d&&(d.k==='dance'||d.k==='handcar'||d.k==='saw')&&(d.track?.pair!=null||!!d.track?.solo)
export const handles=o=>o.b??={hips:o.bones.hips,chest:o.bones.chest,head:o.bones.head,armR:o.bones['arm-1'],elbR:o.bones['elbow-1'],handR:o.bones['hand-1'],armL:o.bones.arm1,elbL:o.bones.elbow1,handL:o.bones.hand1,
 legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>o.bones[n+f]))}
// Hand over hand up a ladder, going by how high they are.
export function climbing(o,b,y){
 const s=sin(y*5.2),[[tr,cr,fr],[tl,cl,fl]]=b.legs
 b.chest.rotation.set(.06,0,.05*s);b.head.rotation.set(.3,0,0);b.hips.rotation.set(0,0,-.05*s)
 tr.rotation.x=.75+.5*s;cr.rotation.x=-1.05-.55*s;fr.rotation.x=.2;tl.rotation.x=.75-.5*s;cl.rotation.x=-1.05+.55*s;fl.rotation.x=.2
 b.armR.rotation.set(2.15-.42*s,0,-.06);b.elbR.rotation.set(.62+.4*s,0,0);b.armL.rotation.set(2.15+.42*s,0,.06);b.elbL.rotation.set(.62-.4*s,0,0);o.grasp(-1,.9);o.grasp(1,.9)
}
export function airborne(o,height){
 const b=handles(o),k=step(height,0,1.2)
 for(const [i,[leg,knee,foot]] of b.legs.entries()){
  leg.rotation.x+=k*(i?.6:.23)
  knee.rotation.x-=k*(i?.75:.62)
  foot.rotation.x+=k*(i?.03:.19)
 }
}
export function overRail(o,height,k){
 const b=handles(o)
 const pose=o.railBones??=b.legs.flat().concat(b.hips,b.head,b.chest,b.armL,b.armR,b.elbL,b.elbR)
 const rest=o.railRest??=pose.map(x=>x.quaternion.clone())
 pose.forEach((x,i)=>rest[i].copy(x.quaternion))
 climbing(o,b,height)
 pose.forEach((x,i)=>x.quaternion.slerp(rest[i],1-k))
}
// Let the eyes lead the turn and pick up alternate heels. Never use
// the ship's heading here, or everybody steps when the helm goes over.
export function pivot(o,path,dt){
 const a=path.yaw-(path.heading??path.yaw),turn=Math.atan2(sin(a),Math.cos(a))
 const step=max(-.2,min(.2,turn*(1-Math.exp(-22*dt))))
 path.heading=(path.heading??path.yaw)+step
 o.group.rotation.y+=turn-step
 const b=handles(o)
 b.head.rotation.y-=max(-.44,min(.44,turn))
 if(path.v>.4||path.lift)return
 path.step=(path.step||0)+Math.abs(step)*4
 const lift=sin(path.step)*min(1,Math.abs(step)/max(.001,dt*1.7))
 const [leg,knee,foot]=b.legs[lift>0?0:1],k=Math.abs(lift)
 leg.rotation.x+=.31*k;knee.rotation.x-=.55*k;foot.rotation.x+=.24*k
}
