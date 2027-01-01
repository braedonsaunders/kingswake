import {BackSide,NearestFilter} from 'three/webgpu'
import {If,vec2,vec3,vec4,float,mix,smoothstep,min,max,uv,attribute,materialReference,uniformTexture,
 positionLocal,normalLocal,positionWorld,normalWorldGeometry,normalView,normalViewGeometry,
 cameraViewMatrix,cameraWorldMatrix,cameraPosition,positionView,negateOnBackSide,normalMap,materialMetalness,materialRoughness,diffuseColor} from 'three/tsl'
import {receives} from './lightPlain.js'
import {noise,roomLight,wetness,worldBias} from './lightField.js'

// Run before three applies bones, batching and instance matrices. Shadow
// casters and the colour pass must see the very same bent branch.
export function place(kw){
 if(kw?.place)positionLocal.assign(kw.place({position:positionLocal,normal:normalLocal}))
}

// Interpolating absolute metres loses millimetres near the ends of the
// lake. Ships already use all 16 varyings. Reuse the view position and
// wrap the camera by a whole number of both the 19 m and 23 m repeats.
const relative=cameraWorldMatrix.mul(vec4(positionView,0)).xyz
export function detailPosition(){
 const cell=cameraPosition.xz.mod(19*23)
 return relative.add(vec3(cell.x,cameraPosition.y,cell.y))
}

function stain(at){
 const p=at.xz.add(at.y.mul(vec2(.63,-.41))).div(23).fract()
 return noise.sample(p).level(0).r.mul(.34).add(.74,noise.sample(p.mul(7).fract()).level(1).g.mul(.18))
}

// Keep the texture and its transform attached to the material being drawn,
// even when forty walls share the first wall's compiled node graph.
export function surface(m){
 const flags=m.defines||{},hooks=m.kw||{},at=positionWorld,coords=uv()
 const physical=!!m.isMeshStandardMaterial,lambert=!!m.isMeshLambertMaterial
 const shadowNormal=m.side===BackSide?normalWorldGeometry.negate():normalWorldGeometry
 const normal=negateOnBackSide(normalWorldGeometry)
 const state={flags,lambert,physical,shadowNormal,receives,finish:hooks.finish}
 if(hooks.glow)m.emissiveNode=hooks.glow({at,uv:coords})
 if(flags.KW_PACKED&&m.normalMap){
  const xy=materialReference('normalMap','texture').ra.mul(2).sub(1)
  const z=xy.dot(xy).oneMinus().max(.04).sqrt()
  m.normalNode=normalMap(vec3(xy,z).mul(.5).add(.5),materialReference('normalScale','vec2'))
 }
 if(flags.KW_PACKED||flags.KW_LEAF||hooks.colour||hooks.cut){
  let colour=materialReference('color','color'),alpha=float(1)
  if(m.map){
   const map=uniformTexture(m.map).onObjectUpdate(({material})=>material.map)
   const p=state.mapUV=map.getTransformedUV(uv(m.map.channel))
   // Nearest-only data maps such as the house paint have no sampler
   // binding on WebGPU. Let three fetch the texel without a mip bias.
   const nearest=m.map.minFilter===NearestFilter&&m.map.magFilter===NearestFilter
   const sample=nearest?map.sample(p):map.bias(hooks.bias?worldBias.add(hooks.bias):worldBias)
   colour=colour.mul(sample.rgb)
   alpha=sample.a
   if(flags.KW_LEAF){
    const texel=p.mul(vec2(map.size())),dx=texel.dFdx(),dy=texel.dFdy(),a=dx.dot(dx),b=dy.dot(dy)
    const footprint=max(min(a,b),max(a,b).div(64))
    const gain=flags.SPRAYS?footprint.mul(.22).max(1).log2().mul(.1):footprint.max(1).log2().mul(.12)
    alpha=alpha.mul(gain.add(1))
   }
   if(flags.KW_PACKED){
    state.rough=materialReference('roughness','float').mul(sample.a,1.18).clamp(.06,1)
    if(m.roughnessMap)state.rough=state.rough.mul(materialReference('roughnessMap','texture').g)
    alpha=float(1)
    if(physical&&flags.KW_COAT){
     colour=colour.mul(noise.sample(p.mul(1.7)).r.mul(.3).add(.76,noise.sample(p.mul(vec2(19,31))).g.mul(.2)))
    }else if(physical&&!flags.KW_FIGURE)colour=colour.mul(stain(detailPosition()))
   }
  }
  if(hooks.colour)colour=hooks.colour({colour,at,normal,uv:coords})
  if(hooks.through)state.through=hooks.through(coords)
  if(hooks.cut)alpha=hooks.cut({alpha,uv:coords})
  m.colorNode=vec4(colour,alpha)
 }
 return state
}

export function bump(node,kw){
 if(!kw?.bump)return node
 const normal=node.transformNormalByInverseViewMatrix(cameraViewMatrix)
 // Neighbouring stitches are closer than the spacing
 // between floats. Take slopes before adding the camera translation.
 return kw.bump({normal,at:positionWorld,relative,uv:uv()}).transformNormalByViewMatrix(cameraViewMatrix)
}

export function weather(m,state,builder){
 const at=positionWorld,flat=builder.isFlatShading()?normalViewGeometry:negateOnBackSide(normalViewGeometry)
 const wall=flat.transformNormalByInverseViewMatrix(cameraViewMatrix)
 Object.assign(state,roomLight(state.physical?at.add(wall.mul(.4)):at,at))
 if(!state.physical)return
 const normal=normalView.transformNormalByInverseViewMatrix(cameraViewMatrix)
 const metal=m.kw?.metal?m.metalnessNode=m.kw.metal({metal:materialMetalness,at,normal,uv:uv()}).toVar():materialMetalness
 let rough=state.rough||materialRoughness
 if(state.worn)rough=state.worn({rough,normal})
 else if(m.kw?.rough)rough=m.kw.rough({rough,at,normal})
 const r=m.roughnessNode=rough.toVar(),pool=state.pool=float(0).toVar()
 const {KW_BANK,KW_DRAINED}=state.flags
 // Read the normal before smoothing it under a puddle.
 const soak=wetness.mul(state.room.x,smoothstep(-.35,.5,normal.y)).toVar()
 If(wetness.greaterThan(.004),()=>{
  if(!KW_DRAINED){
   const bed=noise.sample(detailPosition().xz.div(19).fract()).b
   const height=bed.add(wetness.mul(.1)).sub(diffuseColor.rgb.dot(vec3(.3,.6,.1)).sub(.2).mul(.42))
   pool.assign(smoothstep(.56,.68,height).mul(smoothstep(.965,.99,wall.y),soak,state.drained?state.drained.oneMinus():1))
   if(KW_BANK){
    const bank=m.kw?.groundB??(builder.geometry.hasAttribute('groundB')?attribute('groundB','vec4'):null)
    const sunk=bank?bank.z.mul(2.5):float(0)
    pool.mulAssign(smoothstep(0,.18,at.y).mul(smoothstep(0,.04,sunk).oneMinus()))
   }
  }
  diffuseColor.rgb.mulAssign(soak.mul(.5,metal.oneMinus()).oneMinus().mul(pool.mul(.5).oneMinus()))
  r.assign(mix(mix(r,r.min(.36),soak.mul(.8)),.05,pool))
  normalView.assign(mix(normalView,flat,pool.mul(.94)).normalize())
 })
}
