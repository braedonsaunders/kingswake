import {peoples} from '../shared/peoples.js'
import * as T from 'three'
import {kinds,figured,measure,faceOf,heads,headNo,wide,garments} from './kinds.js'
import {tailored,rigOf} from './tailorShop.js'
import {ageModels,modelIndex,touch} from './modelCache.js'
import {fabric,fetchCloth,bringCloth} from './cloth.js'
import {bringHeads} from './heads.js'
import {complete,packed,outfit,asLook,winterLook} from './wardrobe.js'
import {capFor,hatOf,fits,wearHat,hatFor,hatWeather} from './hats.js'

// The people of the lake. One body for everybody, given a shape of its own, a
// face, and real clothes to wear (tailor.js makes it, cloth.js is what it is
// made of), all of it on the skeleton that the game's own movements were written
// for. A figure is known by its material: that says who it is and what was cut.
export {figured}
// How the people who can be asked for a lesson are dressed, by their name in the
// town: whoever steps out to spar is drawn in the clothes they had on.
export const dresses=new Map()
// Joints in centimetres, in the shape the animation already understands.
export const frame=kind=>({...rigOf(kinds[kind].sex)})
export const present=(kind,woman)=>figured(kind)?kind:woman?'goodwife':'sailor'
export const dressFigures=renderer=>{bringCloth(renderer);bringHeads(renderer)}
const keyOf=l=>[l.pinions,l.people,l.sex,l.face,l.hairStyle||'',l.beard||'',l.glasses||'',l.skin,l.style,l.wear,l.top,l.bottom,l.second,l.hair,l.fixed,l.tan,l.shape,l.girth,l.body&&JSON.stringify(l.body),l.hat?.name,l.hat?.tint,l.singed?1:0,l.glove,l.tied?1:0].join('|')
// The same people from another vat. A number is a dye for whatever shows most,
// and an outfit from the wardrobe says what everything looks like.
// What one can see the inside of.
const open=n=>wide.has(n)||garments[n].kind==='wrap'||garments[n].kind==='top'&&n!=='shirt'
const rail=modelIndex()
const sleeved=new Set(['gown','robe'])
export function dyed(kind,look){
 const l=complete(kind,look),key=kind+keyOf(l);let m=rail.get(key)
 if(m)return m
 const spec=measure(kind,l)
 if(l.pinions)spec.pinions=true
 if(l.tied)spec.tied=true
 const linen=spec.wear.some(n=>!['shirt','smock'].includes(n)&&['top','gown'].includes(garments[n].kind))
 const cut=tailored(spec),outfit=[spec.sex==='m'?'m':'w',...spec.wear];fetchCloth(outfit)
 const make=()=>{const q=fabric({face:spec.head,sex:spec.sex,hairStyle:spec.hairStyle,beard:spec.beard,dyes:l,tan:l.tan,singed:l.singed,glove:l.glove,name:kind});if(spec.wear.some(open)){q.side=q.shadowSide=T.DoubleSide};Object.assign(q.userData,{cut,kind,outfit,look:l,remake:make});if(l.hat)capFor(q,l.hat)
  const grin=()=>{const k=cut.marks,u=q.userData.uniforms,[x=0,y=0,z=0]=k?.by||[];if(k?.mouth){u.grinAt.value.fromArray(k.mouth).add({x,y,z});u.beardAt.value.set(k.mouth[0]+x,k.mouth[1]+y,k.mouth[2]+z,(linen?2:0)+(spec.sex==='w'?1:0))}
   if(k?.eyes)u.eye.value.fromArray(k.eyes[1])
   if(k?.eyes&&k?.mid){u.hairCut.value.x=(k.eyes[0][1]+k.eyes[1][1])/2;u.hairCut.value.y=k.mid[2]+z}
   if(k?.foreUV)u.skinUV.value.set(k.foreUV[0],k.foreUV[1])
   // One eyebrow short.
   if(l.singed&&k?.eyes){const [ex,ey]=k.eyes[1];u.singe.value.set(ex+x+.003,ey+y+.0205,0,1)}}
  if(cut.ready)grin();else cut.waiting.push(grin)
  return q}
 rail.set(key,m=make())
 return m
}
// Keep the hair block and the headwear in step. A material can be
// shared by several people, so change outfits instead of its uniforms.
export function outdoors(group,kind,look,who){
 const {hat:own,...l}=complete(kind,look),body=group.children[0],named=hatOf(who,kind,l)
 let last,hat,choice,lift=0
 function update(inside,rain){
  const weather=inside?-1:hatWeather(rain)
  if(weather===last)return
  const changed=(last===2)!==(weather===2)
  last=weather
  const next=inside?null:own||(!weather&&named)||hatFor(kind,l,weather)
  if(!changed&&(choice===next||choice&&next&&choice.name===next.name&&choice.tint===next.tint))return
  hat?.removeFromParent();hat?.release()
  choice=next;lift=0
  const suit=weather===2?winterLook(kind,l):l
  body.material=dyed(kind,next?{...suit,hat:next}:suit)
  hat=next?wearHat(group,kind,next):null
 }
 update(true,0)
 function tip(up){
  if(!hat?.visible||lift===up)return
  hat.position.y+=(up-lift)*.045
  hat.rotation.x-=(up-lift)*.17
  lift=up
 }
 return {update,tip,release(){hat?.removeFromParent();hat?.release()}}
}
// Whoever has a name may have a hat to go with it. Gives back the hat, which has
// to be released when they go.
export function dressed(group,kind,look,who){
 const l=complete(kind,look),hat=l.hat||hatOf(who,kind,l);group.children[0].material=dyed(kind,hat?{...l,hat}:l)
 return hat?wearHat(group,kind,hat):null
}
// The same, for whoever is in charge: out of their own wardrobe, and never bareheaded.
export function master(who,seed){
 const body=who.group.children[0],kind=body.material.userData.kind;wear(who,seed)
 const l=body.material.userData.look,hat={name:'felt',tint:null,lean:0};if(!fits(kind,l))return who
 body.material=dyed(kind,{...l,hat});wearHat(who.group,kind,hat);return who
}
// Dresses somebody who has just walked on. The same seed is the same person.
export function wear(who,seed,look){
 const body=(who.group||who).children[0],kind=body?.material?.userData.kind;if(!kind)return who
 if(look){body.material=dyed(kind,look);return who}
 let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619)
 body.material=dyed(kind,outfit(kind,()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9|0;return ((h^h>>>13)>>>0)/4294967296}));return who
}
const people=modelIndex(),none=new T.BufferGeometry();none.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));none.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.4);none.userData.shared=true
export function person(kind){
 let p=people.get(kind);if(p)return p
 const material=dyed(kind,null),cut=material.userData.cut
 p={kind,material,levels:cut.levels,get ready(){return cut.ready},waiting:cut.waiting};people.set(kind,p);return p
}
// Everybody in sight is measured from the camera that drew the last frame.
const eye=new T.Vector3()
let low=false
export const watchFrom=(camera,quality)=>{low=quality==='low';eye.setFromMatrixPosition(camera.matrixWorld);ageModels()}
export const away=(x,y,z)=>Math.hypot(x-eye.x,y-eye.y,z-eye.z)
// The shape for somebody at this distance. Until a new coat is finished they
// keep the old one on.
export function nearness(kind,mesh){
 const u=mesh.userData,worn=mesh.material.userData
 // Whoever fights has their wide sleeves tied back, whatever they have put on.
 if(u.fights&&worn.look&&!worn.look.tied&&worn.outfit.some(n=>sleeved.has(n)))mesh.material=dyed(worn.kind,{...worn.look,tied:true})
 const cut=mesh.material.userData.cut
 if(cut?.ready&&u.cut!==cut){u.cut=cut;const s=mesh.skeleton;s.boneInverses=s.bones.map((b,i)=>cut.inverses[i]||s.boneInverses[i])}
 const c=u.cut;if(!c)return none
 const people=peoples[mesh.material.userData.look?.people]
 mesh.scale.set(people?.width||1,people?.height||1,people?.width||1)
 touch(c);const m=mesh.matrixWorld.elements,d=Math.hypot(m[12]-eye.x,m[13]-eye.y,m[14]-eye.z)
 return c.levels[d<(low?4:7)?0:d<(low?13:24)?1:2]
}
export const ready=mesh=>!!mesh.userData.cut
export {faceOf,heads,headNo,packed,asLook}
