import {paint,stroke} from './wildPlants.js'
import {streetRandom} from '../shared/streets.js'
import {needles} from './needles.js'
import {exposure} from './seasonView.js'
import * as T from 'three/webgpu'
import {Fn,If,vec2,vec3,vec4,uniform,attribute,varyingProperty,uv,texture,mix,smoothstep,positionView,cameraPosition,cameraWorldMatrix,faceDirection} from 'three/tsl'
import {prune} from './canopy.js'
import {skin,scale} from './surfaces.js'
import {leafy} from './foliage.js'
import {fill,sunlight} from './woodlandColour.js'
import {noise,sunDir,haze,bounce,horizon,cloudLight,day} from './webgpu/lightField.js'
import {anchored,gust,moving,matrix,localDrift,surveyCut,sway,parted,whim,stipple} from './webgpu/land.js'

// Sun gets through a wood in flecks. Cut gaps along the sun's ray so
// the holes line up through every layer of leaves.
function gapNoise(p){
 const i=p.floor(),f=p.fract(),w=f.mul(f,f.mul(-2).add(3))
 return mix(mix(whim(i),whim(i.add(vec2(1,0))),w.x),mix(whim(i.add(vec2(0,1))),whim(i.add(1)),w.x),w.y)
}

// Moss follows the damp side of the wood. The bark shows through
// between colonies, especially high on a stem and on the sunny face.
export function moss({colour,at,normal},height){
 const {uv}=anchored(at)
 const q=uv(.29,at.y.mul(vec2(.61,-.44)))
 const stain=noise.sample(q)
 const wet=normal.z.negate().mul(.27).add(normal.y.mul(.21),stain.r,stain.g.mul(.48))
 const cover=smoothstep(.86,1.13,wet).mul(height?smoothstep(.18,2.26,height).oneMinus():1)
 const green=vec3(.94,1.14,.36).mul(colour.dot(vec3(.36,.51,.13)),stain.g.mul(.86).add(.59))
 return mix(colour,green,cover.mul(.8))
}

// Scanned bark for boles and limbs, whose uv runs once around and .25 a metre
// up. Crowns are handed their sheet of boughs instead of a name.
const barks={pine:{tone:[.2,.16,.125],own:.6,bump:1.68},birch:{tone:[.46,.42,.36],own:.7,bump:1.32}}
// tuck: between how far and how far it folds into the plainer model, dim: how dark
// its leaves are by then, cast: where its shade gives out, gone: where it does.
export function trunkMaterial(map,clock,reach,leaves=false,{tuck=[1e4,2e4],dim=1,distant=1,cast=[1e4,2e4],gone=[reach-5.5,reach-1.25,1],limber=0}={}){
 const small=leaves&&distant<1
 const Leaf=small?T.MeshBasicMaterial:T.MeshLambertMaterial
 const base=leaves?new Leaf({map,vertexColors:true,side:T.DoubleSide,alphaTest:.42,fog:!small}):
  skin(new T.MeshStandardMaterial({vertexColors:true}),map,{unit:[scale(map)[0]*(map==='pine'?2:1),4],...barks[map]})
 base.userData.prune=true
 if(leaves)leafy(base).defines.SPRAYS=1
 else base.alphaTest=.001
 const eye=uniform(clock.contact.value),heading=uniform(clock.heading.value),bend=uniform(clock.bend?.value??clock.heading.value),survey=uniform(clock.survey.value)
 const walk=uniform(clock.walk?.value??new T.Vector2(0,-1))
 const goneAt=uniform(new T.Vector3(...gone)),castAt=uniform(new T.Vector2(...cast)),tuckAt=uniform(new T.Vector2(...tuck))
 const shade=uniform(leaves?dim:1),tone=uniform(leaves?distant:1),frost=leaves&&uniform(exposure(base).value)
 const thinning=varyingProperty('float'),seed=varyingProperty('float'),tint=varyingProperty('float'),ray=varyingProperty('vec2')
 const place=({position,matrix:pose,branchRoom,instanceColour})=>Fn(builder=>{
  const m=pose??matrix(),root=m.element(3).xyz,range=root.xz.distance(eye.xz)
  seed.assign(root.xz.dot(vec2(.5271,.3263)).fract())
  const fold=builder.geometry.hasAttribute('tuck')?attribute('tuck','vec4'):vec4(0,0,0,1)
  const tight=smoothstep(tuckAt.x,tuckAt.y,range),p=position.add(fold.xyz.mul(tight)).toVar()
  const at=m.mul(vec4(p,1)).xyz,h=at.y.sub(root.y).max(0),axis=m.element(0).xz,dir=axis.div(axis.length().max(.001))
  tint.assign(leaves?mix(tone,fold.w.mul(shade),tight):h)
  let mask=surveyCut(root.xz,survey,eye)
  if(leaves)mask=mask.max(surveyCut(at.xz,survey,eye))
  let fade=smoothstep(goneAt.x,goneAt.y,range.sub(dir.x.mul(dir.y,goneAt.z,6)))
  if(!builder.material.colorWrite){
   fade=fade.max(smoothstep(castAt.x,castAt.y,range))
   const sun=cameraWorldMatrix.element(2).xyz
   ray.assign(at.xz.sub(sun.xz.div(sun.y.max(.2)).mul(at.y.sub(root.y))))
  }
  thinning.assign(fade.max(mask.mul(smoothstep(.17,1.56,h))))
  // Only the roots follow the rock. Keep their shoulders in the bole.
  const grip=!leaves&&branchRoom&&builder.geometry.hasAttribute('bough')?
   branchRoom.x.equal(0).and(attribute('bough','float').lessThan(0)).select(
    at.xz.sub(root.xz).dot(branchRoom.yz).mul(smoothstep(.06,.39,p.y).oneMinus()),0):0
  const tip=uv().y.mul(4).fract().pow2()
  // A sapling bends from its root. On an old tree only the low tips
  // beside the walker yield, so the wood stays firmly in the ground.
  const brush=leaves?parted(at.xz,h,eye,walk).mul(tip,.48,smoothstep(.5,1.6,at.y.sub(eye.y).abs()).oneMinus()):vec2(0)
  const part=limber?parted(root.xz,h,eye,walk):brush
  return moving(clock.time,time=>{
   const wind=gust(root.xz,time)
   let drift=bend.mul(sway(root.xz,h,time,wind))
   if(leaves){
    const flicker=at.dot(vec3(.84,1.81,1.93)).sub(time.mul(3.61)).sin()
    drift=drift.add(heading.mul(wind).add(vec2(heading.y,heading.x.negate()).mul(flicker,.53)).mul(tip,.128))
   }
   const d=drift.add(part,prune(at.xz.add(drift).sub(root.xz),branchRoom))
   let lift=drift.dot(drift).mul(-.5).div(h.max(3.6)).sub(part.dot(part).mul(.34))
   // Snow builds on the broad back of each spray and weighs down the tip.
   if(leaves)lift=lift.add(tip.mul(-.14).add(.057).mul(frost.z,smoothstep(.1,1,h)))
   const bent=p.add(localDrift(m,vec3(d.x,lift.add(grip),d.y)))
   return instanceColour?instanceColour.g.equal(0).select(vec3(0),bent):bent
  })
 })()
 const d2=positionView.dot(positionView)
 // A single close sheet covers pine, birch, maple and trembling aspen.
 // Keep its gradients inside the same spray when a quad straddles a seam.
 const id=uv().mul(4).floor().dot(vec2(1,4)),sheet=id.equal(9).select(3,id.mod(4))
 const near=d2.lessThan(81).and(id.lessThan(3).or(id.equal(4)).or(id.equal(9)).or(id.equal(12)))
 const fan=Fn(()=>{
  const p=uv().mul(4),dx=p.dFdx().mul(.31).toVar(),dy=p.dFdy().mul(.31).toVar(),sample=vec4(0).toVar()
  If(near,()=>{
   const tile=vec2(sheet.mod(2),sheet.mul(.5).floor())
   sample.assign(texture(needles(),p.fract().add(tile).mul(.5)).grad(dx,dy))
  })
  return sample
 })().toVar()
 const flight=clock.flight??uniform(0)
 const detail=near.select(smoothstep(23,81,d2).oneMinus().mul(flight.oneMinus()),0)
 // Resin runs down a narrow fissure and catches a point of sun.
 const resin=Fn(()=>{
  const p=uv().mul(vec2(2.8,.31))
  const sap=noise.sample(p).toVar()
  return smoothstep(.69,.81,sap.r).mul(smoothstep(.44,.71,sap.g),smoothstep(9,36,d2).oneMinus())
 })().toVar()
 const cut=({alpha,uv})=>Fn(builder=>{
  If(thinning.greaterThan(0),()=>{stipple(seed).lessThan(thinning).discard()})
  if(!builder.material.colorWrite){
   if(leaves)gapNoise(ray.mul(.55)).mul(.5).add(gapNoise(ray.mul(1.7).add(7)).mul(.32),gapNoise(ray.mul(4.1)).mul(.18)).greaterThan(.58).discard()
   return alpha
  }
  if(!leaves){
   if(builder.geometry.hasAttribute('bough'))attribute('bough','float').greaterThan(.5).and(d2.lessThan(.55)).discard()
   return alpha
  }
  // A hole in the sheet cannot pass the cut, even in the deepest
  // snow. Skip the corner and edge tests for those fragments.
  const thick=frost.z.mul(.13).add(1)
  const opacity=(small?alpha:mix(alpha,fan.a,detail)).mul(thick).toVar()
  const flat=small?null:positionView.dFdx().cross(positionView.dFdy()).toVar()
  opacity.lessThan(.42).discard()
  // In coarse mip levels the dense birches fill right to the corners
  // of the sheet. Taper those corners before they read as rectangles.
  const q=uv.mul(4).fract().sub(.5)
  If(d2.greaterThan(144),()=>{
   const corners=smoothstep(.11,.32,q.dot(q).add(whim(q.mul(23).floor()).sub(.5).mul(.12))).mul(smoothstep(144,900,d2))
   opacity.mulAssign(corners.oneMinus())
  })
  if(!small)If(d2.lessThan(784),()=>{
   opacity.mulAssign(smoothstep(.003,.055,q.abs().x.max(q.y).negate().add(.5)))
   const edge=flat.dot(positionView).abs().div(flat.length().mul(d2.sqrt()).max(1e-9))
   const slim=smoothstep(.06,.2,edge).oneMinus().mul(smoothstep(256,784,d2).oneMinus())
   opacity.mulAssign(smoothstep(.16,2.56,d2).mul(slim.oneMinus()))
  })
  return opacity
 })()
 const colour=({colour,at,normal})=>{
  if(!leaves){
   const bark=moss({colour,at,normal},tint)
   return map==='pine'?mix(bark,vec3(.39,.182,.048),resin.mul(.63)):bark
  }
  const turning=colour.r.sub(colour.g.mul(.69)).max(0)
  const dye=colour.add(vec3(-.88,.63,0).mul(turning))
  const spray=small?dye:mix(dye,fan.rgb.mul(vec3(.85,.96,.98)),detail)
  return spray.mul(tint,vec3(.87,.78,.88))
 }
 const season=({colour})=>{
  // A flying eye takes in clusters of leaves at once. Bring the bright
  // tips and hollow centres towards the middle green of a spray. Keep
  // its hue, the light falling on it and the season of the tree.
  const luma=colour.dot(vec3(.39,.52,.09))
  const gain=mix(1,luma.mul(16).add(1).reciprocal().mul(2),flight.mul(.63))
  const light=luma.mul(gain),c=mix(colour.mul(gain),vec3(light),day.mul(.19))
  return mix(mix(c,vec3(.82,1.45,.36).mul(light),frost.w.mul(2.7).min(1)),
   vec3(.55,1.08,.8).mul(light).add(smoothstep(.06,.26,light).mul(.54)),frost.z)
 }
 // Light scattered through the canopy reaches the undersides too.
 // A backlit spray picks up extra warmth from its translucent tips.
 const finish=({reflectedLight,at})=>{
  const through=at.sub(cameraPosition).normalize().dot(sunDir).clamp().pow4().pow2()
  const vein=uv().y.mul(4).fract().mul(.82).add(.23)
  const kind=uv().x.mul(4).floor(),broad=kind.equal(1).or(kind.equal(2))
  reflectedLight.indirectDiffuse.mulAssign(mix(vec3(1.48,1.55,1.29),vec3(1.16,1.13,1.08),day))
  reflectedLight.directDiffuse.mulAssign(vec3(1.12,.94,.32).mul(through,vein,broad.select(1,.82),frost.z.oneMinus()).add(1))
 }
 // Behind the solid trunks and hills, draw the nearest cutouts first.
 const order=leaves?(distant<1?5:dim<1?4:2):0
 base.kw={key:leaves?'sprays':'wood',order,place,colour,cut,finish:leaves?finish:undefined,tint:leaves?season:undefined,bump:leaves?({normal})=>normal.mul(faceDirection):undefined}
 if(map==='pine')base.kw.rough=({rough})=>mix(rough,.21,resin)
 if(leaves)base.kw.bias=flight.mul(1.72).sub(1.1)
 // Outside the shadow cascades a leaf fits in a couple of pixels.
 // Keep the same wrap and skylight, without the local lamps and probes.
 if(small)base.kw.output=({normal:n,at,colour,uv})=>{
  const nl=n.dot(sunDir),back=at.sub(cameraPosition).normalize().dot(sunDir).clamp()
  const k=uv.x.mul(4).floor(),broad=k.equal(1).or(k.equal(2))
  const through=nl.mul(-.5).add(.62).clamp().mul(back.pow2(),broad.select(1,.34))
  const sun=vec3(1.3,1.22,.42).mul(through).add(nl.mul(.8).add(.2).clamp())
  const sky=fill(n.y.mul(.5).add(.5)).add(bounce.mul(n.y.oneMinus().pow2().mul(.21).add(.16)),
   horizon.mul(.3,n.y.abs().oneMinus(),n.xz.dot(sunDir.xz).mul(.4).add(.6)))
  return haze(colour.mul(sky.add(sunlight.mul(sun,cloudLight(at.xz))),1/Math.PI),at)
 }
 return base
}

// One spray of twigs. Keep the fine forks in the alpha channel so
// they merge into a veil at a distance instead of costing more wood.
let brush
function twigMap(){
 if(brush)return brush
 brush=paint(512,512,c=>{
  const r=streetRandom(249)
  c.lineCap='round'
  function twig(x,y,a,l,w,n){
   const u=x+l*Math.sin(a),v=y-l*Math.cos(a)
   stroke(c,'#ffffff',w,x,y,u,v)
   if(!n)return
   const side=r()>.5?1:-1
   twig(u,v,a*.87+side*.19,l*.74,w*.69,n-1)
   for(const f of [-1,1]){
    if(n<3&&f===side)continue
    const t=.29+.66*r()
    twig(x+(u-x)*t,y+(v-y)*t,a*.68+f*(.38+.56*r()),l*(.56+.21*r()),w*.64,n-1)
   }
  }
  twig(256,512,0,139,8,5)
 })
 brush.anisotropy=4
 return brush
}
export function twigMaterial(wood){
 const m=new T.MeshBasicMaterial({name:'Winter twigs',side:T.DoubleSide,alphaTest:.24,fog:false})
 const spring=uniform(exposure().value).w
 const cut=({uv})=>wood.kw.cut({alpha:texture(twigMap(),uv).a,uv})
 m.kw={key:'winter twigs',order:3,place:wood.kw.place,cut,output:({at})=>{
  const light=fill(.69).add(sunlight.mul(.37))
  const buds=smoothstep(.27,.94,uv().y).mul(spring)
  return haze(mix(vec3(.105,.071,.053),vec3(.32,.44,.09),buds).mul(light,.3183),at)
 }}
 return m
}
