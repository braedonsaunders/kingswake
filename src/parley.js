import './parley.css'
import {testimony} from './testimony.js'
import {speakerPortrait} from './cloth.js'
import {eyes as eyeHeight} from '../shared/posture.js'
import * as T from 'three'
import {seatAt,approach,acrossFace} from './parleySeat.js'
import {aside} from './throng.js'
import {direct,act,rest} from './stageDirections.js'
// Talking to somebody. The eye goes to them, the world behind them softens, and
// what they say and what can be said back is laid over the picture. The pages
// themselves come from towns and landmarks; this only sets the scene.
const {sin,cos,atan2,tan,min,max,PI}=Math,ease=k=>k*k*(3-2*k),turnTo=a=>atan2(sin(a),cos(a))
export function makeParley(g){
 let business,listener
 function stop(){
  business?.remove();business=null
  if(listener){g.sound.listening=null;g.sound.hushGroup('witness');listener=null}
 }
 function stage(group,key,grasp,speak){
  if(!business&&!listener)return
  if(listener){
   if(listener.key!==key)return
   speak?.(listener.voice||0)
  }else if(!who||who.group!==group||going)return
  business?.pose(group,grasp,g.clock)
 }
 let releasePortrait
 let who=null,k=0,going=false,side=1,line='',pretend=0,reading='',heard=false,spans=[],body=null,seat=null
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const H=new T.Vector3(),P=new T.Vector3(),E=new T.Vector3(),eyes=new T.Vector3(),look=new T.Euler(0,0,0,'YXZ'),turn=new T.Quaternion(),lens={k:0,from:2,to:9}
 const headAt=()=>{who.head.getWorldPosition(H);H.y+=.155;if(g.walker?.deck){H.x+=g.galley.step.x;H.z+=g.galley.step.z}return H}
 const facing=()=>{const m=who.group.matrixWorld.elements;return atan2(-m[8],-m[10])}
 // Is there a tree, a wall or an easel in the way? Only asked once.
 const ray=new T.Raycaster(),ball=new T.Sphere(),dir=new T.Vector3(),from=new T.Vector3()
 function clear(x,y,z){
  // In a street only the small things matter; walls are known about already.
  const loose=!who.still&&!who.wild,all=loose?g.scenery:who.group.parent
  from.copy(H);dir.set(x-H.x,y-H.y,z-H.z);const far=dir.length();ray.set(from,dir.normalize());ray.near=.3;ray.far=far+.25
  let open=true
  all?.traverseVisible(o=>{
   if(!open||!o.isMesh||o.isSkinnedMesh||!o.geometry.attributes.position)return
   for(let q=o;q;q=q.parent)if(q===who.group)return
   if(!o.isInstancedMesh){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();ball.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);if(!ray.ray.intersectsSphere(ball)||ball.center.distanceTo(H)>ball.radius+3)return}
   if(loose&&(o.isInstancedMesh||o.material?.transparent||ball.radius>11||(o.geometry.index?.count||0)>90000))return
   try{if(ray.intersectObject(o,false).length)open=false}catch{}
  })
  return open
 }
 // The working ropes hang in the hall's own group, separate from the
 // town and its people. Use their actual positions as the bells move.
 function clearShot(a,r,up){
  if(!seen(a,r))return false
  const bells=g.great?.on?.bells
  if(bells)for(const {rope} of bells)if(acrossFace(H,a,r,rope.getWorldPosition(from)))return false
  return clear(H.x+sin(a)*r,H.y+up,H.z+cos(a)*r)
 }
 // Aboard a galley the walls are hers. The whole face has to be clear of them.
 const seen=(a,far)=>{const d=g.walker?.deck;if(!d||d.hull||!g.galley?.sight)return true;const X=sin(a),Z=cos(a),p={x:H.x+X*(far+.2),z:H.z+Z*(far+.2)};return [0,.3,-.3].every(w=>g.galley.sight({x:H.x+Z*w,z:H.z-X*w},p))}
 const self={
  lens,eyes,
  get on(){return !!who&&!going},get with(){return who?.group},get busy(){return k>0||!!who},get k(){return ease(k)},
  // Turn from the chest, leaving the last few degrees to the eyes.
  // Use the previous lens position so the gesture follows the move.
  regard(group,head){
   if(group!==who?.group||!k||!head?.parent)return
   head.parent.worldToLocal(dir.copy(eyes)).sub(head.position)
   const a=atan2(-dir.x,-dir.z)
   head.rotation.x+=(max(-.4,min(.4,atan2(dir.y-.14,Math.hypot(dir.x,dir.z))))-head.rotation.x)*ease(k)*.73
   head.rotation.y+=(max(-.95,min(.95,a))-head.rotation.y)*ease(k)*.84
  },
  // Somebody has been spoken to. Nothing happens for a voice without a face.
  listen(m){
   if(who||g.mode!=='play')return
   stop()
   listener={key:m.key,at:m.at,until:g.clock+2+m.text.length/13}
   business=testimony(m.text,g.clock,g,m.at)
   g.sound.listen(m)
  },
  stage,
  inspect(focus){
   stop()
   releasePortrait?.();releasePortrait=null
   who={focus};going=false;line=reading='';seat=null
   eyes.copy(focus.eye)
   g.sound?.emit(focus.sound,{v:.42,rate:.82})
   return true
  },
  face(o){
   if(!o?.group||!o.group.getObjectByName('head'))return false
   if(listener)stop()
   if(who?.group===o.group){going=false;return true}
   releasePortrait?.()
   releasePortrait=speakerPortrait(o.group.children[0])
   who={group:o.group,head:o.group.getObjectByName('head'),speak:o.speak,still:o.still,wild:!!o.key,q:o.q};going=false;line='';reading='';seat=null;eyes.set(g.walker.x,g.walker.y+eyeHeight(g.walker,g.p?.look),g.walker.z)
   side=o.side||(Math.random()<.5?-1:1)
   return true
  },
  // Whether somebody at x,z would be standing in the picture: in front of the
  // face, or half inside it. They wait outside until it is over.
  get inspecting(){return !!who?.focus},
  get passage(){return who&&seat&&k>0?{face:H,eye:P}:null},
  apart(x,z){
   if(!who||k<.2)return false
   const dx=H.x-P.x,dz=H.z-P.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,u=(x-P.x)*ux+(z-P.z)*uz,v=Math.abs((x-P.x)*uz-(z-P.z)*ux),m=who.group?.matrixWorld.elements
   if(m&&Math.hypot(x-m[12],z-m[14])<(g.walker?.deck?.45:.07))return false
   return u>-.5&&u<l+.85&&v<(u<l+.35?.78+u*.3:.72)
  },
  leave(){stop();rest();if(who)going=true;for(const e of [body])e?.classList?.remove('telling');spans=[]},
  // Sets out one page. Everything they say is marked off sentence by sentence.
  page(said,text,told=false){
   body=said;spans=[]
   // The same words again: only the answers are new, so only they move.
   const same=text===line;requestAnimationFrame(()=>said.closest('.pl')?.classList.toggle('again',same))
   if(text!==line){
    stop()
    if(!who?.focus)business=testimony(text,g.clock,g)
    direct(text,g.clock);line=text;heard=false
    reading=told?'':(text.match(/“[^”]+”/g)?.join(' ')||text).normalize('NFC')
    pretend=g.clock}
   said.classList.toggle('long',text.length>330)
   const walk=document.createTreeWalker(said,NodeFilter.SHOW_TEXT),nodes=[];while(walk.nextNode())nodes.push(walk.currentNode)
   // What they do is set apart from what they say.
   let at=0,inside=false;const quoted=text.includes('“')
   for(const n of nodes){
    const parts=n.data.match(/(?:[^.!?…]|\.(?=\d))+[.!?…]*[”’"')]*\s*|[.!?…]+\s*/g);if(!parts)continue
    const f=document.createDocumentFragment();for(const p of parts.flatMap(p=>quoted?p.match(/“[^”]*”?\s*|[^“”]+”?\s*|”\s*/g)||[p]:[p])){
     const s=document.createElement('s');s.textContent=p;if(p[0]==='“')inside=true;if(quoted&&!inside)s.className='does';if(p.includes('”'))inside=false;f.append(s);spans.push({s,at});at+=p.length}
    n.replaceWith(f)
   }
  },
  key(code){
   const dialog=document.getElementById('dialog'),face=dialog.classList.contains('parley')
   if(face&&!this.on)return false
   // Written clues have the same replies as conversations. The workshop
   // and other menus use .replies too, but have their own bindings.
   const buttons=[...dialog.querySelectorAll(face?'.pl-answers button':'.replies button[data-say]')]
   if(!buttons.length)return false
   const list=buttons.filter(b=>!b.disabled&&b.getClientRects().length),all=buttons.filter(b=>!b.closest('.wares,.mk'))
   if(/^(Digit|Numpad)[1-9]$/.test(code)){const b=all[+code.at(-1)-1];if(b&&!b.disabled)b.click();return true}
   const i=list.indexOf(document.activeElement),step=code==='ArrowDown'||code==='KeyS'?1:code==='ArrowUp'||code==='KeyW'?-1:0
   if(step){list[(i+step+list.length+(i<0&&step<0?1:0))%list.length]?.focus();return true}
   if(code==='KeyE'&&i>=0){list[i].click();return true}
   return false
  },
  // How far along the voice is, and what that does to a mouth.
  tick(voices){
   if(listener){
    const q=g.walker
    if(!q||g.mode!=='play'||g.fight||g.clock>listener.until||Math.hypot(q.x-listener.at.x,q.z-listener.at.z)>13)stop()
    else listener.voice=voices.find(v=>v.witness)?.v||0
   }
   if(!who)return
   const v=voices.find(q=>q.page)
   // The sound meter supplies the strength of the voice. Follow the
   // playhead for consonants, or read at about three words a second.
   if(v)heard=true
   const text=v?.text||(heard?'':reading)
   const at=v?v.done*text.length:(g.clock-pretend-.28)*16
   const letter=text[Math.floor(at)]||''
   const vowel=/[aeiouyàâäæéèêëîïôöœùûüÿ]/i.test(letter)
   const shut=!letter||/[mbp\s.,!?…:;“”«»]/i.test(letter)
   const open=shut?0:(v?v.v:.58)*(vowel?1:.43)
   if(!going)who.speak?.(open,g.clock)
   if(!body?.isConnected||!spans.length)return
   body.classList.toggle('telling',!!v)
   if(!v)return
   const full=spans.map(q=>q.s.textContent).join(''),plain=t=>t.replace(/[“”"]/g,'').replace(/\s+/g,' ').trim(),part=plain(v.text||''),start=max(0,plain(full).indexOf(part.slice(0,24))),p=start+part.length*v.done
   for(const {s,at} of spans)s.classList.toggle('on',at<=p+1)
  },
  // Moves a camera that has already been set for walking.
  pose(camera,dt,q){
   act(g.clock)
   const target=who&&!going?1:0
   k=target?min(1,k+dt/1.05):max(0,k-dt/.55)
   if(k===0){if(going){releasePortrait?.();releasePortrait=null;who=null;going=false}lens.k=0;return}
   if(who?.focus){
    // Cut straight to the detail. Never swing the camera through a wall,
    // take the helm, or turn the player away from an approaching threat.
    if(going){who=null;k=lens.k=0;going=false;return}
    const {eye,at,fov}=who.focus
    const creep=motion.matches?0:.06*ease(k)
    H.copy(at);P.copy(eye).lerp(H,creep)
    camera.position.copy(P);eyes.copy(P)
    // Use the conversation lamp for the object too. No stale position
    // from the preceding witness when the reader arrives after dark.
    const light=E.copy(P).lerp(H,.47)
    g.keyLight={x:light.x+.34,y:light.y+.47,z:light.z,k:1-.68*(g.day??1)}
    const rise=camera.aspect>1.15?.28:-.13,v=tan(fov*PI/360)
    camera.fov=fov
    camera.rotation.set(atan2(H.y-P.y,Math.hypot(P.x-H.x,P.z-H.z))-rise*v,atan2(P.x-H.x,P.z-H.z)-(camera.aspect>1.15?.27*v*camera.aspect:0),0,'YXZ')
    camera.updateProjectionMatrix()
    lens.k=ease(k);lens.from=P.distanceTo(H)+.56;lens.to=lens.from+5
    return
   }
   E.copy(camera.position);headAt()
   if(target&&k>.5&&q){q.yaw+=turnTo(atan2(H.x-E.x,E.z-H.z)-q.yaw)*(1-Math.exp(-9*dt));q.pitch+=(max(-.5,min(.5,atan2(H.y-E.y,Math.hypot(H.x-E.x,H.z-E.z))))-q.pitch)*(1-Math.exp(-9*dt))}
   // Work from where the player stands, unless that is behind somebody who will not turn round.
   if(!seat){
    const up=-.02
    const {a,far}=seatAt(H,E,who.still?facing():null,side,g.solid,(a,r)=>clearShot(a,r,up))
    // Keep the face the same size even when a wall forces us closer.
    const fov=min(58,Math.atan(tan(PI/12)*1.56/far)*360/PI)
    seat={a,far,up,fov,x:H.x,y:H.y,z:H.z}
   }
   if(g.walker?.deck&&g.galley?.step){seat.x+=g.galley.step.x;seat.z+=g.galley.step.z}
   const f=1-Math.exp(-dt*3.2);seat.x+=(H.x-seat.x)*f;seat.y+=(H.y-seat.y)*f;seat.z+=(H.z-seat.z)*f
   const t=g.clock,drift=.012*sin(t*.33)
   P.set(seat.x+sin(seat.a+drift)*seat.far,seat.y+seat.up,seat.z+cos(seat.a+drift)*seat.far)
   const wide=camera.aspect>1.15
   const take=business&&wide&&!motion.matches?ease(min(1,max(0,(g.clock-pretend)/6))):0
   const showing=business&&['iron','wick','mesh','log'].includes(business.kind)
   const fov=seat.fov*(showing?1.21-.04*take:1-.075*take)
   const v=tan(fov*PI/360)
   look.set(atan2(H.y-P.y,seat.far)-.48*v+.0016*sin(t*.9),atan2(P.x-seat.x,P.z-seat.z)-(wide?(showing?.208:.368)*v*camera.aspect:0)+.0022*sin(t*.61),.0012*sin(t*.47))
   const e=ease(k)
   approach(camera.position,H,E,P,e)
   // A little drift or a step from the speaker can consume the last
   // inch of clearance. Hold the last clear point and reframe.
   const blocked=g.solid?.(camera.position.x,camera.position.z)
   if(blocked)camera.position.copy(eyes)
   camera.quaternion.slerp(turn.setFromEuler(look),e);camera.fov+=(fov-camera.fov)*e
   eyes.copy(camera.position)
   lens.k=e;lens.from=seat.far+.35;lens.to=seat.far+8
   // Keep the key at the same distance from the face even when the
   // lens backs into a wall. Lift the brow and model the nearer cheek.
   const key=seat.a+.58*side
   g.keyLight={x:H.x+sin(key)*1.48,y:H.y+.58,z:H.z+cos(key)*1.48,k:e}
   if(blocked)seat=null
   camera.updateProjectionMatrix()
  }
 }
 addEventListener('pointermove',e=>{if(e.movementX||e.movementY)document.getElementById('dialog').classList.remove('fresh')})
 aside.stage=stage
 aside.with=q=>q===who?.q||!!listener&&q.populationKey===listener.key
 aside.test=(x,z,q)=>self.on&&!(q&&q===who?.q)&&self.apart(x,z)
 return self
}
