import {bloodSigns,showingBlood} from './bloodSigns.js'
import {heldLight} from './lessonLight.js'
import {stillMist} from './stillMist.js'
import {castingPose} from './spellPose.js'
import {spellLight} from './spellLight.js'
import {seals} from './webgpu/inscription.js'
import {Vector3} from 'three'
import {vapour,GLOW,SMOKE} from './vapour.js'
import {wakeAge,firstLight,spellBook as spells} from '../shared/spells.js'

const {min,max,sin,cos,PI,hypot}=Math
const fade=u=>min(1,max(0,u)),smooth=u=>fade(u)**2*(3-2*fade(u))
const steam=[1.5,1.65,1.85],gold=[4,1.74,.38],silver=[1.2,3.3,4],white=[5,4.7,3.3]
// Use a short, local sound for the hand, distinct from the landing.
const cues={fire:'match',frost:'hiss',bolt:'metal',light:'bone-chimes',mend:'lantern',
 borrow:'bone-chimes',sound:'hiss',ember:'match',hold:'hiss',hush:'cloth',pin:'metal',
 breakwater:'hiss',run:'rope',watch:'lantern',shore:'bone-chimes',homeward:'match',unclasp:'metal',relief:'lantern'}
export function castingSounds(sound){
 const heard=new Map()
 return (o,at,eye,t)=>{
  const c=o.cast
  if(!c||c.release<=t||heard.get(o.id)===c.start||hypot(at.x-eye.x,at.y-eye.y,at.z-eye.z)>19)return
  heard.set(o.id,c.start)
  if(heard.size>64)heard.delete(heard.keys().next().value)
  const k=spells[c.key].base||c.key
  sound.emit?.(cues[k],{at:{x:at.x,y:at.y,z:at.z},r:20,rate:c.focus==='staff'?.86:c.focus==='wand'?1.16:1,v:.8})
 }
}
export function magicView(scene,g){
 const hear=castingSounds(g.sound)
 const signs=bloodSigns()
 let mist,last=-1
 const hand=new Vector3()
 const spark=(q,r,c,k=1,h=1)=>mist.add(GLOW,q.x,q.y,q.z,r,0,0,k,c,0,h)
 function glow(q,n){
  g.lamps.move(q.x,q.y,q.z,n,1)
 }
 function wisp(q,t,k){
  glow(q,13*k)
  effects.thread(q,t,'light',.113,k)
 }
 let effects,prior,veiled=false
 const tendril=new Vector3()
 return (camera,crew)=>{
  const p=g.p,t=g.w.time,age=wakeAge(p,t),eye=camera.position
  if(g.walker?.ride){
   camera.getWorldDirection(hand)
   g.castAim={yaw:Math.atan2(hand.x,-hand.z),pitch:Math.asin(hand.y)}
  }else g.castAim=null
  const near=hypot(eye.x+35466,eye.z-4895)<112
  const awake=age>=0,light=p.wisp?.until>t&&!(p.wisp.tucked>t)
  if(awake!==veiled){document.body.classList.toggle('awakening',awake);veiled=awake}
  seals.value.set(age,smooth((24-age)/4),light?.58:p.awakened?.084*(1-g.day):0,near?1:0)
  g.conjuring=g.handLight=null
  const {fields,enemies,tracks}=g.w.province
  const warning=e=>e.casting?.release>t&&e.hp>0
  if(!mist&&!near&&!awake&&!light&&!p.awakened&&!enemies?.some(warning)&&!Object.values(tracks||{}).some(warning)&&!fields?.some(f=>f.spell)&&!g.players.some(o=>o.wisp||o.cast||showingBlood(o,t)))return
  if(!mist){mist=vapour(3600,{close:true});effects=spellLight(mist,g,scene);scene.add(mist.mesh)}
  mist.begin();effects.begin(camera,t)
  function curl(side,k,c){
   for(let j=0;j<84;j++){
    const u=j/84,a=2*PI*u*2.05+t*2.44,r=.022+.013*cos(u*5+t)
    tendril.set(side*(.306+.036*cos(a)-.084*u),-.208+.103*u+r*sin(a)-.26*(1-k),-.69-.065*sin(a)-u*.09).applyQuaternion(camera.quaternion).add(eye)
    spark(tendril,.004+.006*sin(u*PI),j%17?c:white,k*k*sin(u*PI)*1.57)
   }
  }
  if(awake){
   const rise=smooth((age-9)/4),u=smooth((age-firstLight)/2.7),k=rise*(1-smooth((age-18)/1.6))
   if(k)g.conjuring={k,push:smooth((age-17.5)*1.6),colour:0xffdd85,focus:'hand'}
   if(age>=firstLight&&last<firstLight)g.sound.play('bell',.34)
   last=age
   for(let i=0;i<11&&age>7&&age<17;i++){
    const a=(i/11+t*.63)%1
    hand.set(-.09+.06*sin(i*3)*a,-.15+a*.24,-.32-a*.85).applyQuaternion(camera.quaternion).add(eye)
    mist.add(SMOKE,hand.x,hand.y,hand.z,.036+.13*a,i/11,a,.078*sin(a*PI),silver)
   }
   if(k>.9&&age<18.5){const w=smooth((k-.9)*10);curl(-1,w,silver);curl(1,w,gold)}
   if(rise){
    hand.set(.18+.42*u,-.091+.36*u,-.81-1.8*u).applyQuaternion(camera.quaternion).add(eye)
    const power=rise*smooth((age-12)/5)
    effects.thread(hand,t,'light',.041+.067*u,power)
    g.handLight={at:hand,colour:0xffcf78,power:power*(2+10*u),reach:9}
   }
  }else last=-1
  function charge(c,q){
   const k=fade((t-c.start)/(c.release-c.start))
   const base=spells[c.key].base||c.key
   effects.thread(q,t,base,base==='fire'?.048+.116*k:.09+.18*k,.4+k)
   if(base==='mend')spark(q,.044+k*.066,gold,k)
   if(k>.25)glow(q,2+6*k)
   if(!g.handLight)g.handLight={at:q,colour:spells[c.key].colour,power:4+9*k,reach:7}
  }
  function tell(e){
   if(!warning(e)||hypot(e.x-eye.x,e.z-eye.z)>68)return
   charge(e.casting,e.casting.pos)
  }
  for(const e of enemies||[])tell(e)
  for(const id in tracks)tell(tracks[id])
  if(p.cast){prior=p.cast;g.priming=null}
  else if(prior&&prior.release>t+.15&&(prior.hp!=null||t>prior.start+.35))prior=null
  if(g.priming){prior=g.priming;g.priming=null}
  if(prior&&t<prior.release+.44&&t>=prior.start-.15&&!p.down){
   const c=g.conjuring=castingPose(prior,t,p),key=spells[prior.key].base||prior.key
   const k=c.k*(1-c.push),lens=Math.tan(camera.fov*PI/360)/Math.tan(51*PI/360)
   hand.copy(c.tip).multiplyScalar(.1);hand.x*=lens;hand.y*=lens
   hand.applyQuaternion(camera.quaternion).add(eye)
   if(p.cast)hear(p,hand,eye,t)
   g.handLight={at:hand,colour:c.colour,power:(c.staff?9:2.1)*k,reach:6}
   if(t<prior.release||key!=='frost'||!c.staff)effects.thread(hand,t,key,(.047+.019*k)*(c.staff?2.48:key==='bolt'?1.35:1),k)
   if(key==='bolt'&&k>.06){
    const a=new Vector3(.25,-.187,-.67).applyQuaternion(camera.quaternion).add(eye)
    effects.arc(a,hand,.0031,k,t*10,3)
   }
   if(key==='mend'&&k>.06){
    tendril.set(.03,-.09,-.51).applyQuaternion(camera.quaternion).add(eye)
    mist.add(SMOKE,tendril.x,tendril.y,tendril.z,.124,.24,t%1,.135*k,steam)
   }
  }
  for(const f of fields||[])if(f.spell&&hypot(f.x-eye.x,f.z-eye.z)<105){
   if(f.lamp){if(f.until>t)wisp(f,t,.52*fade(f.until-t));continue}
   if(f.coal){if(f.until>t)effects.thread(f,t,'fire',.15,fade(f.until-t));continue}
   const own=g.conjuring?.key,tip=f.by===p.id&&own&&(spells[own].base||own)===f.spell?hand:null
   effects.draw(f,t,crew,tip)
  }
  for(const o of g.players){
   if(o!==p&&o.id!==p.id&&o.cast&&o.travel&&o.cast.release>t&&hypot(o.travel.x-eye.x,o.travel.z-eye.z)<80){
    const a=o.travel,d=o.cast.focus==='staff'?1.54:o.cast.focus==='wand'?.87:.49
    const q=crew.get(o.id)?.spellTip||{x:a.x+d*sin(a.yaw)+.24*cos(a.yaw),y:a.y+1.44+.28*d,z:a.z-d*cos(a.yaw)+.24*sin(a.yaw)}
    hear(o,q,eye,t)
    charge(o.cast,q)
    if((spells[o.cast.key].base||o.cast.key)==='mend')effects.restore(crew.get(o.id),fade((t-o.cast.start)/(o.cast.release-o.cast.start)),1)
   }
   if(o.rod>t&&o.travel&&hypot(eye.x-o.travel.x,eye.z-o.travel.z)<75){
    const a=o.travel
    effects.thread({x:a.x+.43*cos(t*4),y:a.y+1.16,z:a.z+.43*sin(t*4)},t,'bolt',.13,fade(o.rod-t))
   }
   if(o.waking!=null||o.wisp?.tucked>t||!(o.wisp?.until>t))continue
   const a=o.travel||o.ship
   if(!a||hypot(eye.x-a.x,eye.z-a.z)>95)continue
   const q=o.wisp.at||{x:a.x+.6*cos(a.yaw)+1.25*sin(a.yaw),z:a.z+.6*sin(a.yaw)-1.25*cos(a.yaw),y:(a.y||0)+2.08+.12*sin(t*2)}
   wisp(q,t,fade(o.wisp.until-t))
  }
  heldLight(mist,g,eye,t)
  stillMist(g,eye,mist,t)
  signs(mist,g,crew,eye,t)
  mist.end();effects.end()
 }
}
