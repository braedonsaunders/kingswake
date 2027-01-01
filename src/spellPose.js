import {Vector3,Euler} from 'three'
import {weaponHand,tipOf} from './armsHands.js'
import {practised,spells} from '../shared/spells.js'

const {sin,min,max}=Math
const ease=t=>{const x=min(1,max(0,t));return x*x*(3-2*x)}
// In tenths of metres, through the lens of the existing held tools.
export function castingPose(c,t,p){
 const age=t-c.start,u=age/(c.release-c.start),after=t-c.release
 const push=ease((after+.145)/.24),k=ease(u*3.4)*(1-ease((after-.08)/.36))
 const staff=c.focus==='staff',bare=c.focus==='hand'
 const at=new Vector3((bare?2.1:2.59)-push*.88,-3.9+k*2.26+.07*sin(9*t),-5.7-1.52*push)
 const turn=new Euler((staff?.27:.54)*(1-push*.51),staff?.08+.13*push:bare?.17:.12-.28*push,.23)
 const tip=bare?at.clone().add(new Vector3(-.5,.74,-.93)):tipOf(c.focus,c.tier).multiplyScalar(10).applyEuler(turn).add(at)
 return {key:c.key,k,push,at,turn,tip,rowing:!!p.travel?.row&&p.tool==='hands'&&!bare&&(!staff||practised(p)),colour:spells[c.key].colour,staff,two:staff&&!practised(p),focus:c.focus,tier:c.tier}
}
// A casting pose may borrow an arm for less than a second. Keep the
// underlying outfit, including its grip and its buckler, intact.
const borrowed=new WeakMap()
export function focusIn(group,cast,scale){
 let held=borrowed.get(group)
 if(!cast||cast.focus==='hand'){if(held)held.visible=false;return}
 const id=cast.focus+cast.tier
 if(held?.name!==id){
  if(held)group.remove(held)
  held=weaponHand(cast.focus,cast.tier)
  held.name=id;held.scale.setScalar(scale);group.add(held);borrowed.set(group,held)
 }
 held.visible=true
 return held
}
const palm=new Vector3(),axis=new Vector3()
export function castOther(man,p,t){
 const c=p.cast,held=focusIn(man.group,c,1)
 if(!c&&p.waking==null)return
 const out=c?ease(1+(t-c.release)*4):ease((t-p.waking-9)/5)*(1-ease((t-p.waking-18)/2))
 if(!c&&!out)return
 palm.set(.29,1.21+.17*out,-.38-.32*out)
 axis.set(-.16,.38-.22*out,-.85).normalize()
 man.hold(1,palm,axis,c?1:out)
 man.grasp(1,held?1:.16)
 if(held){
  held.position.copy(palm)
  held.quaternion.setFromUnitVectors(new Vector3(0,0,-1),axis)
 }
 if(c?.focus==='staff'&&!practised(p)){
  man.hold(-1,palm.addScaledVector(axis,.34),axis);man.grasp(-1,1)
 }else if(!c)man.hold(-1,palm.set(-.26,1.29,-.41),axis,out)
}
