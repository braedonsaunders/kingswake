// How each gun is held, looked along and loaded. Places on a gun are in metres from
// the right hand's grip, x right, y up, -z to the muzzle. Places in front of the eye
// are in decimetres. Everything here is made once. Nothing is made while playing.
import * as T from 'three'
import cast from './gunCast.js'
export const unit=10,size=9
const V=(x,y,z)=>new T.Vector3(x,y,z),frame=new T.Matrix4(),palm=V(-.018,0,-.015)
// The palm lies on 'at' and looks 'into' the wood, with the fingers pointing 'along'.
// on: a piece of the gun that carries the hand with it, or 'view' for the open air.
function grasp(side,hold,at,into,along,on){
 const x=V(...into).normalize().multiplyScalar(-side),z=V(...along);z.addScaledVector(x,-z.dot(x)).normalize().negate()
 const q=new T.Quaternion().setFromRotationMatrix(frame.makeBasis(x,V().crossVectors(z,x),z))
 const p=V(...at).multiplyScalar(on==='view'?1:unit).sub(palm.clone().multiplyScalar(size).setX(palm.x*size*side).applyQuaternion(q))
 return {hold,p,q,on}
}
const R=(...a)=>grasp(1,...a),L=(...a)=>grasp(-1,...a)
const pose=(at,turn)=>({p:V(...at),q:new T.Quaternion().setFromEuler(new T.Euler(...turn,'YXZ'))})
// The pose that brings one point of the gun to one place in front of the eye.
const bring=(point,to,turn)=>{const o=pose(to,turn);o.p.sub(V(...point).multiplyScalar(unit).applyQuaternion(o.q));return o}
// The rear sight at d before the eye, and the front one dead behind it.
const sighted=(k,d)=>{const {rear,front}=cast[k].points,tip=Math.atan2(front[1]-rear[1],rear[2]-front[2]);return bring(rear,[0,0,-d],[-tip,0,0])}
const pouch=R('pinch',[2.1,-4.6,-3.2],[-.5,.3,-1],[-.4,.8,-.6],'view'),away=L('cradle',[-2.9,-4.9,-2.6],[.5,.8,0],[.5,.3,-.9],'view'),satchel=L('pinch',[-1.9,-4.7,-3.1],[.6,.3,-1],[.4,.7,-.7],'view')
const P=k=>cast[k].points
const wrist=(hold,x,y,z)=>R(hold,[x,y,z],[-1,-.12,.05],[-.05,-.22,-.97])
// Four fingers and a thumb under the fore-end. y is the underside of the wood.
const under=(p,a=.62,on)=>L('cradle',[p[0]-.004,p[1],p[2]],[.22,1,0],[Math.sin(a),0,-Math.cos(a)],on)

export const poses={
 pistol:{
  hip:pose([1.05,-1.16,-4.35],[.045,.075,-.04]),aim:sighted('pistol',4.8),run:pose([1.15,-1.62,-3.7],[-.5,.32,.12]),
  rest:R('rest',[.0125,-.004,-.012],[-1,0,.06],[-.05,-.14,-.98]),fire:R('trigger',[.0125,-.004,-.012],[-1,0,.06],[-.05,-.14,-.98]),left:away,
  work:bring(P('pistol').muzzle,[-.63,.11,-5.12],[.87,.58,.42])
 },
 musket:{
  hip:pose([1.0,-1.32,-2.75],[.03,.05,0]),aim:sighted('musket',5.6),run:pose([.95,-1.75,-3],[.32,.72,.3]),
  rest:wrist('rest',.014,-.012,-.014),fire:wrist('trigger',.014,-.012,-.014),left:under(P('musket').fore),
  work:bring(P('musket').muzzle,[-.05,.02,-5.6],[.96,.2,.1]),prime:pose([.62,-1.3,-3.1],[.16,.3,.34])
 },
 scatter:{
  hip:pose([1.02,-1.34,-2.85],[.035,.055,0]),aim:sighted('scatter',4.7),run:pose([.95,-1.75,-3],[.32,.72,.3]),
  rest:wrist('rest',.013,-.012,-.014),fire:wrist('trigger',.013,-.012,-.014),left:under(P('scatter').fore),
  work:bring(P('scatter').muzzle,[-.8,.35,-6.52],[.88,.33,.26])
 },
 repeater:{
  hip:pose([1.02,-1.36,-2.85],[.03,.055,0]),aim:sighted('repeater',6.2),run:pose([.95,-1.75,-3],[.32,.72,.3]),
  rest:wrist('rest',.013,-.018,-.012),fire:wrist('trigger',.013,-.018,-.012),left:under(P('repeater').fore),
  work:bring(P('repeater').gate,[.1,-.7,-4.4],[.2,.5,1.15])
 },
 rifle:{
  hip:pose([1.02,-1.4,-2.8],[.03,.055,0]),aim:sighted('rifle',1.7),run:pose([.95,-1.75,-3],[.32,.72,.3]),
  rest:wrist('rest',.013,-.012,-.014),fire:wrist('trigger',.013,-.012,-.014),left:under(P('rifle').fore),
  work:bring(P('rifle').breech,[.25,-.72,-4],[.2,.36,.42])
 }
}
const soft=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},span=(t,a,b,c,d)=>soft(t,a,b)*(1-soft(t,c,d))
// Work for both hands. stage, right and left: where something is at which second. say: what
// is heard then. move: the pieces, as turns about their own pins and as slides.
// held: a loose piece that goes with a hand from its first second to its second, what it
// stays on after that, and where it is on the gun when that hand is there.
const m=poses.musket,f=poses.rifle,w=poses.repeater
const rodEnd=R('fist',[.012,.004,-1.03],[-1,0,0],[0,-.9,-.5],'grasp'),flint=R('fist',[.05,.075,-.055],[-.9,-.3,-.3],[-.3,-.2,-1])
const pour=R('pinch',[.02,.06,-1.215],[-.8,-.3,.5],[-.6,.1,-.8]),shaft=L('fist',[-.014,.02,-.965],[1,.1,.1],[.15,-.55,-.85])
const gate=R('pinch',[.034,.03,-.13],[-.8,-.1,-.6],[-.55,.5,-.7])
const spur=R('fist',[.014,.07,-.026],[-.7,-.6,-.2],[-.65,.35,-.7]),wing=R('fist',[.024,.066,-.076],[-.8,-.5,-.2],[-.65,.35,-.7]),breech=R('pinch',[.028,.066,-.07],[-.8,-.5,-.3],[-.6,.35,-.7])
// Prime and seat a paper charge with the free hand. Keep the two
// magazine clocks, including a partly loaded gun, in the firing rules.
function prime(k,duration){
 const g=poses[k],[,y,z]=P(k).muzzle
 const charge=L('pinch',[-.028,y+.036,z-.075],[.78,-.24,.27],[.1,.62,-.76])
 const seat=L('fist',[-.016,y,z-.012],[1,0,.1],[0,.63,-.76])
 const prime=pose([-.32,-1.02,-5.3],[.27,.42,.79])
 const lock=L('pinch',[.019,y+.047,k==='pistol'?-.041:-.076],[.46,-.81,.2],[.18,-.42,-.83])
 return {
  stage:[[0,0],[.41,g.work],[1.09,g.work],[1.41,prime],[1.64,prime],[duration,0]],
  right:[[0,g.rest],[duration,g.rest]],
  left:[[0,g.left],[.27,satchel],[.41,satchel],[.7,charge],[.88,charge],[1,seat],[1.14,seat],[1.48,lock],[1.64,lock],[duration,g.left]],
  held:{charge:['left',.35,.91,charge,null,[0,y,z-.056]]},
  say:[[.33,'gun-paper'],[.72,'gun-pour'],[1.05,'gun-ram'],[1.57,'gun-cock']],
  move(t,o){o.cock.turn=-.62*(1-soft(t,1.45,1.61));o.frizzen.turn=-.95*(1-soft(t,1.25,1.42))}
 }
}
export const acts={
 musket:{
  stage:[[0,0],[.34,m.work],[1.8,m.work],[2.06,m.prime],[2.2,m.prime],[2.4,0]],
  right:[[0,m.rest],[.2,pouch],[.27,pouch],[.48,pour],[.72,pour],[.84,rodEnd],[1.72,rodEnd],[1.94,flint],[2.12,flint],[2.34,m.rest]],
  left:[[0,m.left],[.32,shaft],[1.78,shaft],[2.08,m.left]],
  held:{charge:['right',.22,.74,pour,null,[0,.062,-1.2]]},
  say:[[.4,'gun-paper'],[.56,'gun-pour'],[.86,'gun-rod'],[1.22,'gun-ram'],[1.45,'gun-ram'],[1.68,'gun-rod'],[2.1,'gun-cock']],
  move(t,o){
   const out=soft(t,.84,1)*(1-soft(t,1.62,1.74)),down=soft(t,1.06,1.22)*(1-soft(t,1.5,1.6)),bob=.34*span(t,1.26,1.34,1.36,1.46)
   o.rod.z=-.86*out+.81*down-bob;o.rod.y=.033*soft(t,1,1.08)*(1-soft(t,1.58,1.66))
   // The hand goes along for part of the way and lets the rod run through its fingers.
   o.grasp.z=.25*o.rod.z;o.grasp.y=o.rod.y
   o.cock.turn=-.62*(1-soft(t,1.98,2.1));o.frizzen.turn=-.95*(1-soft(t,1.84,1.96))
  }
 },
 pistol:prime('pistol',2.2),
 scatter:prime('scatter',1.9),
 repeater:{
  stage:[[0,w.work],[9,w.work]],right:[[-.28,w.rest],[-.05,pouch],[.2,gate],[.27,gate],[.36,pouch]],left:[[0,w.left],[9,w.left]],
  held:{round:['right',-.03,.3,gate]},say:[[.12,'gun-gate'],[.24,'gun-shell']],
  move(t,o){o.round.push=soft(t,.2,.28)}
 },
 rifle:{
  stage:[[0,0],[.26,f.work],[1.3,f.work],[1.66,0]],
  right:[[0,f.rest],[.14,spur],[.26,spur],[.34,wing],[.46,wing],[.62,pouch],[.7,pouch],[.96,breech],[1.1,breech],[1.2,wing],[1.32,wing],[1.56,f.rest]],
  left:[[0,f.left],[1.7,f.left]],
  held:{round:['right',.66,1.24,breech]},
  say:[[.24,'gun-cock'],[.42,'gun-block-open'],[1.08,'gun-shell'],[1.3,'gun-block-close']],drop:.44,
  move(t,o){o.hammer.turn=.9*soft(t,.14,.26);o.block.turn=1.3*soft(t,.34,.46)*(1-soft(t,1.2,1.31));o.round.push=soft(t,.98,1.1)}
 }
}
// The hand on the lever, for the moment between two shots.
export const working=R('fist',[.016,-.05,-.012],[-1,0,0],[0,-.55,-.85],'lever')
export {soft,span}
