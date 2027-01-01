// Oak, brick, brass, hemp: most things on the lake have the same surface and
// only other numbers. Give them one program. A missing map becomes a white
// one, and grain, gloss and snow are amounts, so none of them has to be
// prepared apart while somebody waits for the picture.
import {BackSide,DoubleSide,DataTexture,LinearFilter,NearestFilter,SRGBColorSpace,Vector4,RepeatWrapping} from 'three/webgpu'
import {If,attribute,vec2,vec3,vec4,float,mix,smoothstep,varying,uniform,uniformTexture,materialReference,
 materialColor,materialOpacity,materialAlphaTest,diffuseColor,positionView,positionWorld,normalWorldGeometry,normalViewGeometry,negateOnBackSide,instanceColor,batchColor,vertexColor} from 'three/tsl'
import {noise,worldBias,shelter} from './lightField.js'
import {anchored} from './land.js'

// Leaves, bare twigs, snow and spring. The season writes here.
export const winter=new Vector4()
const frost=uniform(winter)

const blank=(r,g,b,a,srgb)=>{
 const t=new DataTexture(new Uint8Array([r,g,b,a]),1,1)
 t.wrapS=t.wrapT=RepeatWrapping;t.minFilter=t.magFilter=LinearFilter
 if(srgb)t.colorSpace=SRGBColorSpace
 t.needsUpdate=true
 return t
}
const white=blank(255,255,255,255,true),level=blank(128,128,255,128)

// A hook says here what it does in numbers. Anything added to the material
// afterwards is a hook nobody vouched for, and keeps its own program.
export function plainly(kw,facts,...hooks){
 const before=kw.plain
 kw.plain={facts:{...before?.facts,...facts},hooks:new Set([...before?.hooks||[],...hooks.filter(Boolean)])}
 return kw
}
const spoken=['glow','colour','cut','bump','tint','rough','metal','specular','finish','output']
export const vouched=kw=>!kw||spoken.every(h=>!kw[h]||kw.plain?.hooks.has(kw[h]))

const extras=['roughnessMap','metalnessMap','emissiveMap','aoMap','bumpMap','envMap','lightMap','alphaMap','displacementMap']
const ordinary=t=>!t||!t.channel&&!t.isVideoTexture&&!t.isRenderTargetTexture&&!(t.minFilter===NearestFilter&&t.magFilter===NearestFilter)
export function isPlain(m){
 return m.type==='MeshStandardNodeMaterial'&&m.side!==BackSide&&!m.transparent&&!(m.alphaTest>0)&&!m.alphaHash&&!m.flatShading&&
  !extras.some(k=>m[k])&&ordinary(m.map)&&ordinary(m.normalMap)&&!m.normalMapType&&
  Object.keys(m.defines||{}).every(k=>k==='KW_PACKED'||k==='STANDARD')&&vouched(m.kw)
}

const none={}
const facts=m=>m.kw?.plain?.facts||none
const coat=uniform(new Vector4()).onObjectUpdate(({material:m},self)=>{
 const f=facts(m),rub=f.rub
 return rub?self.value.set(...rub):self.value.set(0,0,0,1)
})
// Whether the map carries gloss, a polished top, planks, and snow.
const ways=uniform(new Vector4()).onObjectUpdate(({material:m},self)=>{
 const f=facts(m)
 return self.value.set(m.defines?.KW_PACKED&&m.map?1:0,f.polish||0,f.planks||0,f.snow||0)
})
const relief=uniform(new Vector4()).onObjectUpdate(({material:m,object},self)=>
 self.value.set(m.normalMap?m.defines?.KW_PACKED?1:2:0,f32(facts(m).snowy),object.receiveShadow?1:0,0))
const f32=x=>x??1
export const receives=relief.z

const map=uniformTexture(white).onObjectUpdate(({material})=>material.map||white)
const bumps=uniformTexture(level).onObjectUpdate(({material})=>material.normalMap||level)

// What a vertex brings along: the painter's colour, the colour of its copy
// and the dye of a thing on the stage, all multiplied before the surface.
export function paint(builder,m){
 const {object,geometry}=builder
 let c=null
 const add=n=>{c=c?c.mul(n):n}
 if(m.vertexColors===true&&geometry.hasAttribute('color'))add(vertexColor())
 if(object.instanceColor)add(instanceColor)
 if(object.isBatchedMesh&&object._colorsTexture)add(batchColor)
 if(m.kw?.dye)add(vec4(m.kw.dye,1))
 return c
}

// Three writes another program for every way a colour can reach a surface.
// Bring them all in one thread, white where there is none.
export function coloured(builder,m){
 if(m.maskNode||m.opacityNode||m.alphaTestNode||m.alphaHash||m.vertexColors&&builder.geometry.morphAttributes.color)return false
 const colour=m.colorNode?vec4(m.colorNode):vec4(materialColor)
 diffuseColor.assign(colour.mul(varying(paint(builder,m)||vec4(1))))
 diffuseColor.a.assign(diffuseColor.a.mul(materialOpacity))
 if(m.alphaTest>0){
  if(m.alphaToCoverage){
   diffuseColor.a=smoothstep(materialAlphaTest,materialAlphaTest.add(diffuseColor.a.fwidth()),diffuseColor.a)
   diffuseColor.a.lessThanEqual(0).discard()
  }else diffuseColor.a.lessThanEqual(materialAlphaTest).discard()
 }
 if(builder.isOpaque())diffuseColor.a.assign(1)
 return true
}

function stain(at){
 const p=at.xz.add(at.y.mul(vec2(.63,-.41))).div(23).fract()
 return noise.sample(p).level(0).r.mul(.34).add(.74,noise.sample(p.mul(7).fract()).level(1).g.mul(.18))
}

export function plainSurface(m,builder,detail){
 const packed=ways.x,polish=ways.y,planks=ways.z,snow=ways.w
 const cloth=varying(builder.geometry.hasAttribute('uv')?attribute('uv','vec2'):vec2(0))
 const colours=varying(paint(builder,m)||vec4(1))
 const sample=map.sample(map.getTransformedUV(cloth)).bias(worldBias.mul(packed)).toVar()
 const k=cloth.y.mul(13),variation=k.floor().mul(.618).fract().sub(.5).mul(planks).toVar()
 const seam=smoothstep(.414,.449,k.fract().sub(.5).abs()).mul(smoothstep(.04,.33,k.fwidth()).oneMinus(),planks).toVar()
 const dull=mix(1,stain(detail),packed)
 const timber=materialReference('color','color').mul(sample.rgb,dull).mul(coat.w).add(coat.xyz)
  .mul(vec3(.21,.28,.33).mul(variation).add(1),seam.mul(-.29).add(1)).mul(colours.rgb)
 // Flakes lie on what faces the sky. On rails and stones the edge is ragged,
 // and whatever stands under a roof is dry.
 const face=normalWorldGeometry,dust=float(0).toVar(),colour=timber.toVar()
 If(snow.greaterThan(0).and(frost.z.greaterThan(.005)),()=>{
  If(snow.greaterThan(1.5),()=>{dust.assign(smoothstep(.14,.66,face.y).mul(smoothstep(.015,.68,frost.z)))})
  .ElseIf(face.y.greaterThan(-.15),()=>{
   const {uv}=anchored(positionWorld)
   const speck=noise.sample(uv(.34,positionWorld.y.mul(.51))).level(1).g.sub(.5)
   const open=shelter(positionWorld.add(vec3(0,.12,0))).x
   dust.assign(smoothstep(.04,.45,face.y.add(speck.mul(.53))).mul(open,smoothstep(.01,.68,frost.z)))
  })
  dust.mulAssign(relief.y)
  colour.assign(mix(colour,vec3(.96,.965,.97).mul(colour.g.mul(.7).min(.09).add(.94)),dust.mul(.965)))
 })
 const gloss=materialReference('roughness','float')
 const scanned=mix(gloss,gloss.mul(sample.a,1.18).clamp(.06,1),packed).toVar()
 return {
  flags:none,physical:true,lambert:false,shadowNormal:normalWorldGeometry,receives,
  colour:vec4(colour,1),
  rough:scanned,
  // Hands polish the top of the moulding and leave its underside dry.
  worn:({rough,normal})=>rough.mul(smoothstep(.48,.94,normal.y).mul(polish).oneMinus())
   .add(variation.mul(.18),seam.mul(.12)).clamp(planks.mul(.12),1),
  normal:()=>{
   const bare=negateOnBackSide(normalViewGeometry).toVar()
   const seen=bumps.sample(bumps.getTransformedUV(cloth)).toVar(),xy=seen.ra.mul(2).sub(1)
   const scan=vec3(xy,xy.dot(xy).oneMinus().max(.04).sqrt()).mul(.5).add(.5)
   // Three's own tangent frame, but from the thread of cloth read above.
   const n=mix(scan,seen.rgb,relief.x.sub(1).clamp()).mul(2).sub(1).toVar(),lean=n.xy.mul(materialReference('normalScale','vec2'))
   const a=positionView.dFdy().cross(bare).toVar(),b=bare.cross(positionView.dFdx()).toVar()
   const s=cloth.dFdx().toVar(),t=cloth.dFdy().toVar()
   const along=a.mul(s.x).add(b.mul(t.x)).toVar(),across=a.mul(s.y).add(b.mul(t.y)).toVar()
   const size=along.dot(along).max(across.dot(across)).toVar()
   const scale=size.greaterThan(0).select(size.inverseSqrt(),float(0))
   const ridge=along.mul(lean.x).add(across.mul(lean.y)).mul(scale).add(bare.mul(n.z)).normalize().toVar()
   return relief.x.greaterThan(0).select(ridge,bare)
  },
  drift:({normal})=>mix(normal,face,dust.mul(.67)).normalize()
 }
}
export function makePlain(m,builder){
 const {place,dye,plain}=m.kw||none
 m.kw={place,dye,plain:plain||{facts:none,hooks:new Set()},isPlain:true}
 m.side=DoubleSide;m.map=null;m.normalMap=null;m.defines=null
 // Front faces only or both, a face the card draws from the front says so.
 builder.material=builder.context.material=Object.create(builder.material,{side:{value:DoubleSide}})
}
