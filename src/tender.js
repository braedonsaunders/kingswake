import * as T from 'three'
import {specs,iceLanding} from '../shared/navy.js'
import {landingThreat,rowCourse} from '../shared/tender.js'
import {makeSkiff} from './boats.js'
import {pad,cap} from './pad.js'
const {sin,cos,PI}=Math
const ease=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)

// Only the view travels. The server has already confirmed the landing,
// or still has us on shore until we reach the ship. Never save a skiff
// or a passenger midway through a camera move.
export function tender(g,env,chart){
 let trip,boat,hint,wait
 const neck=new T.Vector3(),look=new T.Vector3(),end=new T.Vector3(),turn=new T.Quaternion()
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const threatened=()=>g.fight||landingThreat(g.w.province,g.p.id)
 function finish(cancel=false){
  if(!trip)return
  const done=trip.done
  trip=null;boat.visible=false;hint.hidden=true
  wait.abort();document.body.classList.remove('tender')
  if(done&&!cancel&&g.walker&&g.mode==='play')done()
 }
 function start(q,done,toShip=!!done){
  const s=g.p.ship
  if(!s||(s.waiting?!s.rented:!s.active)||s.lift||!s.anchor||s.board||q?.deck||q?.row||!q||q.swim||reduce.matches||iceLanding(chart,s))return false
  const path=rowCourse(chart,s,q,specs(s))
  if(!path||trip||!done&&threatened())return false
  if(!boat){
   boat=makeSkiff();env.scene.add(boat)
   hint=document.createElement('div');hint.id='tender-skip';document.body.append(hint)
  }
  trip={path,done,toShip,ship:s.id,at:g.clock,from:env.camera.position.clone(),turn:env.camera.quaternion.clone(),stroke:-1}
  hint.innerHTML=pad.on?cap('A')+' Skip':'Press any key to skip'
  hint.hidden=false;document.body.classList.add('tender')
  wait=new AbortController()
  const skip=e=>{e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)finish()}
  for(const k of ['pointerdown','mousedown','keydown'])window.addEventListener(k,skip,{capture:true,signal:wait.signal})
  boat.visible=true
  g.sound.play(toShip?'step':'creak',.55)
  return true
 }
 function update(){
  if(!trip)return
  const s=g.p.ship
  if(!g.walker||g.mode!=='play'||s?.id!==trip.ship||!s.anchor||s.board||g.wounds?.busy())finish(true)
  else if(reduce.matches||!trip.done&&threatened()||g.clock-trip.at>=trip.path.seconds)finish()
 }
 function pose(camera,dt){
  if(!trip)return
  const {path,done,toShip}=trip,t=g.clock-trip.at,u=toShip?path.seconds-t:t
  const f=ease(1,path.seconds-.74,u),drop=1-ease(.05,1.06,u),step=ease(path.seconds-.86,path.seconds,u)
  const a=path.yaw+(toShip?PI:0),{x,z}=path.at(path.run*f)
  const k=sin(f*PI),beat=t*5,h=env.sea.wave(x,z)+path.height*drop
  boat.position.set(x,h,z);boat.rotation.set(.033*k*sin(beat),-a,.038*sin(t*3),'YXZ')
  boat.oars(.94,.94,beat,k>.07?1:0,dt,1-g.day)
  const stroke=Math.floor(beat/(2*PI))
  if(k>.08&&stroke!==trip.stroke){
   trip.stroke=stroke;g.sound.play('row',.54)
   for(const e of [-1,1])g.ripple?.(x+e*2*cos(a),z+e*2*sin(a),.48)
  }
  if(!trip.wet&&!drop){trip.wet=true;g.sound.play('splash',.4);g.ripple?.(x,z,1.2)}
  end.copy(camera.position);turn.copy(camera.quaternion)
  const back=.55-.11*k*sin(beat)
  camera.position.set(x-sin(a)*back,h+1.19+drop*.86+.035*k*cos(beat),z+cos(a)*back)
  neck.set(x-sin(a)*(back+.14),h+1,z+cos(a)*(back+.14))
  const seat=!drop&&!step?{x,y:h-.09,z,yaw:a,neck,q:boat.quaternion,oars:{root:boat,beat,l:k,r:k}}:null
  look.set(x+sin(a)*3,h+.32-drop-.52*k,z-cos(a)*3)
  camera.lookAt(look)
  if(!done){
   // Both directions of a pier transfer are confirmed before the first
   // stroke. Blend back to the walker's new position at the far end.
   const leave=toShip?step:drop,arrive=toShip?drop:step
   camera.position.lerp(trip.from,leave).lerp(end,arrive)
   camera.quaternion.slerp(trip.turn,leave).slerp(turn,arrive)
  }else{
   camera.position.lerp(end,step);camera.quaternion.slerp(turn,step)
  }
  // The water only opens for her once she is in it.
  return {x,z,seat,skiff:boat,yaw:a,length:4.5,beam:1.72,speed:k*5,floats:path.height*drop>.16}
 }
 return {start,pose,update,get active(){return !!trip},skip:()=>finish(),cancel:()=>finish(true)}
}
