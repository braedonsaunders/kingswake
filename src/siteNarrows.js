import * as T from 'three'
import {tau,brass,iron,gilt} from './portsMason.js'
import {statue} from './beasts.js'
import {glowball} from './beacons.js'
import {bell} from './portsTrades.js'
import {plate,railing,arcs,spot} from './masonry.js'
import {lathe,hash} from './timbers.js'
import {boulder,rowboat,log} from './backwoods.js'
import {keepersOf,tall,onStatue,gallery,steps,bells} from '../shared/siteNarrows.js'
const {sin,cos,PI,abs}=Math

export function* ferrymen({b,root,ground,palette,lights,quality}){
 for(const q of keepersOf){
  const o=statue(q.kind,tall,{near:260,far:900})
  o.position.set(q.x,q.y-.3,q.z);o.rotation.y=q.a;root.add(o)
  // Laid courses under each, then the lake's own stone.
  const m=b.at(q.x,0,q.z,q.a)
  lathe(m,'stone',0x9b968c,0,-4,0,[[17.4,0],[16.4,q.y+2.7],[16.1,q.y+3.2],[15.2,q.y+3.4],[14.9,q.y+3.9],[.001,q.y+3.95]],10)
  for(let i=0;i<34;i++){const a=i*tau/34+hash(i,3)*.16,r=17+5.5*hash(i,q.x),w=2.2+3.6*hash(i,7),x=q.x+r*sin(a),z=q.z+r*cos(a),g=ground(x,z);if(g<-5)continue;boulder(b,x,g+w*.14,z,w,w*.72,w*.9,{seed:i,a:i,moss:.35,tint:0xa9a59b})}
  yield
 }
 const [man,wife]=keepersOf
 // The stair door in the hem of her cloak.
 {
  const m=b.at(steps.x,wife.y,steps.z,wife.a+PI)
  for(const f of [-1,1]){m.box('stone',0xaaa599,f*1.15,0,-.9,.62,3.3,2.6);m.lamp(f*1.15,2.75,.62,.8,{glow:3})}
  m.box('stone',0xaaa599,0,3.0,-.9,2.92,.7,2.7);m.box('stone',0xbdb8aa,0,3.7,-.9,3.3,.2,3)
  m.panel('plain',0x0c0a09,0,0,-1.1,1.7,3.0)
  for(let i=0;i<4;i++)m.box('stone',0x8d897f,0,i*.24,-.45-i*.28,1.66,.24,.3)
  m.box('stone',0xb3ae9f,0,-.3,.9,3.6,.34,1.6)
  lights.push({...steps,y:wife.y+2.6,power:10})
 }
 // One bell to each side of the crossing.
 for(const [i,q] of bells.entries()){
  const k=keepersOf[i],m=b.at(q.x,k.y,q.z,k.a+PI)
  for(const f of [-1,1]){log(m,[f*.95,-.6,0],[f*.8,2.95,0],.12,{tint:0x7d7162});log(m,[f*.95,.2,0],[f*.95,-.2,.9],.07,{tint:0x7d7162})}
  m.box('oak',0x6a5c4b,0,2.86,0,2.35,.2,.26);m.box('slate',0x6b6258,0,3.16,0,2.6,.06,.9)
  bell(m,0,1.92,0,.42,{metal:0xa8824a});m.cord([[.0,1.95,0],[.03,1.3,.05],[.02,.95,.04]],.016)
  m.lamp(.62,2.8,.1,.6,{glow:2.4});lights.push({...q,y:k.y+2.4,power:8})
 }
 yield
 // Her lamp has a walk around it, for whoever trims the wick.
 {
  const m=b.at(gallery.x,gallery.y,gallery.z)
  plate(m,'oak',0x9a8468,gallery.hole-.1,gallery.r,0);plate(m,'oak',0x5c4a38,gallery.hole-.1,gallery.r,-.18,0,tau,{face:-1,shade:.7})
  lathe(m,'plain',iron,0,-.2,0,[[gallery.r,0],[gallery.r+.06,.1],[gallery.r,.22]],40)
  railing(m,arcs(0,tau,30).map(a=>spot(a,gallery.r-.12,0)),{every:2,h:1.05})
  for(let i=0;i<8;i++){const a=i*tau/8;m.tube('plain',iron,[spot(a,gallery.r-.1,-.15),spot(a,3.2,-1.5),spot(a,1.6,-2.3)],.07,7)}
 }
 // The flames themselves, big enough to read by from a deck.
 const flames=keepersOf.map(q=>{
  const p=onStatue(q,...q.lamp),o=glowball(0xffa04a,5.5);o.position.set(p.x,p.y,p.z);root.add(o);return o
 })
 yield
 // Nobody is rowing it.
 const boat=rowboat({root},0,0,0,{L:5.2,B:1.7,paint:0x26303a,trim:0x8b9aa0,oars:false,load:m=>{log(m,[0,.2,-1.9],[0,2.1,-2.15],.035,{tint:0x4a3a2c});m.tube('plain',iron,[[0,2.05,-2.15],[0,2.2,-2.5],[0,2.1,-2.75]],.018,6);m.lamp(0,2.1,-2.75,.9,{glow:0})}})
 const soul=glowball(0x8fe6ff,2.6),halo=glowball(0x5fc8ff,9);boat.add(soul,halo);soul.position.set(0,1.75,-2.75);halo.position.copy(soul.position)
 return {
  update({t,night,open}){
   const f=.85+.1*sin(t*7.3)+.07*sin(t*11.9)
   for(const o of flames)o.material.uniforms.power.value=(.25+1.1*night)*f
   const on=open('called')&&night>.35
   boat.visible=on
   if(on){
    // Six minutes there and back, with a wait on each shore.
    const u=(t%360)/360*2,back=u>1,k=Math.min(1,Math.max(0,(u%1)*1.16-.08)),s=k*k*(3-2*k),A=[-34,-62],B=[36,58],[p,q]=back?[B,A]:[A,B]
    boat.position.x=p[0]+(q[0]-p[0])*s+7*sin(s*PI);boat.position.z=p[1]+(q[1]-p[1])*s
    boat.rotation.y=Math.atan2(-(q[0]-p[0]),-(q[1]-p[1]));boat.bob(t)
    soul.material.uniforms.power.value=1.3*f*night;halo.material.uniforms.power.value=.5*night
   }
  }
 }
}
