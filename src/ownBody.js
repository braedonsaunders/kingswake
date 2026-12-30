import {Group,Matrix4,Quaternion,Vector3} from 'three'
import {dressed,same,eldest} from './dress.js'
import {cutSleeve,sleeveOf,upperSleeve} from './ownSleeves.js'
import {pairedHands} from './peerPose.js'
import {posture} from './posture.js'
import {moving} from './wonders/motion.js'
// In the boat the eye can get within a hand's breadth of the sleeve.
// Take in the lining beneath the close cloth on this skeleton alone. Moving
// the joint itself would also flatten the fist and pull it off the handle.
function fit(me,p){
 const mesh=me.group.children[0],cut=mesh.userData.cut
 if(!cut)return
 if(me.fitted!==cut)me.cloth=mesh.fitPlate?null:sleeveOf(p)?.kind
 if(!me.cloth){me.fitted=cut;return}
 const rig=mesh.skeleton
 for(const side of [-1,1]){
  const arm=me.bones['arm'+side],elbow=me.bones['elbow'+side],hand=me.bones['hand'+side]
  if(me.fitted!==cut){
   for(const [joint,r] of [[elbow,.54],[arm,.62]]){
    const i=rig.bones.indexOf(joint)
    rig.boneInverses[i]=new Matrix4().makeScale(r,1,r).multiply(cut.inverses[i])
   }
   const cuff=me['cuff'+side]??=new Group()
   cutSleeve(cuff,null,p)
   elbow.add(cuff)
   arm.add(me['upper'+side]??=upperSleeve(me.cloth))
  }
  const upper=me['upper'+side]
  upper.position.copy(elbow.position)
  upper.scale.set(.1*side,-elbow.position.y/6.6,.1)
  const cuff=me['cuff'+side]
  cuff.position.copy(hand.position)
  cuff.scale.set(.059*side,-hand.position.y/6.6,.059)
 }
 me.fitted=cut
}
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
  if(!me){me=dressed(p,first);me.lengthen(2.05);me.group.traverse(o=>{if(o.isMesh)o.frustumCulled=false});me.group.userData.caveKeep=true;scene.add(me.group)}
  me.group.visible=true;me.group.position.set(seat.x,seat.y,seat.z);me.group.quaternion.copy(seat.q)
  me.aboard=seat.strum||seat.sit||seat.dance?null:seat;me.time=g.w.time
  const actor={...p,tool:'hands',doing:seat.dance?p.doing:seat.sit||null,lifting:0,justice:null,tuneEnd:seat.strum?p.tuneEnd:0,sign:null}
  me.update(g.clock,0,0,false,actor,g.w.time)
  // Hung from the eye by the neck, and then the arms again, because the oars
  // have stayed where they were.
  const pose=()=>posture(me,actor,g.clock,g.walker,g.thief,g.w)
  pose()
  if(seat.neck){me.group.updateMatrixWorld(true);me.bones.head.getWorldPosition(neck);want.copy(seat.neck);me.group.position.add(want.sub(neck));pose()}
  fit(me,p)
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
 const dancing=()=>pairedHands(g.p?.doing)&&g.mode==='play'&&!g.clean&&!g.p.down
 const dance=()=>{const at=moving(g.p,g.w.time,g.w);if(!at||at.k<.15)return null;return {dance:true,x:at.x,y:at.y,z:at.z,yaw:at.yaw,q:turn.setFromAxisAngle(up,-at.yaw)}}
 return {update,strumming,stand,seated,sit,dancing,dance,get body(){return me}}
}
