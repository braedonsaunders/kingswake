import {Quaternion,Vector3} from 'three'
import {dressed,same,eldest} from './dress.js'
import {posture} from './posture.js'
import {moving} from './wonders/motion.js'
// One's own body, for wherever one sits still and can look round: the same person
// everybody else sees there, without the head, because that is where the eye is.
export function makeOwnBody(scene,g){
 let me=null
 const neck=new Vector3(),want=new Vector3()
 const drop=()=>{if(me){scene.remove(me.group);me=null}}
 // Of one's own height: nothing may be nearer to the eye than the collar.
 function update(seat){
  const p=g.p;if(!seat||!p||p.down||g.clean&&!g.showBody){if(me)me.group.visible=false;return null}
  const first=eldest(g.players,p);if(me&&!same(me,p,first))drop()
  if(!me){me=dressed(p,first);me.lengthen(1.42);me.group.traverse(o=>{if(o.isMesh)o.frustumCulled=false});me.group.userData.caveKeep=true;scene.add(me.group)}
  me.group.visible=true;me.group.position.set(seat.x,seat.y,seat.z);me.group.quaternion.copy(seat.q)
  me.aboard=seat.strum||seat.sit||seat.dance?null:seat;me.time=g.w.time;me.update(g.clock,0,0,false,p,g.w.time)
  // Hung from the eye by the neck, and then the arms again, because the oars
  // have stayed where they were.
  const pose=()=>posture(me,{...p,doing:seat.dance?p.doing:seat.sit||null,lifting:0,justice:null,tuneEnd:seat.strum?p.tuneEnd:0,sign:null},g.clock,g.walker,g.thief,g.w)
  pose()
  if(seat.neck){me.group.updateMatrixWorld(true);me.bones.head.getWorldPosition(neck);want.copy(seat.neck);me.group.position.add(want.sub(neck));pose()}
  // Somebody with a rod in their hands is drawn holding it, on the stage in front.
  const fishing=!!g.angling?.active;for(const s of [-1,1])me.bones['arm'+s].scale.setScalar(fishing?.001:1)
  if(seat.sit)g.seats?.eat(me)
  me.bones.head.scale.setScalar(.001);me.group.updateMatrixWorld(true)
  return me
 }
 // With a lute one looks down at one's own fingers.
 const strumming=()=>{const q=g.walker;return !!q&&g.mode==='play'&&!q.swim&&!q.row&&!q.deck&&!g.clean&&!g.p.down&&!g.p.flight&&g.p.tuneEnd>g.w.time}
 const up=new Vector3(0,1,0),turn=new Quaternion()
 const stand=eye=>{const q=g.walker,s=Math.sin(q.yaw),c=Math.cos(q.yaw),e=eye.position;return {strum:true,x:q.x,y:q.y,z:q.z,yaw:q.yaw,q:turn.setFromAxisAngle(up,-q.yaw),neck:{x:e.x-s*.2,y:e.y-.1,z:e.z+c*.2}}}
 // On a bench: one's own knees, and one's hands on them.
 const seated=()=>{const s=g.odd?.seat;return !!s&&s.k>.7&&g.mode==='play'&&!g.clean&&!!g.walker}
 const sit=eye=>{const s=g.odd.seat,n=Math.sin(s.yaw),c=Math.cos(s.yaw),e=eye.position;return {sit:{k:'sit',y:s.top??s.y+.42,table:s.table},x:s.x,y:g.walker.y,z:s.z,yaw:s.yaw,q:turn.setFromAxisAngle(up,-s.yaw),neck:{x:e.x-n*.17,y:e.y-.045,z:e.z+c*.17}}}
 // On the ballroom floor: one's own joined arm and hand meeting the partner's.
 const dancing=()=>{const d=g.p?.doing;return !!d&&(d.k==='dance'||d.k==='handcar'||d.k==='saw')&&(d.track?.pair!=null||!!d.track?.solo)&&g.mode==='play'&&!g.clean&&!g.p.down}
 const dance=()=>{const at=moving(g.p,g.w.time,g.w);if(!at||at.k<.15)return null;return {dance:true,x:at.x,y:at.y,z:at.z,yaw:at.yaw,q:turn.setFromAxisAngle(up,-at.yaw)}}
 return {update,strumming,stand,seated,sit,dancing,dance,get body(){return me}}
}
