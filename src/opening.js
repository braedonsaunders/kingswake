// In from the lake the way the raiders came: through the new cut in the rock,
// across the bay and up to the landing. Never move the character or the clock.
import {lineKey,story} from './soundbank.js'
import {shipless,startFrame} from '../shared/start.js'

const duration=19
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
// Seconds, along the shore, out on the water, height, bearing from the village,
// tilt, lens. The last key is the player's own camera, with the lens they chose.
const approach=[
 // Follow the channel around the high bank before turning into the bay.
 [0,605,253,3.6,-1.81,-.012,48],
 [4.5,480,281,4.8,-1.72,-.024,50],
 [6.5,406,293,9,-1.49,-.04,53],
 [8.5,312,277,9,-1.22,-.039,48],
 [11,172,189,6,-.78,-.008,42],
 // Come round on the open ribs of the forge. The landing comes into
 // the left of the shot as the eye leaves the smoke for the broken post.
 [14,52,83,3.8,-.47,-.015,36],
 [15.8,21,57,3,-.37,-.025,45],
 [17.5,7,50,2.43,-.12,-.07,59]
]
// Cubic interpolation with velocities in metres per second. The last
// tangent is zero, so the player's first still frame continues the shot.
function course(keys,time,out){
 let i=0
 while(i+2<keys.length&&keys[i+1][0]<time)i++
 const a=keys[i],b=keys[i+1],p=keys[i-1]||a,n=keys[i+2]
 const h=b[0]-a[0],t=Math.min(1,Math.max(0,(time-a[0])/h)),u=1-t
 for(let j=1;j<a.length;j++){
  const v=(b[j]-p[j])/(b[0]-p[0]),w=n?(n[j]-a[j])/(n[0]-a[0]):0
  out[j-1]=a[j]+(b[j]-a[j])*ease(t)+t*u*h*(u*v-t*w)
 }
 return out
}

export function makeOpening(g){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const sound=g.sound,pose=[],[voice,text]=story.arrival
 let active=false,quiet=false,dressing=false,playing=false,returning=false,spoken=false,loaded=false,skipped=false
 let place,origin,keys,card,started=0,landed=0,pass=0,echo=0,abort,lastTool,night=false
 const wake=()=>{document.body.classList.remove('first-pier','pier-hint','pier-walk');quiet=false}
 function finish(){
  if(!active)return
  active=playing=false;returning=true
  abort.abort()
  card.remove()
  sound.hushGroup('crossing')
  document.body.classList.remove('prologue')
  landed=g.clock
  // Here you are. The street waits until you have looked yourself over.
  if(g.mode==='play'&&!g.p.look)dressing=!!g.mirror?.open({then(){dressing=false;landed=g.clock}})
 }
 function skip(e){
  if(!active)return
  if(e){e.preventDefault();e.stopImmediatePropagation()}
  skipped=true
  if(playing)finish()
 }
 function narrate(){
  if(!active||!loaded||spoken)return
  spoken=true
  sound.say(text,{voice,group:'crossing',rank:4,wait:0,keep:true})
 }
 function prepare(){
  place=startFrame()
  const q=g.walker,o=place.at(0,0),dx=q?.x-o.x,dz=q?.z-o.z,c=Math.cos(place.yaw),n=Math.sin(place.yaw)
  if(!q||!shipless(g.p)||Math.hypot(dx,dz)>60)return ()=>sound.play('arrival')
  const at={x:c*dx+n*dz,z:c*dz-n*dx}
  origin={x:q.x,z:q.z}
  lastTool=g.p.tool
  // After sunset the lamps and the northern lights carry the shot. Decided
  // once, so the sky cannot change its mind on the way in.
  night=(g.w.time+110)%2400>1580
  quiet=true
  document.body.classList.add('first-pier')
  const end=[duration,at.x,at.z,q.y+1.67,q.yaw-place.yaw,q.pitch,g.options.fov]
  keys=[...approach,end]
  card=document.createElement('div')
  card.id='opening'
  card.innerHTML='<h1>Shanty Bay</h1><small>Press any key or button to skip</small>'
  document.body.append(card)
  document.body.classList.add('prologue')
  abort=new AbortController()
  const capture={capture:true,signal:abort.signal}
  window.addEventListener('keydown',skip,capture)
  window.addEventListener('pointerdown',skip,capture)
  window.addEventListener('wheel',skip,{...capture,passive:false})
  motion.addEventListener('change',()=>{if(motion.matches)skip()},capture)
  skipped=motion.matches
  active=true
  // Decode while the driver compiles. No speech from a late network
  // response may interrupt the first conversation after a skip.
  if(!skipped&&sound.master)sound.index('voice').then(index=>Promise.all(
   (index?.lines[lineKey(text,voice)]||[]).map(([file])=>sound.buffer('voice/'+file))
  )).then(()=>{loaded=true}).catch(()=>{loaded=true})
  else loaded=true
  return ()=>{
   if(!active)return
   started=performance.now()
   playing=true
   if(skipped)finish()
  }
 }
 function camera(c){
  if(!active||skipped)return 0
  // Walk the camera keys backwards behind the curtain, from the pier
  // to the opening shot. Only the visible journey needs interpolation.
  const time=playing?(performance.now()-started)*.001:keys[Math.max(0,keys.length-1-pass++)][0]
  if(time>=duration){if(playing)finish();return 0}
  if(playing){
   // What reaches the bay first is the crack. Eight seconds of open
   // water after the voice, then the broken shackle against the boards.
   if(!echo){echo=1;sound.play('iceboom',.58,-.42)}
   if(echo===1&&time>10.2){echo=2;sound.play('thunder',.27,-.17)}
   if(echo===2&&time>16.5){echo=3;sound.play('creak',.66,.34);sound.play('metal',.25,.34,.36)}
   if(time>=1.25&&time<6)narrate()
   card.style.opacity=String(ease((time-3.3)/1.3)*(1-ease((time-7.4)/1.3)))
  }
  const [x,z,height,yaw,pitch,fov]=course(keys,time,pose)
  const point=place.at(x,z)
  c.position.set(point.x,height,point.z)
  c.rotation.set(pitch,-place.yaw-yaw,0,'YXZ')
  c.fov=fov
  return 1
 }
 // The dressing screen can take ten seconds or half an hour. Fade on
 // the player's time, with no change to anyone's clock or the controls.
 function morning(){
  if(active||dressing)return 1
  if(!returning)return 0
  const weight=1-ease((g.clock-landed-6)/108)
  if(!weight)returning=false
  return weight
 }
 function update(){
  if(active&&g.mode!=='play')finish()
  if(!quiet||active||dressing)return
  const q=g.walker,p=g.p
  if(!q||g.mode!=='play'||g.fight||p.tool!==lastTool||p.hp<96||p.food<45||q.swim||q.row)return wake()
  const walked=Math.hypot(q.x-origin.x,q.z-origin.z)
  if(walked>9||g.clock-landed>3.5)return wake()
  if(walked>1.2)document.body.classList.add('pier-walk')
  const elapsed=g.clock-landed
  document.body.classList.toggle('pier-hint',elapsed>(skipped?.55:1.65)&&(skipped||!sound.talking))
 }
 return {prepare,camera,morning,skip,update,get active(){return active},get quiet(){return quiet},get night(){return night},
  get progress(){return active?Math.min(pass/keys.length,1):0},
  get warming(){return active&&!skipped&&(pass<keys.length||!loaded)}}
}
