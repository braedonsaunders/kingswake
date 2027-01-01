// Leave the r188 BRDFs, their energy compensation and the light units in
// three's hands. Feed them the same irradiance and radiance as the lake.
import {If,Loop,Break,float,vec3,mix,smoothstep,max,step,
 normalView,normalWorld,positionWorld,positionViewDirection,cameraWorldMatrix,diffuseColor,roughness,
 clearcoatNormalView,clearcoatRoughness,retroreflectivity} from 'three/tsl'
import {lampScene} from './lightLamps.js'
import {row,deck,moving,beams,movers,lampAt,deckAt,dome,day,horizon,cloudLight,bounce,sunDir,radiance as sunlightColour} from './lightField.js'

// The constants that set the balance of daylight, shelter and lamplight.
const light={fill:.13,size:.0044,bounce:.84,horizon:.3,indoor:.2,window:[1.12,1,.82],
 lamp:[1,.56,.24],inside:[.87,.625,.4],faces:[.8,.645,.49],figure:1.22}

function lamplight({irradiance,radiance},sky,N,R,figure,local){
 const dusk=max(row(6).z,sky.oneMinus().mul(.62,step(.5,row(5).w)))
 If(dusk.greaterThan(.003),()=>{
  const at=positionWorld,q=lampAt(at.xz).toVar()
  const glow=float(0).toVar(),shine=float(0).toVar()
  const fill=sky.oneMinus().mul(.38).add(figure?.26:.1).toVar(),soft=roughness.sqrt().toVar()
  const keen=mix(160,5,soft).mul(figure?.45:1).toVar(),bright=mix(5,.28,soft).toVar()
  function add(E,L,f,spec){
   glow.addAssign(E.mul(mix(f,1,N.dot(L).mul(.86).add(.14).clamp())))
   if(R)shine.addAssign(E.mul(bright,spec,R.dot(L).clamp().pow(keen)))
  }
  if(local)q.mulAssign(local.shade(at,N,q,sky,dusk,fill,add))
  If(row(deck+1).x.greaterThan(.004),()=>{q.addAssign(deckAt(at))})
  If(q.r.greaterThan(.0001),()=>{
   const d=vec3(q.g,q.a.sub(at.y.mul(q.r)),q.b).div(q.r)
   const h=d.xz.dot(d.xz).add(1.3),E=q.r.mul(h).div(h.add(d.y.pow2())).mul(dusk,mix(2.7,1,sky))
   add(E,d.div(d.dot(d).add(.09).sqrt()),fill,1)
  })
  Loop(movers,({i})=>{
   If(float(i).greaterThanEqual(row(6).w),()=>{Break()})
   const m=row(i.add(moving)),beam=row(i.add(beams)),d=m.xyz.sub(at).toVar(),power=m.w.toVar(),spec=float(1).toVar()
   If(beam.w.greaterThan(0),()=>{
    const along=d.xz.dot(beam.xz).negate().clamp(0,beam.w).toVar()
    d.addAssign(beam.xyz.mul(along))
    power.mulAssign(smoothstep(.12,1,along.div(beam.w)).mul(.66).oneMinus().mul(smoothstep(.25,1.85,d.y)))
    spec.assign(.08)
   })
   const r=d.dot(d)
   If(r.lessThanEqual(196),()=>{
    const E=power.div(r.add(.25)).mul(r.div(196).oneMinus().pow2())
    add(E,d.div(r.add(.01).sqrt()),fill.mul(.6),spec)
   })
  })
  let tint=mix(vec3(...light.inside),vec3(...light.lamp),sky)
  if(figure){
   tint=mix(tint,vec3(...light.faces),.55)
   glow.divAssign(glow.sub(1.2).max(0).mul(.16).add(1))
   if(R)shine.mulAssign(float(.42).div(shine.mul(.9).add(1)))
  }
  irradiance.addAssign(tint.mul(glow))
  if(R)radiance.addAssign(tint.add(vec3(0,.04,.04)).mul(shine))
 })
}

function indirect(ctx,{room,patch,pool,physical,flags,masonry},lit,fill,local){
 const {irradiance,radiance,reflectedLight}=ctx,sky=room.x,pane=room.y
 const N=normalWorld,R=physical?positionViewDirection.negate().reflect(normalView).transformDirection(cameraWorldMatrix).toVar():null
 const down=N.y.oneMinus().mul(.5)
 // The bright half of the sky remains visible under passing cloud.
 // Keep the direction out of the lamps and the interior bounce.
 const side=N.xz.dot(sunDir.xz),outside=sky.mul(day,smoothstep(.12,.55,sunDir.y))
 irradiance.mulAssign(side.mul(.47).sub(.09).mul(outside).add(1))
 lamplight(ctx,sky,N,R,flags.KW_FIGURE,local)
 irradiance.addAssign(fill)
 irradiance.addAssign(bounce.mul(down.pow2().mul(light.bounce).add(.16),lit.mul(.68).add(.32)))
 irradiance.addAssign(horizon.mul(light.horizon,N.y.abs().oneMinus().max(0),side.mul(.4).add(.6)))
 // Light returned from the bright street below a shaded wall. The
 // dressed lips facing down pick up more than the sky-facing courses.
 if(masonry){
  const shade=lit.oneMinus().clamp().mul(sky,masonry.select(1,0))
  const returnLight=bounce.mul(vec3(1.16,.91,.64)).add(horizon.mul(.18))
  irradiance.addAssign(returnLight.mul(shade,down.pow2().mul(1.37).add(.13),side.mul(-.34).add(1)))
 }
 irradiance.mulAssign(mix(vec3(...light.window).mul(pane).add(light.indoor),vec3(1),sky))
 const incoming=horizon.mul(.62).add(vec3(.8,.76,.68).mul(day))
 irradiance.addAssign(incoming.mul(room.z,N.y.mul(.32).add(.78)))
 irradiance.addAssign(vec3(2.8,1.44,.57).mul(room.w,day.mul(-.63).add(1),N.y.mul(.22).add(.78)))
 irradiance.addAssign(sunlightColour.mul(vec3(.38,.2,.08),patch.y))
 if(local){
  const reflected=local.probes.sample(positionWorld,N)
  irradiance.addAssign(reflected)
  // The plaster opposite a dark panel is visible in its finish even
  // when the wood absorbs most of the diffuse return. Give walls
  // facing one another a stronger return than the floor gets from
  // the dark ceiling. Smooth surfaces keep the sharp lamp image.
  if(R){
   const facing=mix(.84,1/Math.PI,N.y.abs())
   radiance.addAssign(reflected.mul(roughness,sky.oneMinus(),day.oneMinus(),facing))
  }
 }
 if(flags.KW_FIGURE){
  const facing=normalView.dot(positionViewDirection).clamp()
  irradiance.mulAssign(light.figure)
  irradiance.addAssign(horizon.mul(.42).add(bounce.mul(.5)).mul(mix(pane.add(.35),1,sky),facing.pow(1.4)))
  const rim=facing.oneMinus().pow(2.6).mul(smoothstep(.05,.45,day).oneMinus(),sky,N.y.mul(.6).add(.6).clamp().mul(.65).add(.35))
  reflectedLight.indirectSpecular.addAssign(horizon.mul(1.1).add(vec3(.012,.017,.026)).mul(rim))
 }
 if(R){
  const hush=R.dot(N).mul(1.3).add(1).clamp()
  const street=pool.mul(smoothstep(.12,.5,R.y).mul(-.45).add(.6)).oneMinus()
  radiance.addAssign(dome(R,roughness).mul(mix(pane.mul(.35).add(.1),1,sky.pow2()),hush,street))
 }
}

function leaf({lightDirection:L,lightColor,reflectedLight},{flags,mapUV}){
 const nl=normalView.dot(L),behind=positionViewDirection.dot(L).negate().clamp()
 const scatter=flags.KW_CLOTH?behind.pow2().mul(.85).add(.22):behind.pow2()
 let through=nl.mul(-.5).add(.62).clamp().mul(scatter)
 if(flags.SPRAYS&&mapUV){
  const tile=mapUV.x.mul(4).floor()
  through=through.mul(tile.lessThan(.5).or(tile.greaterThan(2.5)).select(.34,1))
 }
 const tint=flags.KW_CLOTH?vec3(1.05,.92,.7):vec3(1.3,1.22,.42)
 const wrap=tint.mul(through).add(nl.mul(.8).add(.2).clamp())
 reflectedLight.directDiffuse.addAssign(lightColor.mul(wrap,diffuseColor.rgb,1/Math.PI))
}

// The old patch replaced only the base reflection. Lacquer and
// retroreflection still see three's hemisphere with zero pixel width.
function reflectedSky(builder,ray,N,r){
 const R=mix(ray,N,r.pow4()).normalize().transformDirection(cameraWorldMatrix)
 const alpha=r.pow2(),width=alpha.mul(2).div(alpha.add(1))
 let sum=vec3(0)
 for(const node of builder.lightsNode.getLightNodes(builder)){
  if(node.light?.isAmbientLight)sum=sum.add(node.colorNode)
  if(node.light?.isHemisphereLight){
   const y=R.dot(node.lightDirectionNode),lobe=width.pow2().mul(y.pow2().oneMinus())
   const weight=y.div(y.pow2().add(lobe).sqrt().mul(2).max(.0002)).add(.5).clamp()
   sum=sum.add(mix(node.groundColorNode,node.colorNode,weight))
  }
 }
 return sum.div(Math.PI)
}

// A model instance belongs to one builder. Keep the physical variants
// (clearcoat, sheen, etc.) selected by the source material.
export function lakeModel(base,surface,sunlight){
 const {direct,indirect:finish}=base
 let lit=float(1)
 base.isRequired=()=>true
 base.carried=builder=>lampScene(builder.scene)?.hand&&lampScene(builder.scene).shadows.carried(positionWorld,normalWorld)
 // The sheltered dome already supplies the sky reflection.
 base.indirectRadiance=()=>{}
 base.direct=function(sample,builder){
  const lamp=sample.lightNode.light
  if(sample.lamp){
   const {distance,cutoff,decay,fill}=sample.lamp,d=distance.pow(decay)
   const radius=cutoff.pow2().mul(light.size).min(4.5)
   sample.lightColor=sample.lightColor.mul(d.max(.01).div(d.add(radius).max(.01))).toVar()
   fill.addAssign(sample.lightColor.mul(light.fill))
  }
  if(lamp.isDirectionalLight){
   if(lamp.castShadow&&surface.receives&&!lamp.userData.held){
    lit=surface.room.x.toVar()
    If(surface.receives.greaterThan(0),()=>{lit.assign(sunlight(positionWorld,surface.shadowNormal))})
   }else if(lamp.castShadow&&(builder.object.receiveShadow||lamp.userData.held))lit=sunlight(positionWorld,surface.shadowNormal)
   else lit=surface.room.x
   sample.lightColor=sample.lightColor.mul(max(lit,surface.patch.x))
   // The shore already applies cloud cover to its wet and dry layers.
   // Close figures take the light at the eye. Their cloth and skin
   // already fill all sixteen texture slots on a default device.
   if(!surface.flags.KW_BANK&&!surface.flags.KW_FIGURE&&!lamp.userData.held)sample.lightColor=sample.lightColor.mul(cloudLight(positionWorld.xz))
  }
  if(surface.through&&lamp.isDirectionalLight&&!lamp.userData.held){
   // The back of a thin hide lights only in direct, opposing sunlight.
   const L=sample.lightDirection,behind=positionViewDirection.dot(L).negate().clamp()
   const through=behind.pow2().mul(normalView.dot(L).negate().clamp())
   sample.reflectedLight.directDiffuse.addAssign(surface.through.select(
    sample.lightColor.mul(diffuseColor.rgb,vec3(1.12,.66,.57),through),vec3(0)))
  }
  if(surface.lambert&&surface.flags.KW_LEAF)leaf(sample,surface)
  else direct.call(this,sample,builder)
 }
 base.indirect=function(builder){
  if(this.clearcoat){
   const ray=positionViewDirection.negate().reflect(clearcoatNormalView)
   this.clearcoatRadiance.addAssign(reflectedSky(builder,ray,clearcoatNormalView,clearcoatRoughness))
  }
  if(this.retroreflection){
   builder.context.radiance.addAssign(reflectedSky(builder,positionViewDirection,normalView,roughness).mul(retroreflectivity.clamp()))
  }
  indirect(builder.context,surface,lit,this.fill||vec3(0),lampScene(builder.scene))
  finish.call(this,builder)
  surface.finish?.({reflectedLight:builder.context.reflectedLight,normal:normalWorld,at:positionWorld,room:surface.room.xy})
 }
 return base
}
