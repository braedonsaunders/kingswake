import * as T from 'three/webgpu'
import {armour} from '../../shared/armour.js'
import {galeHelm,stormCoat,stormCuff,stormGloves,stormLegs,stormBoots} from './stormCaptain.js'
import {northernArmour} from './northernArmour.js'
import {lakeDozenArmour} from './lakeDozenArmour.js'
import {armourSet} from './armourCuts.js'
import {boiler} from './stove.js'
import {measure} from '../kinds.js'
import {BUILD} from '../rig.js'
import {block} from '../hats.js'
import {modelIndex,keepModel,touch} from '../modelCache.js'
import {tiers} from '../../shared/ladder.js'
import {finish,smith,smithMaterial,palette} from './armourSmith.js'
import {helmet,coat,trousers,boots,gloves,gauntlet,distant} from './lakeArmour.js'

const cache=modelIndex(),cuffs=new Map(),mat=smithMaterial(),draped=smithMaterial(true)
// Every forged set shares one base (armourBase) and only overrides its own cuts.
const plated=make=>armourSet({
 palette:g=>palette(make,g),
 head:(b,p,f)=>b.far?distant(b,p,f,'head'):helmet(b,p),
 body:(b,p,f)=>b.far?distant(b,p,f,'body'):coat(b,p,f),
 hands:(b,p,f)=>b.far?distant(b,p,f,'hands'):gloves(b,p,f),
 legs:(b,p,f)=>b.far?distant(b,p,f,'legs'):trousers(b,p,f),
 feet:(b,p,f)=>b.far?distant(b,p,f,'feet'):boots(b,p,f),
 cuff:gauntlet
})
// A shoulder yoke over the woven jack. Its scallops, binding and studs
// change with the weave. Mail has a deeper, overlapping collar.
function mantle(b,p,f){
 const {cloth,steel,edge,pattern}=p,mail=!!p.mail
 b.bind('chest',0,0,0,f.wide,1,f.deep)
 const hem=a=>-(mail?7:4)*Math.cos(a)**6+.72*Math.cos((4+pattern%5)*a)
 const warp=(a,y)=>[hem(a)*(157-y)/13,0]
 b.shell(mail?steel:cloth,[[144,23,18,-3],[149,21,16,-3],[154,16,13,-3],[157,10,10,-3]],{warp})
 b.oval(edge,144,23.1,18.2,-3,.64,-Math.PI,Math.PI,hem)
 if(b.far)return
 b.oval(edge,157,10.1,10.1,-3,.55)
 for(let i=0;i<1+Math.floor(pattern/4);i++){
  const y=145+i*1.48
  b.oval(i%2?cloth:edge,y,23-(y-144)*.4,18.3-(y-144)*.4,-3,.24,-Math.PI,Math.PI,a=>warp(a,y)[0])
 }
 for(const s of [-1,1])for(let i=1;i<=6;i++){
  const a=i*.27
  b.ball(edge,s*19.35*Math.sin(a),151+hem(a)*.45,-3-15.35*Math.cos(a),.52)
 }
}
export const sets={
 hide:armourSet({palette:()=>({cloth:finish(0x684623,.03,.8),edge:finish(0xe4b877,.52)}),body:mantle}),
 mail:armourSet({...plated('mail'),body:mantle}),
 lakeguard:plated('lakeguard'),
 stove:plated('stove'),
 storm:armourSet({drape:true,palette:g=>palette('storm',g),head:galeHelm,body:stormCoat,hands:stormGloves,legs:stormLegs,feet:stormBoots,cuff:stormCuff}),
 ...northernArmour,
 ...lakeDozenArmour
}
function surface(set,tier){
 // Existing filigree cuts have three levels of detail. The inlay and
 // plate material are independent of the number of ribs or rivets.
 const p=set.palette(Math.ceil(tier/5)),{metal,cloth}=tiers[tier]
 for(const k of ['steel','trim','edge','silver','cloth','pad']){
  if(!p[k])continue
  const m=k==='cloth'||k==='pad'?cloth:metal
  const a=finish(m.colour,p[k].metal,m.roughness)
  a.c.lerp(p[k].c,k==='steel'||k==='cloth'?.13:.55);p[k]=a
 }
 p.pattern=metal.pattern
 p.mail=set===sets.mail
 if(p.mail)p.cloth=finish(cloth.colour,.03,cloth.roughness)
 return p
}
export function forged(cut,kind,l,far){
 const key=[cut.key,l.plates,far].join('|')
 const last=cache.get(key)
 if(last)return last
 const {sex}=cut,{shoulder,head}=BUILD[sex],b=smith(cut,far)
 const {weight=0,belly=0,muscle=0,hips=0,bust=0,shoulders=0}=measure(kind,l).shape
 const fit={wide:1+.15*weight+.055*muscle+.05*belly,deep:1+.065*Math.abs(weight)+.11*belly+.065*bust,
  shoulder:100*shoulder+1.4+1.5*weight+1.5*shoulders,wrist:100*shoulder,
  arm:1+.056*weight+.055*muscle,leg:1+.06*weight+.045*hips}
 for(const [k,tier] of l.plates){
  const {at,make}=armour[k],set=sets[make],p=surface(set,tier)
  if(at==='head'){
   const q=cut.marks?.eyes&&block(cut.marks,'kettle')
   const [x,y,z]=q?new T.Vector3(q.x,q.y,q.z).applyMatrix4(new T.Matrix4().fromArray(cut.rest.head)).multiplyScalar(100).toArray():[0,171,-5]
   b.bind('head',x,y,z,head*(q?.s||1),head,head*(q?.s||1))
  }
  set[at](b,p,fit)
 }
 const model={levels:[b.done()],far,hinges:b.hinges}
 cache.set(key,model);keepModel(model)
 return model
}
// Both meshes use the very same skeleton, including stretched arms on the
// oars, but the armour has its own opaque material and a single draw call.
export function mountArmour(who,look){
 const body=who.group.children[0]
 who.boiler?.remove();who.boiler=null
 who.shell?.removeFromParent();who.shell=null;body.fitPlate=null;body.plateRoom=0
 if(!look?.plates)return
 const {cut,kind}=body.material.userData
 const material=look.plates.some(([k])=>armour[k].at==='body'&&sets[armour[k].make]?.drape)?draped:mat
 // Keep a relaxed wrist clear of the flared hip belt. Aiming and hand
 // targets are solved later, independently of this resting angle.
 const {weight=0,muscle=0,belly=0}=measure(kind,look).shape
 const extra=Math.max(0,...look.plates.map(([k])=>sets[armour[k].make]?.room||0))
 if(look.plates.some(([k])=>['body','hands'].includes(armour[k].at)))body.plateRoom=.096+extra+Math.max(0,.067*weight+.033*muscle+.02*belly)
 let model
 body.fitPlate=(t,walk,actor,run)=>{
  if(!cut.ready||cut!==body.userData.cut)return
  const far=body.geometry!==cut.levels[0]&&!who.studio
  if(model&&model.far===far){touch(model);who.boiler?.tick(t,walk,actor,run);return}
  model=forged(cut,kind,look,far)
  who.boiler?.remove();who.boiler=model.hinges.length?boiler(who,model.hinges):null
  who.boiler?.tick(t,walk,actor,run)
  if(who.shell){who.shell.geometry=model.levels[0];return}
  const m=who.shell=new T.SkinnedMesh(model.levels[0],material)
  m.name='Armour';m.castShadow=m.receiveShadow=true;m.boundingSphere=body.boundingSphere
  m.bind(body.skeleton,body.bindMatrix);who.group.add(m)
 }
}
export function ownCuff(make,tier){
 const key=make+tier
 if(!cuffs.has(key)){
  const b=smith(null),set=sets[make]
  b.bind('elbow',0,.15,0,1.15,1.18,1.15)
  set.cuff(b,surface(set,tier))
  cuffs.set(key,b.done())
 }
 return new T.Mesh(cuffs.get(key),mat)
}
